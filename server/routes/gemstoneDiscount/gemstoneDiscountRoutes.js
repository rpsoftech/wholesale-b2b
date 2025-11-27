import { Router } from "express";
import gemstoneDiscountController from "../../controller/gemstoneDiscount/gemstoneDiscountController.js";
const router = Router();

router.post("/create", gemstoneDiscountController.createGemstoneDiscountController);
router.post(
  "/apply-discount/:discountId",
  gemstoneDiscountController.applyDiscountToMultiple
);
router.post("/remove-discount", gemstoneDiscountController.removeDiscountHandler);
router.get(
  "/fetch/all",
  gemstoneDiscountController.getAllGemstoneDiscountsController
);
router.get(
  "/fetch/:id",
  gemstoneDiscountController.getGemstoneDiscountByIdController
);
router.patch(
  "/update/:id",
  gemstoneDiscountController.updateGemstoneDiscountController
);
router.delete(
  "/delete/:id",
  gemstoneDiscountController.deleteGemstoneDiscountController
);

export default router;