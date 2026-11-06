import { Router } from "express";
import { requireAdmin, requirePermission } from "../../middleware/requireAdmin.js";
import { publicGet, publicLegalNav, adminGet, adminSaveDraft, adminPublish, adminDiscard } from "./pageContentController.js";

const publicRouter = Router();
// Specific route before "/:slug" so it isn't swallowed by the slug matcher.
publicRouter.get("/legal-nav", publicLegalNav);
publicRouter.get("/:slug", publicGet);

const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.get("/:slug", requirePermission("CONTENT_VIEW"), adminGet);
adminRouter.put("/:slug/draft", requirePermission("CONTENT_UPDATE"), adminSaveDraft);
adminRouter.post("/:slug/publish", requirePermission("CONTENT_UPDATE"), adminPublish);
adminRouter.post("/:slug/discard", requirePermission("CONTENT_UPDATE"), adminDiscard);

export { publicRouter as pageContentPublicRouter, adminRouter as pageContentAdminRouter };
