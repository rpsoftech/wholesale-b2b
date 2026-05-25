import { z } from "zod";

// Reasonable bounds — basket isn't a wholesale order, it's a request list.
const MAX_QTY = 999;
const MAX_REMARK = 500;

export const addItemSchema = z
  .object({
    variantId: z.string().min(1, "variantId required"),
    quantity: z.coerce.number().int().min(1).max(MAX_QTY).default(1),
    remark: z.string().trim().max(MAX_REMARK).optional().nullable(),
  })
  .strict();

export const updateItemSchema = z
  .object({
    quantity: z.coerce.number().int().min(1).max(MAX_QTY).optional(),
    remark: z.string().trim().max(MAX_REMARK).nullable().optional(),
  })
  .strict()
  .refine((d) => d.quantity !== undefined || d.remark !== undefined, {
    message: "Provide quantity or remark to update",
  });

export const itemIdParamSchema = z.object({
  id: z.string().min(1, "Item id required"),
});
