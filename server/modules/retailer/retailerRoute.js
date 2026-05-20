import { Router } from "express";
import { requireAdmin, requirePermission } from "../../middleware/requireAdmin.js";
import {
  list,
  create,
  detail,
  approve,
  reject,
  resubmit,
  suspend,
  reinstate,
} from "./retailerController.js";

const router = Router();

router.use(requireAdmin);

router.get("/", requirePermission("RETAILER_VIEW"), list);
router.post("/", requirePermission("RETAILER_CREATE"), create);
router.get("/:id", requirePermission("RETAILER_VIEW"), detail);

router.post("/:id/approve", requirePermission("RETAILER_APPROVE"), approve);
router.post("/:id/reject", requirePermission("RETAILER_REJECT"), reject);
// Requesting a re-upload is a softer rejection — gated by the same permission.
router.post("/:id/request-resubmit", requirePermission("RETAILER_REJECT"), resubmit);
router.post("/:id/suspend", requirePermission("RETAILER_SUSPEND"), suspend);
// Reinstate (lift suspension / reopen a rejection) — an approval-class action.
router.post("/:id/reinstate", requirePermission("RETAILER_APPROVE"), reinstate);

export default router;
