import prisma from "../config/prismaClient.js";
import { getCachedAdmin } from "../utils/adminAuthCache.js";

const loadAdmin = (id) =>
  prisma.admin.findUnique({
    where: { id },
    include: {
      role: { include: { permissions: { include: { permission: true } } } },
      extraPermissions: true,
    },
  });

/**
 * Gate admin-only routes.
 * Expects req.session.user = { id, role: 'ADMIN', adminId }
 */
export async function requireAdmin(req, res, next) {
  try {
    const sessionUser = req.session?.user;
    if (!sessionUser || sessionUser.role !== "ADMIN" || !sessionUser.adminId) {
      return res
        .status(401)
        .json({ success: false, message: "Not authenticated" });
    }

    const cached = await getCachedAdmin(sessionUser.adminId, loadAdmin);
    const admin = cached && structuredClone(cached);

    if (!admin || !admin.isActive) {
      return res
        .status(401)
        .json({ success: false, message: "Admin not found or inactive" });
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Permission check. Use after requireAdmin.
 *   router.post('/x', requireAdmin, requirePermission('RETAILER_APPROVE'), ctrl)
 * The ADMIN role bypasses checks; STAFF roles are permission-gated.
 */
export function requirePermission(permissionName) {
  return (req, res, next) => {
    const admin = req.admin;
    if (!admin) {
      return res
        .status(401)
        .json({ success: false, message: "Not authenticated" });
    }

    if (admin.role?.name === "ADMIN") {
      return next();
    }

    const rolePerms = (admin.role?.permissions || []).map(
      (rp) => rp.permission?.name
    );
    const extraPerms = (admin.extraPermissions || []).map((p) => p.name);
    const allPerms = new Set([...rolePerms, ...extraPerms]);

    if (!allPerms.has(permissionName)) {
      return res
        .status(403)
        .json({ success: false, message: "Permission denied" });
    }
    next();
  };
}
