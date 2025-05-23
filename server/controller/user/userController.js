/* eslint-disable no-undef */

import { v4 as uuidv4 } from "uuid";
import transporter from "../../utils/nodeMailer.js";
import bcrypt from "bcryptjs";
import { userLogout } from "../../services/user/userService.js";
import prisma from "../../config/prismaClient.js";

export async function sendForgotPassword(request, response) {
  const { identifier } = request.body;
  if (!identifier) {
    return response.status(400).json({
      message: "Identifier is required",
    });
  }
  try {
    const user = await prisma.customer.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }],
      },
    });

    if (!user || !user.email) {
      return response.status(404).json({
        message: "User not found or email not available",
      });
    }

    // Generate a unique token for password reset
    const token = uuidv4();
    const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        resetToken: token,
        resetTokenExpiry: tokenExpiry,
      },
    });

    const resetLink = `http://localhost:8000/auth/reset/password/?token=${token}`;

    await transporter.sendMail({
      to: user.email,
      subject: "Reset Your Password",
      html: `
      <div>
      <h2>${process.env.GREET_MESSAGE}</h2>
      </div>
        <div style="font-family: Arial, sans-serif; background-color: #ffffff; color: #000000; padding: 30px; max-width: 600px; margin: auto; border: 1px solid #ddd;">
          <h2 style="text-align: center; border-bottom: 1px solid #000; padding-bottom: 10px;">Reset Your Password</h2>
          <p>Hello,</p>
          <p>You recently requested to reset your password. Click the button below to proceed. This link is valid for <strong>1 hour</strong>.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" style="background-color: #000000; color: #ffffff; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px;">Reset Password</a>
          </div>
          <p>If you didn’t request this, you can safely ignore this email.</p>
          <p style="margin-top: 40px;">Best regards,<br />Your Team</p>
        </div>
      `,
    });

    return response.status(200).json({
      message: "Password reset email sent successfully",
      data: user,
      token,
    });
  } catch (error) {
    console.error(`Error in forget Password API: ${error}`);
    const prismaError = handlePrismaError(error);
    return response.json({
      statusCode: prismaError.statusCode,
      message: prismaError.message,
      success: false,
      code: prismaError.code,
    });
  }
}

export async function resetPassword(req, res) {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res
      .status(400)
      .json({ message: "Token and new password are required" });
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gte: new Date() }, // Token still valid
      },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return res
      .status(200)
      .json({ message: "Password has been reset successfully" });
  } catch (error) {
    console.error(`Error in resetPassword API: ${error}`);
    const prismaError = handlePrismaError(error);
    return response.json({
      statusCode: prismaError.statusCode,
      message: prismaError.message,
      success: false,
      code: prismaError.code,
    });
  }
}

export async function logoutUser(req, res) {
  try {
    const result = await userLogout(req); // Pass the full req object
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error(`Error in Logout: ${error}`);
    const prismaError = handlePrismaError(error);
    return response.json({
      statusCode: prismaError.statusCode,
      message: prismaError.message,
      success: false,
      code: prismaError.code,
    });
  }
}
