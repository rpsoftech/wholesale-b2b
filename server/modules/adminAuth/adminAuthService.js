import bcrypt from "bcryptjs";
import crypto from "crypto";
import prisma from "../../config/prismaClient.js";
import { sendEmail } from "../../helper/sendEmail.js";
import { AppError } from "../../utils/appError.js";
import { sendWhatsappMessage } from "../../utils/whatsappSender.js";
import {
  adminLoginOtpEmail,
  adminPasswordResetEmail,
} from "../../template/adminEmails.js";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 min
const OTP_MAX_ATTEMPTS = 5;
const OTP_LOCKOUT_MS = 15 * 60 * 1000; // 15 min
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 min

function generate6DigitOtp() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

async function sendOtpEmail(email, otp, adminName) {
  const { subject, html } = adminLoginOtpEmail({ name: adminName, otp });
  await sendEmail({ to: email, subject, html });
}

// Fire-and-forget WhatsApp OTP — never block or break admin login if it fails.
function sendOtpWhatsapp(phone, otp) {
  if (!phone) return;
  sendWhatsappMessage({
    to: phone,
    msg: `Your RP Gold admin login code is ${otp}. It is valid for 10 minutes. Please don't share it with anyone.`,
  }).catch((err) => {
    console.error("[adminAuth] OTP WhatsApp failed:", err?.message);
  });
}

async function sendResetEmail(email, token, adminName) {
  const url = `${process.env.FRONTEND_URL || "http://localhost:5173"}/admin/reset-password?token=${token}`;
  const { subject, html } = adminPasswordResetEmail({ name: adminName, url });
  await sendEmail({ to: email, subject, html });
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
      phone: true,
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

  // Persist the OTP before responding — this must succeed so the code is
  // verifiable and "Resend OTP" works. Cost factor 6 is plenty for a 10-min code.
  const otpHash = await bcrypt.hash(otp, 6);
  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      loginOtp: otpHash,
      loginOtpExpiry: new Date(Date.now() + OTP_TTL_MS),
      otpAttempts: 0,
      otpLastAttempt: new Date(),
    },
    select: { id: true },
  });

  // Send the email in the background — Gmail's SMTP handshake can take 10s+,
  // and the user shouldn't wait for it. On failure they can use "Resend OTP".
  sendOtpEmail(admin.email, otp, admin.name).catch((e) => {
    console.error("[adminAuth] OTP email failed:", {
      code: e?.code,
      command: e?.command,
      responseCode: e?.responseCode,
      message: e?.message,
    });
  });

  // Also deliver the same code over WhatsApp — non-blocking.
  sendOtpWhatsapp(admin.phone, otp);

  return { email: admin.email, message: "OTP sent to your email and WhatsApp" };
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
    select: { id: true, email: true, name: true, phone: true, loginOtp: true },
  });
  if (!admin) {
    throw new AppError("Invalid email", 401);
  }
  if (!admin.loginOtp) {
    throw new AppError("No OTP pending. Please log in again.", 400);
  }

  const otp = generate6DigitOtp();

  const otpHash = await bcrypt.hash(otp, 6);
  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      loginOtp: otpHash,
      loginOtpExpiry: new Date(Date.now() + OTP_TTL_MS),
    },
    select: { id: true },
  });

  // Background send — see initiateLogin for the rationale.
  sendOtpEmail(admin.email, otp, admin.name).catch((e) => {
    console.error("[adminAuth] OTP resend email failed:", {
      code: e?.code,
      command: e?.command,
      responseCode: e?.responseCode,
      message: e?.message,
    });
  });

  // Also resend the same code over WhatsApp — non-blocking.
  sendOtpWhatsapp(admin.phone, otp);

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

/** Admin edits their own name / phone. Email and role are managed elsewhere. */
export async function updateMyProfile(adminId, { name, phone }) {
  const data = {};
  if (name !== undefined) data.name = name;
  if (phone !== undefined) data.phone = phone || null;
  await prisma.admin.update({ where: { id: adminId }, data });
  return getMe(adminId);
}

/** Change password after checking the current one. */
export async function changeMyPassword(adminId, { currentPassword, newPassword }) {
  const admin = await prisma.admin.findUnique({ where: { id: adminId }, select: { password: true } });
  if (!admin) throw new AppError("Admin not found", 404);
  const ok = await bcrypt.compare(currentPassword, admin.password);
  if (!ok) throw new AppError("Current password is incorrect", 400);
  await prisma.admin.update({
    where: { id: adminId },
    data: { password: await bcrypt.hash(newPassword, 10), resetToken: null, resetTokenExpiry: null },
  });
  return { message: "Password changed" };
}
