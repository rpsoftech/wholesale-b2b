import { Router } from "express";
import adminAuthRoutes from "./adminAuth/adminAuthRoute.js";
import permissionRoutes from "./permission/permissionRoute.js";
import retailerAuthRoutes from "./retailerAuth/retailerAuthRoute.js";
import retailerKycRoutes from "./retailerKyc/retailerKycRoute.js";
import retailerProfileRoutes from "./retailerProfile/retailerProfileRoute.js";
import enquiryRoutes from "./enquiry/enquiryRoute.js";
import enquiryBasketRoutes from "./enquiryBasket/enquiryBasketRoute.js";
import adminEnquiryRoutes from "./adminEnquiry/adminEnquiryRoute.js";
import adminProductRoutes from "./adminProduct/adminProductRoute.js";
import mediaRoutes from "./media/mediaRoute.js";
import retailerRoutes from "./retailer/retailerRoute.js";
import notificationRoutes from "./notification/notificationRoute.js";
import {
  siteSettingsPublicRouter,
  siteSettingsAdminRouter,
} from "./siteSettings/siteSettingsRoute.js";
import publicCatalogueRoutes from "./publicCatalogue/publicCatalogueRoute.js";
import erpSyncRoutes from "./erpSync/erpSyncRoute.js";
import adminCatalogueRoutes from "./adminCatalogue/adminCatalogueRoute.js";
import adminAnalyticsRoutes from "./adminAnalytics/adminAnalyticsRoute.js";
import {
  reviewPublicRouter,
  reviewRetailerRouter,
  reviewAdminRouter,
} from "./review/reviewRoute.js";
import {
  pageContentPublicRouter,
  pageContentAdminRouter,
} from "./pageContent/pageContentRoute.js";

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
router.use("/auth/retailer", retailerAuthRoutes);
router.use("/retailer/kyc", retailerKycRoutes);
router.use("/retailer/basket", enquiryBasketRoutes);
router.use("/retailer/enquiries", enquiryRoutes);
router.use("/retailer/reviews", reviewRetailerRouter);
router.use("/retailer", retailerProfileRoutes);
router.use("/admin/retailers", retailerRoutes);
router.use("/admin/enquiries", adminEnquiryRoutes);
router.use("/admin/products", adminProductRoutes);
router.use("/admin/media", mediaRoutes);
router.use("/admin/sync", erpSyncRoutes);
router.use("/admin/catalogue", adminCatalogueRoutes);
router.use("/admin/notifications", notificationRoutes);
router.use("/admin/analytics", adminAnalyticsRoutes);
router.use("/admin/reviews", reviewAdminRouter);
router.use("/admin/settings", siteSettingsAdminRouter);
router.use("/admin/pages", pageContentAdminRouter);
router.use("/admin", permissionRoutes);
router.use("/public/settings", siteSettingsPublicRouter);
router.use("/public/products", publicCatalogueRoutes);
router.use("/public/reviews", reviewPublicRouter);
router.use("/public/pages", pageContentPublicRouter);

export default router;
