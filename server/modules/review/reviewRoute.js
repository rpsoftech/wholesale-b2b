import { Router } from "express";
import {
  requireRetailer,
  requireApprovedRetailer,
} from "../../middleware/requireRetailer.js";
import { requireAdmin, requirePermission } from "../../middleware/requireAdmin.js";
import {
  publicList,
  eligibility,
  create,
  mine,
  adminList,
  adminModerate,
  adminDelete,
} from "./reviewController.js";

// Storefront — approved reviews + rating summary for a product. Open, no auth.
export const reviewPublicRouter = Router();
reviewPublicRouter.get("/:slug", publicList);

// Retailer-facing — must be logged in. Submitting requires KYC approval.
export const reviewRetailerRouter = Router();
reviewRetailerRouter.use(requireRetailer);
reviewRetailerRouter.get("/mine", mine);
reviewRetailerRouter.get("/eligibility/:slug", eligibility);
reviewRetailerRouter.post("/", requireApprovedRetailer, create);

// Admin — moderation queue.
export const reviewAdminRouter = Router();
reviewAdminRouter.use(requireAdmin);
reviewAdminRouter.get("/", requirePermission("REVIEW_VIEW"), adminList);
reviewAdminRouter.patch("/:id", requirePermission("REVIEW_MODERATE"), adminModerate);
reviewAdminRouter.delete("/:id", requirePermission("REVIEW_MODERATE"), adminDelete);
