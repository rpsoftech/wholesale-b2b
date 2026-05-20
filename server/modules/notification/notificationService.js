import prisma from "../../config/prismaClient.js";
import { AppError } from "../../utils/appError.js";

// How many recent items the bell popover shows.
const SUMMARY_LIMIT = 8;

function shape(n) {
  return {
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.message,
    status: n.status,
    url: n.url,
    referenceType: n.referenceType,
    referenceId: n.referenceId,
    createdAt: n.createdAt,
    readAt: n.readAt,
  };
}

/**
 * Paginated notification feed for an audience.
 * @param {object} scope - { audience, retailerId? }
 */
export async function listNotifications(scope, { page, limit, status }) {
  const where = { audience: scope.audience };
  if (scope.audience === "RETAILER") where.retailerId = scope.retailerId;
  if (status) where.status = status;

  const [total, rows, unread] = await prisma.$transaction([
    prisma.notification.count({ where }),
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" }, // indexed: (audience, status, createdAt)
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.notification.count({ where: { ...where, status: "UNREAD" } }),
  ]);

  return {
    data: rows.map(shape),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    unread,
  };
}

/** Unread count + a few recent items — drives the topbar bell. */
export async function getSummary(scope) {
  const where = { audience: scope.audience };
  if (scope.audience === "RETAILER") where.retailerId = scope.retailerId;

  const [unread, recent] = await prisma.$transaction([
    prisma.notification.count({ where: { ...where, status: "UNREAD" } }),
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: SUMMARY_LIMIT,
    }),
  ]);

  return { unread, items: recent.map(shape) };
}

/** Mark one notification read — scoped so an admin can't touch a retailer's. */
export async function markRead(scope, id) {
  const where = { id, audience: scope.audience };
  if (scope.audience === "RETAILER") where.retailerId = scope.retailerId;

  const result = await prisma.notification.updateMany({
    where: { ...where, status: "UNREAD" },
    data: { status: "READ", readAt: new Date() },
  });
  if (result.count === 0) {
    // Either already read or not found — confirm it exists for a clean 404.
    const exists = await prisma.notification.findFirst({ where });
    if (!exists) throw new AppError("Notification not found", 404);
  }
  return { id };
}

/** Mark every unread notification for this audience read. */
export async function markAllRead(scope) {
  const where = { audience: scope.audience, status: "UNREAD" };
  if (scope.audience === "RETAILER") where.retailerId = scope.retailerId;

  const result = await prisma.notification.updateMany({
    where,
    data: { status: "READ", readAt: new Date() },
  });
  return { updated: result.count };
}
