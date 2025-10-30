import { Router } from "express";
import headerImageController from "../../controller/headerImage/headerImageController.js";
import { upload } from "../../middleware/aws.file.stream.js";

const router = Router();

// Admin routes
router.get("/fetch", headerImageController.getHeaderImage);
router.patch("/update", upload.any(), headerImageController.updateHeaderImage);

// Public route
router.get("/public", headerImageController.getPublicHeaderImage);

export default router;