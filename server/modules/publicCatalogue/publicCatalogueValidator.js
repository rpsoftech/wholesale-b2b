import { z } from "zod";

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
  q: z.string().trim().min(1).max(120).optional(),
  category: z.string().trim().min(1).max(80).optional(),
  collection: z.string().trim().min(1).max(80).optional(),
  productType: z.string().trim().min(1).max(40).optional(),
  gender: z.enum(["MEN", "WOMEN", "UNISEX"]).optional(),
  isFeatured: z.coerce.boolean().optional(),
  isNewArrival: z.coerce.boolean().optional(),
  isBestSeller: z.coerce.boolean().optional(),
  purity: z.string().trim().min(1).max(40).optional(),
  minWeight: z.coerce.number().min(0).max(100000).optional(),
  maxWeight: z.coerce.number().min(0).max(100000).optional(),
  sort: z.enum(["featured", "newest", "name-asc", "name-desc", "sku-asc"]).default("featured"),
});

export const slugParamSchema = z.object({
  slug: z.string().min(1).max(160),
});
