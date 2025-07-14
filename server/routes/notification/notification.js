import { Router } from "express";
import notificationController from "../../controller/notification/notificationController.js";

const router = Router();

router.get("/fetch", notificationController.getAllNotification);

export default router;
