import { Router } from "express";
import { requireRetailer } from "../../middleware/requireRetailer.js";
import { list, detail } from "./enquiryController.js";

const router = Router();

// Retailer-facing enquiry history — gated by retailer login.
router.use(requireRetailer);

router.get("/", list);
router.get("/:id", detail);

export default router;
