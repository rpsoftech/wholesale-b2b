import { Router } from "express";
import paymentController from "../../controller/paymentController/paymentController.js";

const router = Router();

router.post("/verify", paymentController.verifyRazorpayPayment);
router.post("/verify/paypall", paymentController.verifyPayPalPayment);

export default router;
