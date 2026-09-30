import { successResponse } from "../../utils/responseHandler.js";
import { endSession, RETAILER_COOKIE } from "../../config/sessions.js";
import {
  registerRetailer,
  verifyEmail,
  resendVerification,
  initiateLogin,
  verifyOtpAndLogin,
  resendOtp,
  forgotPassword,
  resetPassword,
  getMe,
  shapeRetailer,
} from "./retailerAuthService.js";
import {
  registerSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./retailerAuthValidator.js";

export async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);
    const result = await registerRetailer(data);
    return successResponse(
      res,
      201,
      "Account created. Check your email to verify.",
      result
    );
  } catch (err) {
    next(err);
  }
}

export async function verify(req, res, next) {
  try {
    const data = verifyEmailSchema.parse(req.body);
    const result = await verifyEmail(data);
    return successResponse(res, 200, result.message, {});
  } catch (err) {
    next(err);
  }
}

export async function resendVerify(req, res, next) {
  try {
    const data = resendVerificationSchema.parse(req.body);
    const result = await resendVerification(data);
    return successResponse(res, 200, result.message, {});
  } catch (err) {
    next(err);
  }
}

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
    const retailer = await verifyOtpAndLogin(data);

    req.session.user = {
      id: retailer.id,
      retailerId: retailer.id,
      role: "RETAILER",
      email: retailer.email,
    };

    return successResponse(
      res,
      200,
      "Login successful",
      shapeRetailer(retailer)
    );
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
    await endSession(req, res, RETAILER_COOKIE);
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
    const profile = await getMe(req.retailer.id);
    return successResponse(res, 200, "OK", profile);
  } catch (err) {
    next(err);
  }
}
