import { randomUUID } from "crypto";
import { uploadToCdn } from "../modules/media/mediaService.js";
import { AppError } from "./appError.js";

/**
 * KYC document storage — all uploads go to the rpgold CDN.
 *
 * Filenames carry a random UUID so a document URL can't be guessed from the
 * retailer id or document type.
 */
export async function uploadKycFile(retailerId, type, file) {
  const ext = (file.originalname.split(".").pop() || "bin")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 8);
  const name = `kyc-${retailerId}-${type.toLowerCase()}-${randomUUID()}.${ext}`;
  try {
    const { url } = await uploadToCdn(file, name);
    return url;
  } catch (err) {
    // Keep CDN internals out of the retailer-facing message.
    console.error("[kyc] CDN upload failed:", err?.message);
    throw new AppError("Could not upload document. Please try again in a few minutes.", 502);
  }
}

const isUrl = (v) => /^https?:\/\//i.test(v || "");

// Only these types are ever served inline; anything else downloads.
const INLINE_MIME = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

/**
 * API path (relative to /api/v1) the browser uses to view a KYC document.
 * The raw storage URL is never sent to the client — every view goes through
 * an authenticated endpoint that checks the viewer is the owner or an admin.
 * `v` busts the browser's memory of a replaced file.
 */
export function kycViewPath(doc, { admin = false } = {}) {
  // No view link for pre-CDN rows (S3 retired) — the file can't be served.
  if (!doc || !isUrl(doc.fileUrl)) return null;
  const v = new Date(doc.updatedAt || doc.createdAt || Date.now()).getTime();
  return admin
    ? `/admin/retailers/${doc.retailerId}/kyc/${doc.type}/file?v=${v}`
    : `/retailer/kyc/documents/${doc.type}/file?v=${v}`;
}

/** Load a stored KYC document's bytes from the CDN. */
async function readKycFile(stored) {
  // Rows from before the CDN switch held S3 keys; S3 has been retired, so
  // those documents have to be uploaded again by the retailer.
  if (!isUrl(stored)) throw new AppError("This document is no longer available — please upload it again", 410);
  const r = await fetch(stored);
  if (!r.ok) throw new AppError("Document is not available right now", 502);
  return Buffer.from(await r.arrayBuffer());
}

/**
 * Send a KYC document to an already-authorised viewer.
 * Headers keep it out of shared/browser caches and stop content sniffing.
 */
export async function sendKycFile(res, doc) {
  if (!doc) throw new AppError("Document not found", 404);
  let body;
  try {
    body = await readKycFile(doc.fileUrl);
  } catch (err) {
    if (err instanceof AppError) throw err;
    console.error("[kyc] read failed:", err?.message);
    throw new AppError("Document is not available right now", 502);
  }
  const inline = INLINE_MIME.has(doc.mimeType);
  const safeName = String(doc.fileName || "document").replace(/[^\w.\- ]/g, "_");
  res.set({
    "Content-Type": inline ? doc.mimeType : "application/octet-stream",
    "Content-Length": body.length,
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safeName}"`,
    "Cache-Control": "private, no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  return res.status(200).send(body);
}
