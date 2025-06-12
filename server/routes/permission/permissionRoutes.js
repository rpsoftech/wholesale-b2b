// routes/permission.routes.js
import express from "express";
import permissionController from "../../controllers/permissionController/permissionController.js";

const router = express.Router();

router.post("/create", permissionController.createPermission);
router.get("/fetch", permissionController.getAllPermissions);
// router.get("/by/:id", permissionController.getAllPermissions);

router.post(
  "/assign/:adminId/add",
  permissionController.addExtraPermissionsToAdmin
);
router.post(
  "/:adminId/remove",
  permissionController.removeExtraPermissionFromAdmin
);
router.get("/:adminId", permissionController.getAllPermissionsForAdmin);

export default router;
