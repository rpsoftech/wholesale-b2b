import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { notifyRetailer } from "../../utils/notify.js";
import { getSettingsRaw } from "../siteSettings/siteSettingsService.js";
import {
  buildRetailerContactWhatsappLink,
  buildRetailerContactMessage,
  toWaRecipient,
} from "../../utils/whatsappLink.js";
import {
  sendWhatsappMessage,
  isWhatsappApiConfigured,
} from "../../utils/whatsappSender.js";

/* -------------------------------------------------------------------------- */
/*  Listing                                                                   */
/* -------------------------------------------------------------------------- */

export async function listEnquiries(filters) {
  const { page, limit, status, assignedToId, unassigned, q, dateFrom, dateTo } =
    filters;

  const where = {};
  if (status) where.status = status;
  if (assignedToId) where.assignedToId = assignedToId;
  if (unassigned) where.assignedToId = null;

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = dateFrom;
    if (dateTo) where.createdAt.lte = dateTo;
  }

  if (q) {
    where.OR = [
      { enquiryNumber: { contains: q, mode: "insensitive" } },
      { businessName: { contains: q, mode: "insensitive" } },
      { contactName: { contains: q, mode: "insensitive" } },
      { contactEmail: { contains: q, mode: "insensitive" } },
      { contactPhone: { contains: q } },
      { retailer: { businessName: { contains: q, mode: "insensitive" } } },
      { retailer: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [total, rows] = await Promise.all([
    prisma.enquiry.count({ where }),
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        enquiryNumber: true,
        status: true,
        retailerNote: true,
        assignedToId: true,
        assignedAt: true,
        createdAt: true,
        updatedAt: true,
        retailer: {
          select: {
            id: true,
            name: true,
            businessName: true,
            email: true,
            phone: true,
          },
        },
        assignedTo: { select: { id: true, name: true, email: true } },
        items: {
          take: 5,
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: {
            id: true,
            productSku: true,
            variantSku: true,
            grossWeight: true,
          },
        },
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
      assignedTo: e.assignedTo,
      assignedAt: e.assignedAt,
      retailer: e.retailer,
      itemCount: e._count.items,
      quotationCount: e._count.quotations,
      previewItems: e.items,
      totalGrossWeight: e.items.reduce(
        (sum, it) => sum + Number(it.grossWeight || 0),
        0
      ),
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
    })),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

/* -------------------------------------------------------------------------- */
/*  Detail                                                                    */
/* -------------------------------------------------------------------------- */

export async function getEnquiry(id) {
  const e = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      retailer: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          businessName: true,
          city: true,
          state: true,
          gstNumber: true,
          status: true,
        },
      },
      assignedTo: { select: { id: true, name: true, email: true } },
      items: { orderBy: { createdAt: "asc" } },
      statusHistory: {
        orderBy: { createdAt: "asc" },
        include: {
          changedBy: { select: { id: true, name: true } },
        },
      },
      quotations: {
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

  // Build a wa.me deep link that opens a chat with the RETAILER (admin contacts
  // them from the business WhatsApp). waConfigured tells the UI whether the
  // retailer has a usable phone; apiSendConfigured whether the gateway can fire.
  let waLink = null;
  let waMessage = null;
  try {
    const settings = await getSettingsRaw();
    waMessage = buildRetailerContactMessage({
      settings,
      enquiry: { id: e.id, enquiryNumber: e.enquiryNumber, retailerNote: e.retailerNote },
      retailer: e.retailer,
      items: e.items,
    });
    waLink = buildRetailerContactWhatsappLink({
      settings,
      enquiry: { id: e.id, enquiryNumber: e.enquiryNumber, retailerNote: e.retailerNote },
      retailer: {
        name: e.retailer?.name,
        businessName: e.retailer?.businessName,
        phone: e.retailer?.phone,
        email: e.retailer?.email,
      },
      items: e.items,
    });
  } catch (err) {
    console.error("[adminEnquiry] WhatsApp link build failed:", err?.message);
  }

  return {
    ...e,
    waLink,
    waMessage,
    waPhone: toWaRecipient(e.retailer?.phone),
    apiSendConfigured: isWhatsappApiConfigured() && Boolean(toWaRecipient(e.retailer?.phone)),
  };
}

/**
 * Send a WhatsApp message to the retailer THROUGH the business gateway
 * (the rpso.in API authenticated as the business account). The recipient is
 * the retailer's own number; the sender is the business WhatsApp.
 *
 * Pass a custom `message` to override the default enquiry-context body.
 */
export async function sendRetailerWhatsapp(id, adminId, { message } = {}) {
  if (!isWhatsappApiConfigured()) {
    throw new AppError("WhatsApp gateway is not configured", 503);
  }

  const e = await prisma.enquiry.findUnique({
    where: { id },
    include: {
      retailer: {
        select: { name: true, businessName: true, phone: true, email: true },
      },
      items: true,
    },
  });
  if (!e) throw new AppError("Enquiry not found", 404);

  const to = toWaRecipient(e.retailer?.phone);
  if (!to) throw new AppError("Retailer has no valid phone number", 422);

  const settings = await getSettingsRaw();
  const body =
    (message && message.trim()) ||
    buildRetailerContactMessage({
      settings,
      enquiry: { id: e.id, enquiryNumber: e.enquiryNumber, retailerNote: e.retailerNote },
      retailer: e.retailer,
      items: e.items,
    });

  const result = await sendWhatsappMessage({ to, msg: body });
  if (!result.success) {
    throw new AppError(
      result.reason === "not_configured"
        ? "WhatsApp gateway is not configured"
        : "WhatsApp message could not be sent",
      502
    );
  }

  // Audit trail — shows in the enquiry timeline so the team knows it went out.
  await prisma.enquiryStatusHistory
    .create({
      data: {
        enquiryId: id,
        status: e.status,
        note: "WhatsApp message sent from the business number",
        changedById: adminId || null,
      },
    })
    .catch((err) => console.error("[adminEnquiry] WhatsApp audit failed:", err?.message));

  return { sent: true, to, enquiryNumber: e.enquiryNumber };
}

/* -------------------------------------------------------------------------- */
/*  Mutations                                                                 */
/* -------------------------------------------------------------------------- */

export async function updateStatus(id, adminId, { status, note }) {
  const current = await prisma.enquiry.findUnique({
    where: { id },
    select: { id: true, status: true, retailerId: true, enquiryNumber: true, closedReason: true },
  });
  if (!current) throw new AppError("Enquiry not found", 404);
  if (current.status === status && !note) {
    throw new AppError("Status unchanged", 400);
  }

  const closedFields =
    status === "CLOSED" || status === "CANCELLED" || status === "REJECTED"
      ? { closedAt: new Date(), closedReason: note || current.closedReason || status }
      : {};

  const updated = await prisma.$transaction(async (tx) => {
    const e = await tx.enquiry.update({
      where: { id },
      data: { status, ...closedFields },
      select: {
        id: true,
        enquiryNumber: true,
        status: true,
        closedAt: true,
        closedReason: true,
        updatedAt: true,
      },
    });
    await tx.enquiryStatusHistory.create({
      data: {
        enquiryId: id,
        status,
        note: note || null,
        changedById: adminId,
      },
    });
    return e;
  });

  notifyRetailer(current.retailerId, {
    type: "ENQUIRY_STATUS_CHANGED",
    title: `Enquiry ${current.enquiryNumber} updated`,
    message: `Status changed to ${status}${note ? ` — ${note}` : ""}`,
    referenceType: "ENQUIRY",
    referenceId: id,
    url: `/portal/enquiries?open=${id}`,
  }).catch(() => {});

  return updated;
}

export async function assignEnquiry(id, { assignedToId }) {
  const exists = await prisma.enquiry.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!exists) throw new AppError("Enquiry not found", 404);

  if (assignedToId) {
    const admin = await prisma.admin.findUnique({
      where: { id: assignedToId },
      select: { id: true, isActive: true },
    });
    if (!admin || !admin.isActive) {
      throw new AppError("Assignee not found or inactive", 400);
    }
  }

  return prisma.enquiry.update({
    where: { id },
    data: {
      assignedToId: assignedToId || null,
      assignedAt: assignedToId ? new Date() : null,
    },
    select: {
      id: true,
      assignedToId: true,
      assignedAt: true,
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });
}

export async function setInternalNote(id, { internalNote }) {
  const exists = await prisma.enquiry.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!exists) throw new AppError("Enquiry not found", 404);
  return prisma.enquiry.update({
    where: { id },
    data: { internalNote: internalNote || null },
    select: { id: true, internalNote: true, updatedAt: true },
  });
}

