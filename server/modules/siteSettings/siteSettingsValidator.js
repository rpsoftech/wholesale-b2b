import { z } from "zod";

// E.164 without leading '+' — digits only, 8–15 long (covers all real numbers).
const phoneRegex = /^\d{8,15}$/;

export const updateSettingsSchema = z
  .object({
    whatsappAdminNumber: z
      .string()
      .trim()
      .regex(phoneRegex, "Use country code + number, digits only (e.g. 919876543210)")
      .nullable()
      .optional(),
    businessName: z.string().trim().max(120).nullable().optional(),
    supportEmail: z.string().trim().email().max(160).nullable().optional(),
    supportPhone: z.string().trim().max(30).nullable().optional(),
    adminBaseUrl: z.string().trim().url().max(255).nullable().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "Provide at least one field to update",
  });
