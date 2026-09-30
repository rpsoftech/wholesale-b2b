import { z } from "zod";

const VISIBILITY = ["PUBLIC", "RETAILERS_ONLY"];

// z.coerce.boolean() turns the query string "false" into true — parse it properly.
const queryBool = z.preprocess(
  (v) => (v === "true" || v === true ? true : v === "false" || v === false ? false : undefined),
  z.boolean().optional()
);

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().min(1).max(120).optional(),
  category: z.string().trim().min(1).max(80).optional(),
  visibility: z.enum(VISIBILITY).optional(),
  isActive: queryBool,
  source: z.enum(["erp", "manual"]).optional(),
  hasImages: queryBool,
  erpActive: queryBool,
});

export const idParamSchema = z.object({
  id: z.string().min(1, "Product id required"),
});

export const updateProductSchema = z
  .object({
    visibility: z.enum(VISIBILITY).optional(),
    isActive: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    isNewArrival: z.boolean().optional(),
    isBestSeller: z.boolean().optional(),
    categoryId: z.string().min(1).nullable().optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    shortDescription: z.string().trim().max(300).nullable().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "Provide at least one field to update",
  });

export const bulkVisibilitySchema = z
  .object({
    ids: z.array(z.string().min(1)).min(1).max(200),
    visibility: z.enum(VISIBILITY),
  })
  .strict();

export { VISIBILITY };

export const imageParamSchema = z.object({
  id: z.string().min(1),
  imageId: z.string().min(1),
});

export const reorderImagesSchema = z
  .object({ ids: z.array(z.string().min(1)).min(1).max(100) })
  .strict();

export const bulkPublishSchema = z
  .object({
    ids: z.array(z.string().min(1)).min(1).max(200),
    isActive: z.boolean(),
  })
  .strict();
