import { z } from "zod";

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"];

// Public — identify the product by its storefront slug (SKU also accepted,
// mirroring the catalogue detail route).
export const slugParamSchema = z.object({
  slug: z.string().trim().min(1, "Product slug required"),
});

export const publicListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: z.enum(["recent", "highest", "lowest"]).default("recent"),
});

// Retailer — submit a review for a product (by id, which the PDP already has).
export const createReviewSchema = z
  .object({
    productId: z.string().trim().min(1, "Product is required"),
    rating: z.coerce.number().int().min(1, "Rating must be 1–5").max(5, "Rating must be 1–5"),
    title: z.string().trim().max(120).optional().nullable(),
    comment: z
      .string()
      .trim()
      .min(10, "Please write at least 10 characters")
      .max(2000, "Review is too long (max 2000 characters)"),
  })
  .strict();

// Admin — moderation queue listing.
export const adminListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(REVIEW_STATUSES).optional(),
  // view=live → shown on the storefront; view=hidden → taken down by the admin.
  view: z.enum(["live", "hidden"]).optional(),
  productId: z.string().trim().min(1).optional(),
  q: z.string().trim().max(120).optional(),
});

export const idParamSchema = z.object({
  id: z.string().trim().min(1, "Review id required"),
});

// Admin — approve / reject. A rejection may carry a reason.
export const moderateSchema = z
  .object({
    status: z.enum(["APPROVED", "REJECTED"]),
    rejectionReason: z.string().trim().max(500).optional().nullable(),
  })
  .strict();
