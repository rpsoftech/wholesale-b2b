import { Router } from "express";
import publicController from "../../controller/indexPagePublicAPI/publicController.js";

const router = Router();

// public api index page......................................................
router.get("/data", publicController.fetchIndexPageData);
router.post("/contact", publicController.fetchIndexPageData);

//product page data filter jewellery type, style, shape, gold color, shape diamond color...................
router.get("/side-filter", publicController.fetchFilterData);

export default router;
