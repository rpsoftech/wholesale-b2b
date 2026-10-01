import { Router } from "express";
import { z } from "zod";
import { requireAdmin, requirePermission } from "../../middleware/requireAdmin.js";
import { successResponse } from "../../utils/responseHandler.js";
import { getAnalytics } from "./adminAnalyticsService.js";

const querySchema = z.object({
  period: z.enum(["7D", "30D", "90D", "YTD"]).default("30D"),
});

const router = Router();
router.use(requireAdmin);

// Reports are built from enquiry data, so they share the enquiry view permission.
router.get("/", requirePermission("ENQUIRY_VIEW"), async (req, res, next) => {
  try {
    const { period } = querySchema.parse(req.query);
    return successResponse(res, 200, "OK", await getAnalytics({ period }));
  } catch (err) {
    next(err);
  }
});

export default router;
