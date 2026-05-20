import { z } from "zod";
import { KYC_DOC_TYPES } from "../../utils/retailerPublic.js";

/** Allowed MIME types for KYC uploads — images + PDF only. */
export const KYC_ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

export const KYC_MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

/** A single doc-type token — used when uploading one slot at a time. */
export const docTypeSchema = z.object({
  type: z.enum(KYC_DOC_TYPES),
});
