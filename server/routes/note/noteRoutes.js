import { Router } from "express";
import noteController from "../../controller/note/noteController.js";

const router = Router();

router.get("/fetch", noteController.getNote);
router.get("/fetch/:id", noteController.getNoteById);
router.post("/create", noteController.createNote);
router.patch("/update/:id", noteController.updateNote);
router.delete("/delete/:id", noteController.deleteNote);
router.patch("/toggle/:id", noteController.toggleNote);

export default router;