import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";
import { notifyAdmins } from "../../utils/notify.js";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const PUBLIC_SORTS = {
  recent: [{ createdAt: "desc" }],
  highest: [{ rating: "desc" }, { createdAt: "desc" }],
  lowest: [{ rating: "asc" }, { createdAt: "desc" }],
};

// Resolve a product by slug, SKU or id (the PDP uses slug/SKU interchangeably).
async function resolveProduct(slugOrId) {
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug: slugOrId }, { sku: slugOrId }, { id: slugOrId }] },
    select: { id: true, sku: true, name: true, slug: true },
  });
  if (!product) throw new AppError("Product not found", 404);
  return product;
}

// A retailer may review a product only after enquiring about it. There is no
// checkout in this model, so an Enquiry (with an item referencing this product,
// via the live variant or the SKU snapshot) is the verified-buyer signal.
// Returns the qualifying enquiry id, or null.
async function findQualifyingEnquiryId(retailerId, product) {
  const enquiry = await prisma.enquiry.findFirst({
    where: {
      retailerId,
      items: {
        some: {
          OR: [{ variant: { productId: product.id } }, { productSku: product.sku }],
        },
      },
    },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  return enquiry?.id || null;
}

// Reviews are live by default; the admin can hide one (status REJECTED).
// So "shown on the storefront" means everything except a hidden review.
const VISIBLE_WHERE = { status: { not: "REJECTED" } };

// Rating summary for a product — average, visible count, 5→1 distribution.
async function buildSummary(productId) {
  const groups = await prisma.productReview.groupBy({
    by: ["rating"],
    where: { productId, ...VISIBLE_WHERE },
    _count: { _all: true },
  });

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  let sum = 0;
  for (const g of groups) {
    const c = g._count._all;
    distribution[g.rating] = c;
    total += c;
    sum += g.rating * c;
  }

  return {
    average: total > 0 ? Math.round((sum / total) * 10) / 10 : 0,
    count: total,
    distribution,
  };
}

function publicShape(r) {
  return {
    id: r.id,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    authorName: r.authorName,
    verified: r.enquiryId != null,
    createdAt: r.createdAt,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Public
// ─────────────────────────────────────────────────────────────────────────────

/** Visible reviews + rating summary for a product (storefront PDP). */
export async function listApprovedReviews(slugOrId, { page, limit, sort }) {
  const product = await resolveProduct(slugOrId);
  const where = { productId: product.id, ...VISIBLE_WHERE };

  const [total, rows, summary] = await Promise.all([
    prisma.productReview.count({ where }),
    prisma.productReview.findMany({
      where,
      orderBy: PUBLIC_SORTS[sort] || PUBLIC_SORTS.recent,
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        rating: true,
        title: true,
        comment: true,
        authorName: true,
        enquiryId: true,
        createdAt: true,
      },
    }),
    buildSummary(product.id),
  ]);

  return {
    summary,
    data: rows.map(publicShape),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Retailer
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Can this retailer review this product right now? Drives the PDP form state.
 * Reasons: NOT_APPROVED | NOT_PURCHASED | ALREADY_REVIEWED | OK.
 */
export async function checkEligibility(retailer, slugOrId) {
  const product = await resolveProduct(slugOrId);

  const existing = await prisma.productReview.findUnique({
    where: { productId_retailerId: { productId: product.id, retailerId: retailer.id } },
    select: {
      id: true,
      rating: true,
      title: true,
      comment: true,
      status: true,
      rejectionReason: true,
      createdAt: true,
    },
  });

  if (existing) {
    return {
      productId: product.id,
      eligible: false,
      reason: "ALREADY_REVIEWED",
      myReview: existing,
    };
  }

  if (retailer.status !== "APPROVED") {
    return { productId: product.id, eligible: false, reason: "NOT_APPROVED", myReview: null };
  }

  const enquiryId = await findQualifyingEnquiryId(retailer.id, product);
  if (!enquiryId) {
    return { productId: product.id, eligible: false, reason: "NOT_PURCHASED", myReview: null };
  }

  return { productId: product.id, eligible: true, reason: "OK", myReview: null };
}

/** Submit a review. Re-checks every eligibility rule server-side. */
export async function createReview(retailer, { productId, rating, title, comment }) {
  const product = await resolveProduct(productId);

  if (retailer.status !== "APPROVED") {
    throw new AppError("Your account must be KYC-approved to write a review.", 403);
  }

  const enquiryId = await findQualifyingEnquiryId(retailer.id, product);
  if (!enquiryId) {
    throw new AppError(
      "You can review a product only after you have enquired about it.",
      403
    );
  }

  const existing = await prisma.productReview.findUnique({
    where: { productId_retailerId: { productId: product.id, retailerId: retailer.id } },
    select: { id: true },
  });
  if (existing) {
    throw new AppError("You have already reviewed this product.", 409);
  }

  const authorName = retailer.businessName?.trim() || retailer.name?.trim() || "Verified retailer";

  const review = await prisma.productReview.create({
    data: {
      productId: product.id,
      retailerId: retailer.id,
      enquiryId,
      rating,
      title: title?.trim() || null,
      comment: comment.trim(),
      authorName,
      // Reviews go live immediately; the admin can hide one later if needed.
      status: "APPROVED",
    },
    select: { id: true, rating: true, title: true, comment: true, status: true, createdAt: true },
  });

  // Non-fatal — let admins know a new review just went live (so they can hide
  // it if it's abusive or off-topic).
  notifyAdmins({
    type: "CUSTOM",
    title: `New review · ${product.name}`,
    message: `${rating}★ from ${authorName} — now live on the storefront`,
    referenceType: "REVIEW",
    referenceId: review.id,
    url: `/admin/reviews`,
  }).catch(() => {});

  return review;
}

/** A retailer's own reviews across products (portal view, optional surface). */
export async function listMyReviews(retailerId, { page = 1, limit = 20 } = {}) {
  const where = { retailerId };
  const [total, rows] = await Promise.all([
    prisma.productReview.count({ where }),
    prisma.productReview.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        rating: true,
        title: true,
        comment: true,
        status: true,
        rejectionReason: true,
        createdAt: true,
        product: { select: { slug: true, sku: true, name: true } },
      },
    }),
  ]);
  return { data: rows, page, limit, total, totalPages: Math.ceil(total / limit) || 1 };
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin (moderation)
// ─────────────────────────────────────────────────────────────────────────────

export async function adminListReviews({ page, limit, status, view, productId, q }) {
  const and = [];
  if (status) and.push({ status });
  // view=live → everything shown on the storefront; view=hidden → taken down.
  if (view === "live") and.push({ status: { not: "REJECTED" } });
  if (view === "hidden") and.push({ status: "REJECTED" });
  if (productId) and.push({ productId });
  if (q) {
    and.push({
      OR: [
        { authorName: { contains: q, mode: "insensitive" } },
        { comment: { contains: q, mode: "insensitive" } },
        { title: { contains: q, mode: "insensitive" } },
        { product: { name: { contains: q, mode: "insensitive" } } },
        { product: { sku: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  const where = and.length ? { AND: and } : {};

  const [total, rows, counts] = await Promise.all([
    prisma.productReview.count({ where }),
    prisma.productReview.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        rating: true,
        title: true,
        comment: true,
        authorName: true,
        status: true,
        rejectionReason: true,
        enquiryId: true,
        moderatedAt: true,
        createdAt: true,
        product: { select: { id: true, slug: true, sku: true, name: true } },
        retailer: {
          select: {
            id: true,
            name: true,
            businessName: true,
            email: true,
            phone: true,
            city: true,
            state: true,
            gstNumber: true,
          },
        },
        moderatedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.productReview.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const statusCounts = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
  for (const c of counts) statusCounts[c.status] = c._count._all;
  // Live = everything on the storefront (not hidden); Hidden = taken down.
  const viewCounts = {
    live: statusCounts.PENDING + statusCounts.APPROVED,
    hidden: statusCounts.REJECTED,
  };

  return {
    data: rows.map((r) => ({ ...r, verified: r.enquiryId != null })),
    statusCounts,
    viewCounts,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export async function moderateReview(adminId, id, { status, rejectionReason }) {
  const existing = await prisma.productReview.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new AppError("Review not found", 404);

  return prisma.productReview.update({
    where: { id },
    data: {
      status,
      rejectionReason: status === "REJECTED" ? rejectionReason?.trim() || null : null,
      moderatedById: adminId,
      moderatedAt: new Date(),
    },
    select: {
      id: true,
      status: true,
      rejectionReason: true,
      moderatedAt: true,
      moderatedBy: { select: { id: true, name: true } },
    },
  });
}

export async function deleteReview(id) {
  const existing = await prisma.productReview.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new AppError("Review not found", 404);
  await prisma.productReview.delete({ where: { id } });
  return { id };
}
