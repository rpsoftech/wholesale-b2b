import { Router } from "express";
import { requireAdmin } from "../../middleware/requireAdmin.js";
import {
  login,
  verifyOtp,
  resend,
  logout,
  forgot,
  reset,
  me,
  updateMe,
  changePassword,
} from "./adminAuthController.js";

const router = Router();

// Public — login flow (password + email OTP)
router.post("/login", login);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resend);

// Password reset
router.post("/forgot-password", forgot);
router.post("/reset-password", reset);

// Authenticated
router.post("/logout", requireAdmin, logout);
router.get("/me", requireAdmin, me);
router.patch("/me", requireAdmin, updateMe);
router.post("/change-password", requireAdmin, changePassword);

export default router;
