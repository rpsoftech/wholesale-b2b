// routes/role.routes.js
import express from "express";
import roleController from "../../controllers/roleController/roleController.js";

const router = express.Router();

router.post("/create", roleController.createRole);
router.get("/fetch", roleController.getAllRoles);
router.get("/by/:id", roleController.getRoleById);
router.post(
  "/assign/:roleId/permissions",
  roleController.assignPermissionsToRole
);
router.patch("/update", roleController.updateRole);
router.delete("/delete/:id", roleController.deleteRole);

export default router;
