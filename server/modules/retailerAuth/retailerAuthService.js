import bcrypt from "bcryptjs";
import crypto from "crypto";
import prisma from "../../config/prismaClient.js";
import { sendEmail } from "../../helper/sendEmail.js";
import { AppError } from "../../utils/appError.js";
import { shapeRetailer } from "../../utils/retailerPublic.js";
import { notifyAdmins } from "../../utils/notify.js";
import {
  verificationEmail,
  loginOtpEmail,
  passwordResetEmail,
} from "../../template/retailerEmails.js";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 min
const OTP_MAX_ATTEMPTS = 5;
const OTP_LOCKOUT_MS = 15 * 60 * 1000; // 15 min
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 h
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 min

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

function generate6DigitOtp() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}
function rawToken() {
  return crypto.randomBytes(32).toString("hex");
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// =============================================================================
// Registration
// =============================================================================

export async function registerRetailer(data) {
  // Friendly field-level conflict messages (vs. a generic P2002).
  const clash = await prisma.retailer.findFirst({
    where: {
      OR: [
        { email: data.email },
        { phone: data.phone },
        { gstNumber: data.gstNumber },
      ],
    },
    select: { email: true, phone: true, gstNumber: true },
  });
  if (clash) {
    if (clash.email?.toLowerCase() === data.email.toLowerCase())
      throw new AppError("An account with this email already exists", 409);
    if (clash.phone === data.phone)
      throw new AppError("An account with this phone already exists", 409);
    if (clash.gstNumber === data.gstNumber)
      throw new AppError("An account with this GSTIN already exists", 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const token = rawToken();

  const retailer = await prisma.retailer.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: passwordHash,
      businessName: data.businessName,
      businessType: data.businessType,
      businessAddress: data.businessAddress,
      city: data.city || null,
      state: data.state || null,
      pincode: data.pincode || null,
      gstNumber: data.gstNumber,
      panNumber: data.panNumber || null,
      status: "PENDING",
      isVerifiedEmail: false,
      verifyToken: hashToken(token),
      verifyTokenExpiry: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
    },
    select: { id: true, name: true, email: true, businessName: true },
  });

  // Notify admins of the new signup — non-fatal.
  notifyAdmins({
    type: "RETAILER_SIGNUP",
    title: "New retailer registered",
    message: `${retailer.businessName} (${retailer.name}) just created an account.`,
    referenceType: "Retailer",
    referenceId: retailer.id,
    url: `/admin/retailers?review=${retailer.id}`,
  });

  // Email failure must not orphan the account silently — surface it.
  try {
    const url = `${FRONTEND_URL}/verify-email?token=${token}`;
    const mail = verificationEmail({ name: retailer.name, url });
    await sendEmail({ to: retailer.email, ...mail });
  } catch (err) {
    console.error("[retailerAuth] verification email failed:", err?.message);
    throw new AppError(
      "Account created, but the verification email could not be sent. Please use resend.",
      502
    );
  }

  return { email: retailer.email };
}

// =============================================================================
// Email verification
// =============================================================================

export async function verifyEmail({ token }) {
  const retailer = await prisma.retailer.findFirst({
    where: {
      verifyToken: hashToken(token),
      verifyTokenExpiry: { gt: new Date() },
    },
    select: { id: true, isVerifiedEmail: true },
  });
  if (!retailer) {
    throw new AppError("Verification link is invalid or has expired", 400);
  }

  await prisma.retailer.update({
    where: { id: retailer.id },
    data: {
      isVerifiedEmail: true,
      verifyToken: null,
      verifyTokenExpiry: null,
    },
  });

  return { message: "Email verified. You can now sign in and complete KYC." };
}

export async function resendVerification({ email }) {
  const retailer = await prisma.retailer.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, isVerifiedEmail: true },
  });
  // Don't leak account existence.
  const generic = {
    message: "If that account exists and is unverified, a new link has been sent.",
  };
  if (!retailer || retailer.isVerifiedEmail) return generic;

  const token = rawToken();
  await prisma.retailer.update({
    where: { id: retailer.id },
    data: {
      verifyToken: hashToken(token),
      verifyTokenExpiry: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
    },
  });

  try {
    const url = `${FRONTEND_URL}/verify-email?token=${token}`;
    const mail = verificationEmail({ name: retailer.name, url });
    await sendEmail({ to: retailer.email, ...mail });
  } catch (err) {
    console.error("[retailerAuth] resend verification failed:", err?.message);
    throw new AppError("Could not send the verification email. Try again shortly.", 502);
  }
  return generic;
}

// =============================================================================
// Login (password → email OTP)
// =============================================================================

