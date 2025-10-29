import { Router } from "express";
import { upload } from "../../middleware/aws.file.stream.js";
import announcementBannerController from "../../controller/announcementBanner/announcementBannerController.js";

const router = Router();

// Admin routes
router.get("/fetch", announcementBannerController.getAnnouncementBanner);
router.patch("/update", upload.any(), announcementBannerController.updateAnnouncementBanner);
router.patch("/update/toggle", announcementBannerController.toggleAnnouncementBanner);

// Public
router.get("/public", announcementBannerController.getPublicAnnouncementBanner);

export default router;