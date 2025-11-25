import { Router } from "express";
import dailyWearImageController from "../../controller/dailyWearImage/dailyWearImageController.js";
import { upload } from "../../middleware/aws.file.stream.js";

const router = Router();

// Admin routes
router.get("/fetch", dailyWearImageController.getDailyWearImage);
router.patch("/update", upload.any(), dailyWearImageController.updateDailyWearImage);

// Public route
router.get("/public", dailyWearImageController.getPublicDailyWearImage);

export default router;