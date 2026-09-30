import { z } from "zod";

export const runSchema = z
  .object({ scope: z.enum(["all", "products", "masters"]).default("all") })
  .strict();

export const logsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  entityType: z.enum(["PRODUCT", "PRODUCT_VARIANT", "CATEGORY", "COLLECTION", "IMAGE", "MASTER_DATA"]).optional(),
  status: z.enum(["RUNNING", "SUCCESS", "PARTIAL", "FAILED"]).optional(),
});

export const idParamSchema = z.object({ id: z.string().min(1) });
