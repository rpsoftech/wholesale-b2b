import { Router } from "express";
import caratWeightImageController from "../../controller/caratWeightImage/caratWeightImageController.js";
import { upload } from "../../middleware/aws.file.stream.js";

const router = Router();

// Admin routes
router.get("/fetch", caratWeightImageController.getCaratWeightImage);
router.patch("/update", upload.any(), caratWeightImageController.updateCaratWeightImage);

// Public route
router.get("/public", caratWeightImageController.getPublicCaratWeightImage);

export default router;