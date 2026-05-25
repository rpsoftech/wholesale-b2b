import { Router } from "express";
import {
  requireAdmin,
  requirePermission,
} from "../../middleware/requireAdmin.js";
import { publicGet, adminGet, adminUpdate } from "./siteSettingsController.js";

// Two surfaces — kept on separate sub-routers and mounted at different paths.
const publicRouter = Router();
publicRouter.get("/", publicGet);

const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/", adminGet);
adminRouter.patch("/", requirePermission("SETTINGS_UPDATE"), adminUpdate);

export { publicRouter as siteSettingsPublicRouter, adminRouter as siteSettingsAdminRouter };
