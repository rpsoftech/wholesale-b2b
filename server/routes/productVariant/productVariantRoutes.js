import { Router } from "express";
import productVariantController from "../../controller/productVariant/productVariantController.js";

const router = Router();
router.get("/fetch", productVariantController.getProductVariant);
router.get("/fetch/:id", productVariantController.getProductVariantById);
router.post("/create", productVariantController.createProductVariant);
router.patch("/update/:id", productVariantController.updateProductVariant);
router.delete("/delete/:id", productVariantController.deleteProductVariant);
router.patch(
  "/update/activeInactive/:id",
  productVariantController.toggleProductVariant
);
router.patch(
  "/isFeatured/status/:id",
  productVariantController.featuredProductVariant
);
router.patch(
  "/isNewArrival/status/:id",
  productVariantController.newArrivalProductVariant
);

export default router;
