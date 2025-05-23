import { Router } from "express";
import gemstoneVariantController from "../../controller/gemstone/gemstoneVariantController.js";

const router = Router();

router.get("/fetch", gemstoneVariantController.getMetalVariant);
router.get("/fetch/:id", gemstoneVariantController.getGemstoneVariantById);
router.post("/create", gemstoneVariantController.createMetalVariant);
router.patch("/update/:id", gemstoneVariantController.updateGemstoneVariant);
router.delete("/delete/:id", gemstoneVariantController.deleteGemstoneVariant);

export default router;
