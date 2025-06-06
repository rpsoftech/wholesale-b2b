import { Router } from "express";
import jewelryTypeConroller from "../../controller/jewelry/jewelryTypeController.js";
import { upload } from "../../middleware/aws.file.stream.js";

const router = Router();

router.get("/fetch", jewelryTypeConroller.jewelryTypeGetController);
router.get("/fetch/:id", jewelryTypeConroller.jewelryTypeGetByIdController);
router.post(
  "/create",
  upload.any(),
  jewelryTypeConroller.jewelryTypePostController
);
router.delete("/delete/:id", jewelryTypeConroller.JewelryTypeDeleteController);
router.patch("/toggle/:id", jewelryTypeConroller.jewelryTypeToggleController);
router.patch(
  "/update/:id",
  upload.any(),
  jewelryTypeConroller.jewelryTypeUpdateController
);

export default router;
