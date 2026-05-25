import { z } from "zod";

const ENQUIRY_STATUSES = [
  "PENDING",
  "IN_REVIEW",
  "CONTACTED",
  "QUOTED",
  "NEGOTIATING",
  "CONFIRMED",
  "CLOSED",
  "CANCELLED",
  "REJECTED",
];

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(ENQUIRY_STATUSES).optional(),
});

export const idParamSchema = z.object({
  id: z.string().min(1, "Enquiry id required"),
});

// Retailer-side: raise a bulk enquiry from the active basket.
// All fields optional — defaults come from the retailer profile.
export const createEnquirySchema = z
  .object({
    note: z.string().trim().max(2000).optional().nullable(),
    contactName: z.string().trim().max(120).optional().nullable(),
    contactEmail: z.string().trim().email().max(160).optional().nullable(),
    contactPhone: z.string().trim().max(30).optional().nullable(),
  })
  .strict()
  .default({});

export { ENQUIRY_STATUSES };
