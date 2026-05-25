import { Router } from "express";
import { list, detail, facets } from "./publicCatalogueController.js";

const router = Router();

// Storefront catalogue — open, no auth.
router.get("/facets", facets);
router.get("/", list);
router.get("/:slug", detail);

export default router;
