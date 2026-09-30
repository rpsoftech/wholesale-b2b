import { Router } from "express";
import { requireAdmin, requirePermission } from "../../middleware/requireAdmin.js";
import * as c from "./adminCatalogueController.js";

const router = Router();
router.use(requireAdmin);

router.get("/categories", requirePermission("CATALOGUE_VIEW"), c.listCategories);
router.post("/categories", requirePermission("CATALOGUE_CREATE"), c.createCategory);
router.patch("/categories/:id", requirePermission("CATALOGUE_UPDATE"), c.updateCategory);
router.delete("/categories/:id", requirePermission("CATALOGUE_DELETE"), c.deleteCategory);

router.get("/collections", requirePermission("CATALOGUE_VIEW"), c.listCollections);
router.post("/collections", requirePermission("CATALOGUE_CREATE"), c.createCollection);
router.patch("/collections/:id", requirePermission("CATALOGUE_UPDATE"), c.updateCollection);
router.delete("/collections/:id", requirePermission("CATALOGUE_DELETE"), c.deleteCollection);

router.get("/masters", requirePermission("CATALOGUE_VIEW"), c.listMasters);
router.post("/masters/:type", requirePermission("CATALOGUE_CREATE"), c.createMaster);
router.patch("/masters/:type/:id", requirePermission("CATALOGUE_UPDATE"), c.updateMaster);

export default router;
