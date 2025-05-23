import { Router } from "express";
import { verifyEmail } from "../../utils/verifyEmail.js";
import {
  customerLogin,
  customerRegister,
  updateCustomerController,
} from "../../controller/auth/customerController.js";

const router = Router();

router.post("/register", customerRegister);
router.post("/login", customerLogin);
router.patch("/update", updateCustomerController);
router.get("/verifyemail", verifyEmail);

export default router;
