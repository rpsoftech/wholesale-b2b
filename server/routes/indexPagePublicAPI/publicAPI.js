import { Router } from "express";
import publicController from "../../controller/indexPagePublicAPI/publicController.js";

const router = Router();

// public api index page......................................................
router.get("/data", publicController.fetchIndexPageData);
router.post("/contact", publicController.fetchIndexPageData);

export default router;
