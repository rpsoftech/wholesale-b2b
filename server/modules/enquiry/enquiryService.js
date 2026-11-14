import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { notifyAdmins } from "../../utils/notify.js";
import { getSettingsRaw } from "../siteSettings/siteSettingsService.js";
import {
  buildEnquiryWhatsappLink,
  buildEnquiryWhatsappMessage,
  toWaRecipient,
} from "../../utils/whatsappLink.js";
import { sendWhatsappMessage } from "../../utils/whatsappSender.js";

/**
 * Paginated enquiry history for one retailer.
 * Always scoped by retailerId — a retailer can only see their own.
 */
export async function listEnquiries(retailerId, { page, limit, status }) {
  const where = { retailerId };
  if (status) where.status = status;

  // Read-only count + page — run concurrently (no transaction needed).
  const [total, rows] = await Promise.all([
    prisma.enquiry.count({ where }),
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" }, // indexed (retailerId, status, createdAt)
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        enquiryNumber: true,
        status: true,
        retailerNote: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { items: true, quotations: true } },
      },
    }),
  ]);

  return {
    data: rows.map((e) => ({
      id: e.id,
      enquiryNumber: e.enquiryNumber,
      status: e.status,
      retailerNote: e.retailerNote,
      itemCount: e._count.items,
      quotationCount: e._count.quotations,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    })),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

/**
 * One enquiry with items + status timeline.
 * internalNote and admin-only fields are deliberately not selected.
 */
export async function getEnquiry(retailerId, id) {
  const e = await prisma.enquiry.findFirst({
    where: { id, retailerId },
    select: {
      id: true,
      enquiryNumber: true,
      status: true,
      retailerNote: true,
      contactName: true,
      contactEmail: true,
      contactPhone: true,
      businessName: true,
      closedAt: true,
      closedReason: true,
      createdAt: true,
      updatedAt: true,
      items: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          productName: true,
          productSku: true,
          variantSku: true,
          metalColorName: true,
          purityName: true,
          stoneTypeName: true,
          size: true,
          grossWeight: true,
          netWeight: true,
          diamondWeight: true,
          imageUrl: true,
          quantity: true,
          remark: true,
          // Live product (if still available) — used to deep-link the retailer
          // to the product page to rate & review it.
          variant: {
            select: {
              product: { select: { slug: true, isActive: true, visibility: true } },
            },
          },
        },
      },
      statusHistory: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          status: true,
          note: true,
          createdAt: true,
        },
      },
      quotations: {
        // DRAFT quotations are admin work-in-progress — not retailer-visible.
        where: { status: { not: "DRAFT" } },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          quotationNumber: true,
          status: true,
          currency: true,
          totalAmount: true,
          validUntil: true,
          pdfUrl: true,
          createdAt: true,
        },
      },
    },
  });

  if (!e) throw new AppError("Enquiry not found", 404);

  // Flatten the product link into each item: a stable slug for the PDP and a
  // `reviewable` flag (true only while the product is still published, so the
  // retailer is never sent to a "product not found" page).
  return {
    ...e,
    items: e.items.map(({ variant, ...it }) => {
      const product = variant?.product || null;
      return {
        ...it,
        productSlug: product?.slug || null,
        reviewable: !!(product && product.isActive),
      };
    }),
  };
}

/* -------------------------------------------------------------------------- */
/*  Create from basket                                                        */
/* -------------------------------------------------------------------------- */

// ENQ-YYYY-NNNN — sequence continues across the table (per-year prefix only).
// Tiny race window vs. another concurrent submission with the same year is
// resolved by the @unique constraint on enquiryNumber + a single retry.
async function generateEnquiryNumber() {
  const year = new Date().getFullYear();
  const prefix = `ENQ-${year}-`;
  const last = await prisma.enquiry.findFirst({
    where: { enquiryNumber: { startsWith: prefix } },
    orderBy: { enquiryNumber: "desc" },
    select: { enquiryNumber: true },
  });
  const lastSeq = last?.enquiryNumber
    ? parseInt(last.enquiryNumber.slice(prefix.length), 10) || 0
    : 0;
  return `${prefix}${String(lastSeq + 1).padStart(4, "0")}`;
}

/**
 * Snapshot the basket into a brand new Enquiry + EnquiryItem rows, then return
 * the saved enquiry plus a wa.me link the frontend can `window.open(...)`.
 *
 * Notes:
 * - The basket is marked SUBMITTED so the retailer's "default" basket flips to
 *   a fresh one on next visit (handled by getOrCreateDefaultBasket).
 * - Notification + WhatsApp link generation are non-fatal — if they fail the
 *   enquiry still saves and a useful response goes back.
 */
