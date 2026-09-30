import { Router } from "express";
import { requireAdmin, requirePermission } from "../../middleware/requireAdmin.js";
import { run, status, logs, logDetail } from "./erpSyncController.js";

const router = Router();
router.use(requireAdmin);

router.get("/status", requirePermission("SYNC_VIEW_LOGS"), status);
router.get("/logs", requirePermission("SYNC_VIEW_LOGS"), logs);
router.get("/logs/:id", requirePermission("SYNC_VIEW_LOGS"), logDetail);
router.post("/run", requirePermission("SYNC_TRIGGER"), run);

export default router;
