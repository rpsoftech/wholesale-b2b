import { Router } from "express";
import jewelryTypeConroller from "../../controller/jewelry/jewelryTypeController.js";

const router = Router();

router.get("/fetch", jewelryTypeConroller.jewelryTypeGetController);
router.get("/fetch/:id", jewelryTypeConroller.jewelryTypeGetByIdController);
router.post("/create", jewelryTypeConroller.jewelryTypePostController);
router.delete("/delete/:id", jewelryTypeConroller.JewelryTypeDeleteController);
router.patch("/update/:id", jewelryTypeConroller.jewelryTypeUpdateController);

export default router;
