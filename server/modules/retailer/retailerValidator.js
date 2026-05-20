import { z } from "zod";

// Admin "register a retailer" form — identical field set to public registration.
export { registerSchema as adminCreateRetailerSchema } from "../retailerAuth/retailerAuthValidator.js";

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum([
      "PENDING",
      "APPROVED",
      "REJECTED",
      "RESUBMIT_REQUIRED",
      "SUSPENDED",
    ])
    .optional(),
  search: z.string().trim().max(120).optional(),
});

export const idParamSchema = z.object({
  id: z.string().min(1, "Retailer id required"),
});

export const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Please provide a clear reason (min 5 characters)")
    .max(500),
});

export const optionalReasonSchema = z.object({
  reason: z.string().trim().max(500).optional().or(z.literal("")),
});