/* -------------------------------------------------------------------------- */
/*  KPI summary                                                               */
/* -------------------------------------------------------------------------- */

export async function getStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // One round trip: per-status counts plus the headline numbers, which are
  // repeated on every row (COUNT(*) OVER () etc.) so we read them off row 0.
  const rows = await prisma.$queryRaw`
    SELECT
      e."status"::text AS "status",
      COUNT(*) AS "count",
      SUM(COUNT(*)) OVER () AS "total",
      SUM(COUNT(*) FILTER (WHERE e."createdAt" >= ${today})) OVER () AS "newToday",
      SUM(COUNT(*) FILTER (WHERE e."status" IN ('PENDING', 'IN_REVIEW'))) OVER () AS "awaitingPricing"
    FROM "Enquiry" e
    GROUP BY e."status"`;

  const first = rows[0];
  const total = first ? Number(first.total) : 0;
  const newToday = first ? Number(first.newToday) : 0;
  const awaitingPricing = first ? Number(first.awaitingPricing) : 0;
  const statusCounts = rows.reduce((acc, row) => {
    acc[row.status] = Number(row.count);
    return acc;
  }, {});

  return {
    total,
    newToday,
    awaitingPricing,
    statusCounts,
  };
}

/**
 * "Messages" for the admin topbar — what retailers actually wrote: the note on
 * an enquiry and any per-item remarks, newest first. There is no separate chat
 * system; enquiries are the only channel retailers write through.
 */
export async function listRetailerMessages({ limit = 10 } = {}) {
  const where = {
    OR: [{ retailerNote: { not: null } }, { items: { some: { remark: { not: null } } } }],
  };
  const [total, rows] = await Promise.all([
    prisma.enquiry.count({ where }),
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        enquiryNumber: true,
        status: true,
        createdAt: true,
        retailerNote: true,
        businessName: true,
        retailer: { select: { businessName: true, name: true } },
        items: { where: { remark: { not: null } }, select: { remark: true }, take: 3 },
        _count: { select: { items: true } },
      },
    }),
  ]);
  const clean = (v) => (typeof v === "string" ? v.trim() : "");
  return {
    total,
    data: rows
      .map((e) => {
        const remarks = e.items.map((i) => clean(i.remark)).filter(Boolean);
        const text = clean(e.retailerNote) || remarks.join(" · ");
        return {
          id: e.id,
          enquiryNumber: e.enquiryNumber,
          status: e.status,
          createdAt: e.createdAt,
          from: e.retailer?.businessName || e.businessName || e.retailer?.name || "Retailer",
          contactName: e.retailer?.name || null,
          text,
          itemCount: e._count.items,
        };
      })
      .filter((m) => m.text),
  };
}
