import { z } from "zod";

// Images we accept and forward to the CDN.
// NOTE: webp is intentionally excluded — the CDN accepts webp uploads but does
// not serve them back (returns its "2.0.3" not-found page). JPG/PNG only.
export const MEDIA_ALLOWED_MIME = ["image/jpeg", "image/png"];

export const MEDIA_MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MEDIA_MAX_FILES = 50; // per single request

// Optional metadata that travels alongside the file in the multipart body.
export const uploadMetaSchema = z.object({
  sku: z.string().trim().min(1).max(80).optional(),
  filename: z.string().trim().min(1).max(200).optional(),
});

// Query for the "products that still need images" dropdown.
export const productsQuerySchema = z.object({
  q: z.string().trim().min(1).max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
