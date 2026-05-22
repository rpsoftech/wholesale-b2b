import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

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
  return e;
}
