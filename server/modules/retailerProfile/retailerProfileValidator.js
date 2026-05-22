import { z } from "zod";

// Editable profile fields. Identity / KYC fields (email, gstNumber,
// panNumber) are intentionally NOT updatable here — they are verified data.
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name too short").max(120).optional(),
    phone: z.string().trim().min(7, "Phone too short").max(20).optional(),
    businessName: z.string().trim().min(2).max(160).optional(),
    businessType: z.string().trim().max(80).nullish(),
    businessAddress: z.string().trim().max(400).nullish(),
    city: z.string().trim().max(80).nullish(),
    state: z.string().trim().max(80).nullish(),
    pincode: z.string().trim().max(12).nullish(),
    country: z.string().trim().max(80).nullish(),
  })
  .strict();

export const listEnquiriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z
    .enum([
      "PENDING",
      "IN_REVIEW",
      "CONTACTED",
      "QUOTED",
      "NEGOTIATING",
      "CONFIRMED",
      "CLOSED",
      "CANCELLED",
      "REJECTED",
    ])
    .optional(),
});

export const idParamSchema = z.object({
  id: z.string().min(1, "Enquiry id required"),
});
