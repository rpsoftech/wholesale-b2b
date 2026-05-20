import { Router } from "express";
import { requireAdmin } from "../../middleware/requireAdmin.js";
import { list, summary, read, readAll } from "./notificationController.js";

const router = Router();

// Notifications are personal to every signed-in admin — gated by login only,
// not a discrete permission (the bell is a core surface for all admins).
router.use(requireAdmin);

router.get("/", list);
router.get("/summary", summary);
router.post("/read-all", readAll);
router.post("/:id/read", read);

export default router;
