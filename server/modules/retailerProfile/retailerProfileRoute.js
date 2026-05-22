import { Router } from "express";
import { requireRetailer } from "../../middleware/requireRetailer.js";
import { profile, update, dashboard } from "./retailerProfileController.js";

const router = Router();

// Self-service retailer portal — gated by retailer login.
router.use(requireRetailer);

router.get("/profile", profile);
router.patch("/profile", update);
router.get("/dashboard", dashboard);

export default router;
