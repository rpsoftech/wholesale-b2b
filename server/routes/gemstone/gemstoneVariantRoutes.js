import { Router } from "express";
import gemstoneVariantController from "../../controller/gemstone/gemstoneVariantController.js";
import { upload } from "../../middleware/aws.file.stream.js";

const router = Router();

router.get("/fetch", gemstoneVariantController.getMetalVariant);
router.get("/fetch/:id", gemstoneVariantController.getGemstoneVariantById);
router.post(
  "/create",
  upload.any(),
  gemstoneVariantController.createMetalVariant
);
router.patch(
  "/update/:id",
  upload.any(),
  gemstoneVariantController.updateGemstoneVariant
);
router.delete("/delete/:id", gemstoneVariantController.deleteGemstoneVariant);

export default router;
