import { Router } from "express";
import productStyleController from "../../controller/productStyle/productStyleController.js";

const router = Router();

router.get("/fetch", productStyleController.getProductStyle);
router.get("/fetch/:id", productStyleController.getProductStyleById);
router.post("/create", productStyleController.createProductStyle);
router.patch("/update/:id", productStyleController.updateProductStyle);
router.delete("/delete/:id", productStyleController.deleteProductStyle);
export default router;
