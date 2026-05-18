import { Router } from "express";
import adminAuthRoutes from "./adminAuth/adminAuthRoute.js";
import permissionRoutes from "./permission/permissionRoute.js";

// =============================================================================
// Master API Router
//
// Each module under server/modules/<moduleName>/ should expose its own router
// from `<moduleName>/routes/index.js` and be mounted below.
//
// Convention:
//   import retailerAuthRoutes from "./retailerAuth/routes/index.js";
//   router.use("/auth/retailer", retailerAuthRoutes);
//
// Modules to be scaffolded (in order):
//   - retailerAuth        — retailer signup/login/OTP
//   - adminAuth           — admin login + retailer approval
//   - masters             — categories, collections, metalColors, purities, stoneTypes, occasions
//   - catalogue           — product list, search/filter, detail
//   - enquiryBasket       — basket CRUD per retailer
//   - enquiry             — raise/list/status enquiries
//   - quotation           — admin pricing + PDF
//   - sync                — ERP sync engine + manual triggers
//   - notification        — admin & retailer notifications
//   - permission          — RBAC management
// =============================================================================

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "kuyer-sah-b2b-api" });
});

router.use("/auth/admin", adminAuthRoutes);
router.use("/admin", permissionRoutes);

export default router;
