import { successResponse } from "../../utils/responseHandler.js";
import { endSession, ADMIN_COOKIE } from "../../config/sessions.js";
import {
  initiateLogin,
  verifyOtpAndLogin,
  resendOtp,
  forgotPassword,
  resetPassword,
  shapeAdmin,
  updateMyProfile,
  changeMyPassword,
} from "./adminAuthService.js";
import {
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
} from "./adminAuthValidator.js";

export async function login(req, res, next) {
  try {
    const data = loginSchema.parse(req.body);
    const result = await initiateLogin(data);
    return successResponse(res, 200, "OTP sent", result);
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const data = verifyOtpSchema.parse(req.body);
    const admin = await verifyOtpAndLogin(data);

    req.session.user = {
      id: admin.id,
      adminId: admin.id,
      role: "ADMIN",
      email: admin.email,
    };

    return successResponse(res, 200, "Login successful", shapeAdmin(admin));
  } catch (err) {
    next(err);
  }
}

export async function resend(req, res, next) {
  try {
    const data = resendOtpSchema.parse(req.body);
    const result = await resendOtp(data);
    return successResponse(res, 200, result.message, {});
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    // Only this portal's session — the other login (if any) stays signed in.
    await endSession(req, res, ADMIN_COOKIE);
    return successResponse(res, 200, "Logged out", {});
  } catch (err) {
    next(err);
  }
}

export async function forgot(req, res, next) {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    const result = await forgotPassword(data);
    return successResponse(res, 200, result.message, {});
  } catch (err) {
    next(err);
  }
}

export async function reset(req, res, next) {
  try {
    const data = resetPasswordSchema.parse(req.body);
    const result = await resetPassword(data);
    return successResponse(res, 200, result.message, {});
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    // requireAdmin already loaded this admin with the same include as getMe.
    const profile = shapeAdmin(req.admin);
    return successResponse(res, 200, "OK", profile);
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req, res, next) {
  try {
    const data = updateProfileSchema.parse(req.body);
    return successResponse(res, 200, "Profile updated", await updateMyProfile(req.admin.id, data));
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const data = changePasswordSchema.parse(req.body);
    const result = await changeMyPassword(req.admin.id, data);
    return successResponse(res, 200, result.message, {});
  } catch (err) {
    next(err);
  }
}
