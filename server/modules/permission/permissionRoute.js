import { Router } from "express";
import {
  requireAdmin,
  requirePermission,
} from "../../middleware/requireAdmin.js";
import {
  seed,
  getAllPermissions,
  getAllRoles,
  getOneRole,
  createOne,
  updateOne,
  deleteOne,
  setPermissionsOnRole,
} from "./permissionController.js";

const router = Router();

// All endpoints require admin auth
router.use(requireAdmin);

// Permissions
router.post("/permissions/seed", seed); // SUPER_ADMIN only (enforced by route consumer)
router.get(
  "/permissions",
  requirePermission("PERMISSION_VIEW"),
  getAllPermissions
);

// Roles
router.get("/roles", requirePermission("ROLE_VIEW"), getAllRoles);
router.get("/roles/:id", requirePermission("ROLE_VIEW"), getOneRole);
router.post("/roles", requirePermission("ROLE_CREATE"), createOne);
router.patch("/roles/:id", requirePermission("ROLE_UPDATE"), updateOne);
router.delete("/roles/:id", requirePermission("ROLE_DELETE"), deleteOne);
router.put(
  "/roles/:id/permissions",
  requirePermission("ROLE_UPDATE"),
  setPermissionsOnRole
);

export default router;
