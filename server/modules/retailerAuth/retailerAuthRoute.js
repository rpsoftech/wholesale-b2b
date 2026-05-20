import { Router } from "express";
import { requireRetailer } from "../../middleware/requireRetailer.js";
import {
  register,
  verify,
  resendVerify,
  login,
  verifyOtp,
  resend,
  logout,
  forgot,
  reset,
  me,
} from "./retailerAuthController.js";

const router = Router();

// Public — registration + email verification
router.post("/register", register);
router.post("/verify-email", verify);
router.post("/resend-verification", resendVerify);

// Public — login flow (password + email OTP)
router.post("/login", login);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resend);

// Public — password reset
router.post("/forgot-password", forgot);
router.post("/reset-password", reset);

// Authenticated
router.post("/logout", requireRetailer, logout);
router.get("/me", requireRetailer, me);

export default router;
