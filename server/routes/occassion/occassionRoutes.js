import { Router } from "express";
import occassionController from "../../controller/occassion/occassionController.js";

const router = Router();

router.get("/fetch", occassionController.getOccassion);
router.get("/fetch/:id", occassionController.getOccassionById);
router.post("/create", occassionController.createOccassion);
router.patch("/update/:id", occassionController.updateOccassion);
router.delete("/delete/:id", occassionController.deleteOccassion);
router.patch("/toggle/:id", occassionController.toggleOccassion);

export default router;
