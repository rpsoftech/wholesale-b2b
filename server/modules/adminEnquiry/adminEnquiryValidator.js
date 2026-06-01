import { z } from "zod";
import { ENQUIRY_STATUSES } from "../enquiry/enquiryValidator.js";

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(ENQUIRY_STATUSES).optional(),
  assignedToId: z.string().min(1).optional(),
  unassigned: z.coerce.boolean().optional(),
  q: z.string().trim().min(1).max(120).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export const idParamSchema = z.object({
  id: z.string().min(1, "Enquiry id required"),
});

export const updateStatusSchema = z
  .object({
    status: z.enum(ENQUIRY_STATUSES),
    note: z.string().trim().max(2000).optional().nullable(),
  })
  .strict();

export const assignSchema = z
  .object({
    assignedToId: z.string().min(1).nullable(),
  })
  .strict();

export const internalNoteSchema = z
  .object({
    internalNote: z.string().trim().max(4000).nullable(),
  })
  .strict();

export const sendWhatsappSchema = z
  .object({
    // Optional override — when omitted, the server builds the default
    // enquiry-context message addressed to the retailer.
    message: z.string().trim().min(1).max(4000).optional(),
  })
  .strict();
