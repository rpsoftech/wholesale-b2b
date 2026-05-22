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
