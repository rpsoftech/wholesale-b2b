import bcrypt from "bcryptjs";
import crypto from "crypto";
import prisma from "../../config/prismaClient.js";
import { sendEmail } from "../../helper/sendEmail.js";
import { AppError } from "../../utils/appError.js";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 min
const OTP_MAX_ATTEMPTS = 5;
const OTP_LOCKOUT_MS = 15 * 60 * 1000; // 15 min
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 min

function generate6DigitOtp() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

async function sendOtpEmail(email, otp, adminName) {
  await sendEmail({
    to: email,
    subject: "Your admin login code",
    html: `
      <p>Hi ${adminName || ""},</p>
      <p>Your login verification code is:</p>
      <h2 style="letter-spacing:4px">${otp}</h2>
      <p>This code expires in 10 minutes.</p>
      <p>If you did not request this, please ignore this email.</p>
    `,
  });
}

async function sendResetEmail(email, token, adminName) {
  const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/admin/reset-password?token=${token}`;
  await sendEmail({
    to: email,
    subject: "Reset your admin password",
    html: `
      <p>Hi ${adminName || ""},</p>
      <p>Click the link below to reset your password (valid for 30 minutes):</p>
      <p><a href="${resetUrl}">${resetUrl}</a></p>
      <p>If you did not request this, please ignore.</p>
    `,
  });
}

/**
 * Step 1 of login. Verify password, issue OTP, email it. Does NOT create session.
 */
export async function initiateLogin({ email, password }) {
  const admin = await prisma.admin.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      password: true,
      isActive: true,
      otpAttempts: true,
      otpLastAttempt: true,
    },
  });
  if (!admin) {
    throw new AppError("Invalid email or password", 401);
  }
  if (!admin.isActive) {
    throw new AppError("Account is inactive", 403);
  }

  const passwordOk = await bcrypt.compare(password, admin.password);
  if (!passwordOk) {
    throw new AppError("Invalid email or password", 401);
  }

  // Lockout check
  if (
    admin.otpAttempts >= OTP_MAX_ATTEMPTS &&
    admin.otpLastAttempt &&
    Date.now() - admin.otpLastAttempt.getTime() < OTP_LOCKOUT_MS
  ) {
    const minutesLeft = Math.ceil(
      (OTP_LOCKOUT_MS - (Date.now() - admin.otpLastAttempt.getTime())) / 60000
    );
    throw new AppError(
      `Too many failed attempts. Try again in ${minutesLeft} minutes.`,
      429
    );
  }

  const otp = generate6DigitOtp();

  // Run mail send + hash + DB write in parallel — SMTP dominates wall time,
  // so overlapping the bcrypt hash and Prisma update under it is essentially free.
  // OTP cost factor 6 is plenty for a 10-minute one-time code.
  const mailPromise = sendOtpEmail(admin.email, otp, admin.name);
  const persistPromise = bcrypt.hash(otp, 6).then((otpHash) =>
    prisma.admin.update({
      where: { id: admin.id },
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
    const e = mailResult.reason;
    console.error("[adminAuth] OTP email failed:", {
      code: e?.code,
      command: e?.command,
      responseCode: e?.responseCode,
      message: e?.message,
    });
    throw new AppError(
      "Could not send verification email. Please try again or contact support.",
      502
    );
  }
  if (persistResult.status === "rejected") {
    console.error("[adminAuth] OTP persist failed:", persistResult.reason);
    throw persistResult.reason;
  }

  return { email: admin.email, message: "OTP sent to your email" };
}

/**
 * Step 2 of login. Verify OTP, create session payload.
 * Returns admin to caller (controller stores in session).
 */
export async function verifyOtpAndLogin({ email, otp }) {
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) {
    throw new AppError("Invalid email or code", 401);
  }
  if (!admin.isActive) {
    throw new AppError("Account is inactive", 403);
  }
  if (!admin.loginOtp || !admin.loginOtpExpiry) {
    throw new AppError("No OTP pending. Please log in again.", 400);
  }
  if (admin.loginOtpExpiry < new Date()) {
    throw new AppError("OTP expired. Please log in again.", 400);
  }
  if (admin.otpAttempts >= OTP_MAX_ATTEMPTS) {
    throw new AppError("Too many attempts. Please try again later.", 429);
  }

  const otpOk = await bcrypt.compare(otp, admin.loginOtp);
  if (!otpOk) {
    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        otpAttempts: { increment: 1 },
        otpLastAttempt: new Date(),
      },
    });
    throw new AppError("Invalid code", 401);
  }

  // Success — clear OTP, update lastLoginAt
  const updated = await prisma.admin.update({
    where: { id: admin.id },
    data: {
      loginOtp: null,
      loginOtpExpiry: null,
      otpAttempts: 0,
      otpLastAttempt: null,
      lastLoginAt: new Date(),
    },
    include: {
      role: { include: { permissions: { include: { permission: true } } } },
      extraPermissions: true,
    },
  });

  return updated;
}

/**
 * Resend OTP (only if one is already pending and not expired).
 */
export async function resendOtp({ email }) {
  const admin = await prisma.admin.findUnique({
    where: { email },
    select: { id: true, email: true, name: true, loginOtp: true },
  });
  if (!admin) {
    throw new AppError("Invalid email", 401);
  }
  if (!admin.loginOtp) {
    throw new AppError("No OTP pending. Please log in again.", 400);
  }

  const otp = generate6DigitOtp();

  const mailPromise = sendOtpEmail(admin.email, otp, admin.name);
  const persistPromise = bcrypt.hash(otp, 6).then((otpHash) =>
    prisma.admin.update({
      where: { id: admin.id },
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
    const e = mailResult.reason;
    console.error("[adminAuth] OTP resend email failed:", {
      code: e?.code,
      command: e?.command,
      responseCode: e?.responseCode,
      message: e?.message,
    });
    throw new AppError(
      "Could not resend verification email. Please try again shortly.",
      502
    );
  }
  if (persistResult.status === "rejected") {
    console.error("[adminAuth] OTP resend persist failed:", persistResult.reason);
    throw persistResult.reason;
  }

  return { message: "OTP resent" };
}

export async function forgotPassword({ email }) {
  const admin = await prisma.admin.findUnique({ where: { email } });
  // Don't leak whether email exists — return generic success either way
  if (!admin || !admin.isActive) {
    return { message: "If that account exists, a reset link has been sent." };
  }

  const token = crypto.randomBytes(32).toString("hex");

  try {
    await sendResetEmail(admin.email, token, admin.name);
  } catch (mailErr) {
    console.error("[adminAuth] Reset email failed:", mailErr.message);
    // Still return generic success — don't reveal whether email exists or whether SMTP is broken
    return { message: "If that account exists, a reset link has been sent." };
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      resetToken: tokenHash,
      resetTokenExpiry: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    },
  });

  return { message: "If that account exists, a reset link has been sent." };
}

export async function resetPassword({ token, newPassword }) {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const admin = await prisma.admin.findFirst({
    where: {
      resetToken: tokenHash,
      resetTokenExpiry: { gt: new Date() },
    },
  });
  if (!admin) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      password: passwordHash,
      resetToken: null,
      resetTokenExpiry: null,
    },
  });

  return { message: "Password reset successful. Please log in." };
}

export async function getMe(adminId) {
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    include: {
      role: { include: { permissions: { include: { permission: true } } } },
      extraPermissions: true,
    },
  });
  if (!admin) throw new AppError("Admin not found", 404);
  return shapeAdmin(admin);
}

export function shapeAdmin(admin) {
  const rolePerms = (admin.role?.permissions || []).map(
    (rp) => rp.permission?.name
  );
  const extraPerms = (admin.extraPermissions || []).map((p) => p.name);
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    phone: admin.phone,
    isActive: admin.isActive,
    role: admin.role ? { id: admin.role.id, name: admin.role.name } : null,
    permissions: Array.from(new Set([...rolePerms, ...extraPerms])),
    lastLoginAt: admin.lastLoginAt,
  };
}
