import { Router } from "express";
import {
  requireAdmin,
  requirePermission,
} from "../../middleware/requireAdmin.js";
import {
  list,
  stats,
  detail,
  status,
  assign,
  note,
  whatsapp,
  messages,
} from "./adminEnquiryController.js";

const router = Router();
router.use(requireAdmin);

router.get("/", requirePermission("ENQUIRY_VIEW"), list);
router.get("/stats", requirePermission("ENQUIRY_VIEW"), stats);
router.get("/messages", requirePermission("ENQUIRY_VIEW"), messages);
router.get("/:id", requirePermission("ENQUIRY_VIEW"), detail);
router.patch("/:id/status", requirePermission("ENQUIRY_STATUS_UPDATE"), status);
router.patch("/:id/assign", requirePermission("ENQUIRY_ASSIGN"), assign);
router.patch("/:id/note", requirePermission("ENQUIRY_NOTE"), note);
router.post("/:id/whatsapp", requirePermission("ENQUIRY_CONTACT"), whatsapp);

export default router;