export async function createEnquiryFromBasket(retailer, payload = {}) {
  // 1. Load active basket with items + snapshot data we need.
  const basket = await prisma.enquiryBasket.findFirst({
    where: { retailerId: retailer.id, status: "ACTIVE", isDefault: true },
    include: {
      items: {
        include: {
          variant: {
            select: {
              id: true,
              sku: true,
              size: true,
              grossWeight: true,
              netWeight: true,
              diamondWeight: true,
              isActive: true,
              metalColor: { select: { name: true } },
              purity: { select: { name: true } },
              stoneType: { select: { name: true } },
              product: {
                select: {
                  name: true,
                  sku: true,
                  isActive: true,
                  images: {
                    where: { isPrimary: true },
                    select: { imageUrl: true },
                    take: 1,
                  },
                },
              },
              images: {
                where: { isPrimary: true },
                select: { imageUrl: true },
                take: 1,
              },
            },
          },
        },
      },
    },
  });

  if (!basket || basket.items.length === 0) {
    throw new AppError("Your basket is empty", 400);
  }

  // 2. Build immutable snapshot rows.
  const itemsData = basket.items.map((bi) => {
    const v = bi.variant;
    return {
      variantId: v?.id || null,
      productName: v?.product?.name || "(removed product)",
      productSku: v?.product?.sku || "—",
      variantSku: v?.sku || null,
      metalColorName: v?.metalColor?.name || null,
      purityName: v?.purity?.name || null,
      stoneTypeName: v?.stoneType?.name || null,
      size: v?.size || null,
      grossWeight: v?.grossWeight ?? null,
      netWeight: v?.netWeight ?? null,
      diamondWeight: v?.diamondWeight ?? null,
      imageUrl:
        v?.images?.[0]?.imageUrl ||
        v?.product?.images?.[0]?.imageUrl ||
        null,
      quantity: bi.quantity,
      remark: bi.remark,
    };
  });

  const enquiryNumber = await generateEnquiryNumber();

  // 3. One transaction: create enquiry + items + history + flip basket.
  const created = await prisma.$transaction(async (tx) => {
    const enquiry = await tx.enquiry.create({
      data: {
        enquiryNumber,
        retailerId: retailer.id,
        status: "PENDING",
        retailerNote: payload.note || null,
        contactName: payload.contactName || retailer.name,
        contactEmail: payload.contactEmail || retailer.email,
        contactPhone: payload.contactPhone || retailer.phone,
        businessName: retailer.businessName,
        items: { create: itemsData },
        statusHistory: {
          create: { status: "PENDING", note: "Enquiry raised by retailer" },
        },
      },
      select: {
        id: true,
        enquiryNumber: true,
        status: true,
        retailerNote: true,
        createdAt: true,
      },
    });

    // Mark this basket SUBMITTED so a fresh ACTIVE one is created next time.
    await tx.enquiryBasket.update({
      where: { id: basket.id },
      data: {
        status: "SUBMITTED",
        isDefault: false,
        submittedAt: new Date(),
        submittedEnquiryId: enquiry.id,
      },
    });

    return enquiry;
  });

  // 4. Build wa.me click-link + fire a real WhatsApp via the rpso.in API
  //    (both non-fatal — the enquiry is already committed).
  let waLink = null;
  try {
    const settings = await getSettingsRaw();
    const enquiryShape = {
      id: created.id,
      enquiryNumber: created.enquiryNumber,
      retailerNote: created.retailerNote,
    };
    const retailerShape = {
      name: retailer.name,
      businessName: retailer.businessName,
      phone: retailer.phone,
      email: retailer.email,
    };

    waLink = buildEnquiryWhatsappLink({
      settings,
      enquiry: enquiryShape,
      retailer: retailerShape,
      items: itemsData,
    });

    // Push the same message to the admin WhatsApp number(s) via the gateway.
    // Recipients = the site-settings business number (if set) + every active
    // admin's own account phone. Fire-and-forget, deduped by the sender.
    const activeAdmins = await prisma.admin.findMany({
      where: { isActive: true, phone: { not: null } },
      select: { phone: true },
    });

    const recipients = [
      ...(settings?.whatsappAdminNumber ? [settings.whatsappAdminNumber] : []),
      ...activeAdmins.map((a) => toWaRecipient(a.phone)).filter(Boolean),
    ];

    if (recipients.length) {
      const msg = buildEnquiryWhatsappMessage({
        settings,
        enquiry: enquiryShape,
        retailer: retailerShape,
        items: itemsData,
      });
      sendWhatsappMessage({ to: recipients, msg }).catch((err) =>
        console.error("[enquiry] WhatsApp API send failed:", err?.message)
      );
    }
  } catch (err) {
    console.error("[enquiry] WhatsApp build/send failed:", err?.message);
  }

  // 5. Notify admins (non-fatal).
  notifyAdmins({
    type: "ENQUIRY_RAISED",
    title: `New enquiry · ${retailer.businessName || retailer.name}`,
    message: `${itemsData.length} item${itemsData.length === 1 ? "" : "s"} · ${created.enquiryNumber}`,
    referenceType: "ENQUIRY",
    referenceId: created.id,
    url: `/admin/enquiries?id=${created.id}`,
  }).catch(() => {});

  return {
    enquiry: {
      id: created.id,
      enquiryNumber: created.enquiryNumber,
      status: created.status,
      createdAt: created.createdAt,
      itemCount: itemsData.length,
    },
    waLink,
    waConfigured: Boolean(waLink),
  };
}
