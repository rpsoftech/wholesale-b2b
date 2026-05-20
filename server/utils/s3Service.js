import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import s3 from "../config/awss3.js";
import { AppError } from "./appError.js";

const BUCKET = process.env.AWS_BUCKET_NAME;
const SIGNED_URL_TTL = 300; // 5 minutes — short-lived links for sensitive KYC docs

/**
 * Private object store for sensitive files (KYC documents).
 *
 * Files are NOT public — they live under a `kyc/` prefix and are only ever
 * exposed through short-lived presigned GET URLs. Never store a public URL
 * for these; always store the raw `s3Key` and sign on read.
 */

/** Build a stable, collision-free object key for a KYC document. */
export function buildKycKey(retailerId, docType, originalName) {
  const ext = (originalName.split(".").pop() || "bin")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 8);
  return `kyc/${retailerId}/${docType.toLowerCase()}-${randomUUID()}.${ext}`;
}

/** Upload a buffer to S3 as a private object. Returns the stored key. */
export async function uploadPrivateObject({ buffer, key, contentType }) {
  if (!BUCKET) {
    throw new AppError("File storage is not configured", 500);
  }
  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        // Defence-in-depth: even if bucket policy is loose, mark these private.
        ACL: "private",
      })
    );
    return key;
  } catch (err) {
    console.error("[s3Service] upload failed:", err?.message);
    throw new AppError("Could not upload document. Please try again.", 502);
  }
}

/** Generate a short-lived presigned GET URL for a private object. */
export async function getSignedReadUrl(key, ttlSeconds = SIGNED_URL_TTL) {
  if (!key) return null;
  try {
    return await getSignedUrl(
      s3,
      new GetObjectCommand({ Bucket: BUCKET, Key: key }),
      { expiresIn: ttlSeconds }
    );
  } catch (err) {
    console.error("[s3Service] sign failed:", err?.message);
    return null;
  }
}

/** Best-effort delete — never throws (used when replacing a re-uploaded doc). */
export async function deletePrivateObject(key) {
  if (!key || !BUCKET) return;
  try {
    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
  } catch (err) {
    console.warn("[s3Service] delete failed (ignored):", err?.message);
  }
}
