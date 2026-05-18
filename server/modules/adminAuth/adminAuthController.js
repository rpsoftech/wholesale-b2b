import { successResponse } from "../../utils/responseHandler.js";
import {
  initiateLogin,
  verifyOtpAndLogin,
  resendOtp,
  forgotPassword,
  resetPassword,
  getMe,
  shapeAdmin,
} from "./adminAuthService.js";
import {
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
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
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("connect.sid");
      return successResponse(res, 200, "Logged out", {});
    });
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
    const profile = await getMe(req.admin.id);
    return successResponse(res, 200, "OK", profile);
  } catch (err) {
    next(err);
  }
}
