import { Router } from "express";
import {
  requireRetailer,
  requireApprovedRetailer,
} from "../../middleware/requireRetailer.js";
import { list, detail, create } from "./enquiryController.js";

const router = Router();

// Retailer-facing enquiry surface. Login is required everywhere; KYC-approved
// is required to *create* a new enquiry but not to view history.
router.use(requireRetailer);

router.get("/", list);
router.get("/:id", detail);
router.post("/", requireApprovedRetailer, create);

export default router;
