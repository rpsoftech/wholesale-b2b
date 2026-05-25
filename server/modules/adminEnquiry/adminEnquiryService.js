import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { notifyRetailer } from "../../utils/notify.js";
import { getSettingsRaw } from "../siteSettings/siteSettingsService.js";
import { buildEnquiryWhatsappLink } from "../../utils/whatsappLink.js";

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
          orderBy: { createdAt: "asc" },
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

  // Build a fresh WhatsApp link so the admin can ping the retailer's number too.
  let waLink = null;
  try {
    const settings = await getSettingsRaw();
    waLink = buildEnquiryWhatsappLink({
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

  return { ...e, waLink };
}

/* -------------------------------------------------------------------------- */
/*  Mutations                                                                 */
/* -------------------------------------------------------------------------- */

export async function updateStatus(id, adminId, { status, note }) {
  const current = await prisma.enquiry.findUnique({
    where: { id },
    select: { id: true, status: true, retailerId: true, enquiryNumber: true },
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
    url: `/retailer/enquiries?id=${id}`,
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

  const [byStatus, newToday, awaitingPricing, total] = await Promise.all([
    prisma.enquiry.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.enquiry.count({ where: { createdAt: { gte: today } } }),
    prisma.enquiry.count({ where: { status: { in: ["PENDING", "IN_REVIEW"] } } }),
    prisma.enquiry.count(),
  ]);

  const statusCounts = byStatus.reduce((acc, row) => {
    acc[row.status] = row._count._all;
    return acc;
  }, {});

  return {
    total,
    newToday,
    awaitingPricing,
    statusCounts,
  };
}
