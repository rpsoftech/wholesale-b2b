import prisma from "../config/prismaClient.js";

/**
 * Central notification creator — the single place any module emits a
 * notification from. New sources (orders, requests, payments…) just call
 * `notifyAdmins` / `notifyRetailer`; the read/list API picks them up for free.
 *
 * All creators are non-fatal: a failed notification must never break the
 * business action that triggered it.
 *
 * `type` must be a NotificationType enum value (see prisma schema):
 *   RETAILER_SIGNUP | RETAILER_APPROVED | RETAILER_REJECTED |
 *   ENQUIRY_RAISED | ENQUIRY_STATUS_CHANGED | QUOTATION_SHARED |
 *   QUOTATION_ACCEPTED | SYNC_COMPLETED | SYNC_FAILED | CUSTOM
 */

/** Notify every admin (audience-wide ADMIN notification). */
export async function notifyAdmins({
  type,
  title,
  message,
  referenceType = null,
  referenceId = null,
  url = null,
}) {
  try {
    return await prisma.notification.create({
      data: {
        audience: "ADMIN",
        type,
        title,
        message,
        referenceType,
        referenceId,
        url,
      },
    });
  } catch (err) {
    console.error("[notify] admin notification failed:", err?.message);
    return null;
  }
}

/** Notify a single retailer. */
export async function notifyRetailer(
  retailerId,
  { type, title, message, referenceType = null, referenceId = null, url = null }
) {
  try {
    return await prisma.notification.create({
      data: {
        audience: "RETAILER",
        retailerId,
        type,
        title,
        message,
        referenceType,
        referenceId,
        url,
      },
    });
  } catch (err) {
    console.error("[notify] retailer notification failed:", err?.message);
    return null;
  }
}
