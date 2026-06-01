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
} from "./adminProductController.js";

const router = Router();
router.use(requireAdmin);

router.get("/", requirePermission("CATALOGUE_VIEW"), list);
router.get("/stats", requirePermission("CATALOGUE_VIEW"), statsHandler);
router.get("/:id/images", requirePermission("CATALOGUE_VIEW"), images);
router.patch(
  "/bulk-visibility",
  requirePermission("CATALOGUE_UPDATE"),
  bulkVisibility
);
router.patch("/:id", requirePermission("CATALOGUE_UPDATE"), update);

export default router;
