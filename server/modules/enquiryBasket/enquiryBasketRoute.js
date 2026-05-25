import { Router } from "express";
import {
  requireRetailer,
  requireApprovedRetailer,
} from "../../middleware/requireRetailer.js";
import { get, add, update, remove, clear } from "./enquiryBasketController.js";

const router = Router();

// Login required + KYC approved — B2B model: only verified retailers raise enquiries.
router.use(requireRetailer, requireApprovedRetailer);

router.get("/", get);
router.post("/items", add);
router.patch("/items/:id", update);
router.delete("/items/:id", remove);
router.delete("/", clear);

export default router;
