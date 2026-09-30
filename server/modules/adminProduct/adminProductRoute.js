import { Router } from "express";
import {
  requireAdmin,
  requirePermission,
} from "../../middleware/requireAdmin.js";
import {
  list,
  images,
  statsHandler,
  update,
  bulkVisibility,
  categoryOptions,
  removeImage,
  makePrimary,
  reorderImages,
  bulkPublish,
} from "./adminProductController.js";

const router = Router();
router.use(requireAdmin);

router.get("/", requirePermission("CATALOGUE_VIEW"), list);
router.get("/stats", requirePermission("CATALOGUE_VIEW"), statsHandler);
router.get("/categories", requirePermission("CATALOGUE_VIEW"), categoryOptions);
router.get("/:id/images", requirePermission("CATALOGUE_VIEW"), images);
router.put("/:id/images/order", requirePermission("CATALOGUE_UPDATE"), reorderImages);
router.patch("/:id/images/:imageId/primary", requirePermission("CATALOGUE_UPDATE"), makePrimary);
router.delete("/:id/images/:imageId", requirePermission("CATALOGUE_UPDATE"), removeImage);
router.patch("/bulk-publish", requirePermission("CATALOGUE_UPDATE"), bulkPublish);
router.patch(
  "/bulk-visibility",
  requirePermission("CATALOGUE_UPDATE"),
  bulkVisibility
);
router.patch("/:id", requirePermission("CATALOGUE_UPDATE"), update);

export default router;