export async function initiateLogin({ email, password }) {
  const retailer = await prisma.retailer.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      password: true,
      status: true,
      isVerifiedEmail: true,
      otpAttempts: true,
      otpLastAttempt: true,
    },
  });
  if (!retailer) throw new AppError("Invalid email or password", 401);

  const passwordOk = await bcrypt.compare(password, retailer.password);
  if (!passwordOk) throw new AppError("Invalid email or password", 401);

  if (!retailer.isVerifiedEmail) {
    throw new AppError("Please verify your email before signing in", 403);
  }
  if (retailer.status === "SUSPENDED") {
    throw new AppError("Your account is suspended. Contact support.", 403);
  }

  // Lockout
  if (
    retailer.otpAttempts >= OTP_MAX_ATTEMPTS &&
    retailer.otpLastAttempt &&
    Date.now() - retailer.otpLastAttempt.getTime() < OTP_LOCKOUT_MS
  ) {
    const minutesLeft = Math.ceil(
      (OTP_LOCKOUT_MS - (Date.now() - retailer.otpLastAttempt.getTime())) / 60000
    );
    throw new AppError(
      `Too many failed attempts. Try again in ${minutesLeft} minutes.`,
      429
    );
  }

  const otp = generate6DigitOtp();
  const mailPromise = sendEmail({
    to: retailer.email,
    ...loginOtpEmail({ name: retailer.name, otp }),
  });
  const persistPromise = bcrypt.hash(otp, 6).then((otpHash) =>
    prisma.retailer.update({
      where: { id: retailer.id },
      data: {
        loginOtp: otpHash,
        loginOtpExpiry: new Date(Date.now() + OTP_TTL_MS),
        otpAttempts: 0,
        otpLastAttempt: new Date(),
      },
      select: { id: true },
    })
  );

  const [mailResult, persistResult] = await Promise.allSettled([
    mailPromise,
    persistPromise,
  ]);
  if (mailResult.status === "rejected") {
    console.error("[retailerAuth] OTP email failed:", mailResult.reason?.message);
    throw new AppError("Could not send verification code. Please try again.", 502);
  }
  if (persistResult.status === "rejected") throw persistResult.reason;

  return { email: retailer.email, message: "OTP sent to your email" };
}

export async function verifyOtpAndLogin({ email, otp }) {
  const retailer = await prisma.retailer.findUnique({ where: { email } });
  if (!retailer) throw new AppError("Invalid email or code", 401);
  if (retailer.status === "SUSPENDED")
    throw new AppError("Your account is suspended. Contact support.", 403);
  if (!retailer.loginOtp || !retailer.loginOtpExpiry)
    throw new AppError("No OTP pending. Please log in again.", 400);
  if (retailer.loginOtpExpiry < new Date())
    throw new AppError("OTP expired. Please log in again.", 400);
  if (retailer.otpAttempts >= OTP_MAX_ATTEMPTS)
    throw new AppError("Too many attempts. Please try again later.", 429);

  const otpOk = await bcrypt.compare(otp, retailer.loginOtp);
  if (!otpOk) {
    await prisma.retailer.update({
      where: { id: retailer.id },
      data: { otpAttempts: { increment: 1 }, otpLastAttempt: new Date() },
    });
    throw new AppError("Invalid code", 401);
  }

  const updated = await prisma.retailer.update({
    where: { id: retailer.id },
    data: {
      loginOtp: null,
      loginOtpExpiry: null,
      otpAttempts: 0,
      otpLastAttempt: null,
      lastLoginAt: new Date(),
    },
  });
  return updated;
}

export async function resendOtp({ email }) {
  const retailer = await prisma.retailer.findUnique({
    where: { email },
    select: { id: true, email: true, name: true, loginOtp: true },
  });
  if (!retailer) throw new AppError("Invalid email", 401);
  if (!retailer.loginOtp)
    throw new AppError("No OTP pending. Please log in again.", 400);

  const otp = generate6DigitOtp();
  const mailPromise = sendEmail({
    to: retailer.email,
    ...loginOtpEmail({ name: retailer.name, otp }),
  });
  const persistPromise = bcrypt.hash(otp, 6).then((otpHash) =>
    prisma.retailer.update({
      where: { id: retailer.id },
      data: {
        loginOtp: otpHash,
        loginOtpExpiry: new Date(Date.now() + OTP_TTL_MS),
      },
      select: { id: true },
    })
  );

  const [mailResult, persistResult] = await Promise.allSettled([
    mailPromise,
    persistPromise,
  ]);
  if (mailResult.status === "rejected") {
    console.error("[retailerAuth] OTP resend failed:", mailResult.reason?.message);
    throw new AppError("Could not resend verification code. Try again shortly.", 502);
  }
  if (persistResult.status === "rejected") throw persistResult.reason;

  return { message: "OTP resent" };
}

// =============================================================================
// Password reset
// =============================================================================

export async function forgotPassword({ email }) {
  const generic = {
    message: "If that account exists, a reset link has been sent.",
  };
  const retailer = await prisma.retailer.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, status: true },
  });
  if (!retailer || retailer.status === "SUSPENDED") return generic;

  const token = rawToken();
  try {
    const url = `${FRONTEND_URL}/reset-password?token=${token}`;
    await sendEmail({
      to: retailer.email,
      ...passwordResetEmail({ name: retailer.name, url }),
    });
  } catch (err) {
    console.error("[retailerAuth] reset email failed:", err?.message);
    return generic; // never reveal SMTP / account state
  }

  await prisma.retailer.update({
    where: { id: retailer.id },
    data: {
      resetToken: hashToken(token),
      resetTokenExpiry: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    },
  });
  return generic;
}

export async function resetPassword({ token, newPassword }) {
  const retailer = await prisma.retailer.findFirst({
    where: { resetToken: hashToken(token), resetTokenExpiry: { gt: new Date() } },
    select: { id: true },
  });
  if (!retailer) throw new AppError("Invalid or expired reset token", 400);

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.retailer.update({
    where: { id: retailer.id },
    data: {
      password: passwordHash,
      resetToken: null,
      resetTokenExpiry: null,
      otpAttempts: 0,
      otpLastAttempt: null,
    },
  });
  return { message: "Password reset successful. Please log in." };
}

// =============================================================================
// Profile
// =============================================================================

export async function getMe(retailerId) {
  const retailer = await prisma.retailer.findUnique({
    where: { id: retailerId },
  });
  if (!retailer) throw new AppError("Account not found", 404);
  return shapeRetailer(retailer);
}

export { shapeRetailer };
