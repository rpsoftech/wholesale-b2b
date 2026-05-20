import prisma from "../config/prismaClient.js";

/**
 * Gate retailer-only routes.
 * Expects req.session.user = { id, role: 'RETAILER', retailerId, email }
 *
 * Loads a fresh retailer row (so a suspended/deleted account loses access
 * immediately, without waiting for the session to expire) and attaches it
 * as req.retailer.
 */
export async function requireRetailer(req, res, next) {
  try {
    const sessionUser = req.session?.user;
    if (
      !sessionUser ||
      sessionUser.role !== "RETAILER" ||
      !sessionUser.retailerId
    ) {
      return res
        .status(401)
        .json({ success: false, message: "Not authenticated" });
    }

    const retailer = await prisma.retailer.findUnique({
      where: { id: sessionUser.retailerId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        businessName: true,
        status: true,
        isVerifiedEmail: true,
        kycSubmittedAt: true,
      },
    });

    if (!retailer) {
      return res
        .status(401)
        .json({ success: false, message: "Account not found" });
    }
    if (retailer.status === "SUSPENDED") {
      return res
        .status(403)
        .json({ success: false, message: "Account suspended. Contact support." });
    }

    req.retailer = retailer;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Stricter gate — only APPROVED retailers (for catalogue/enquiry routes later).
 * Use after requireRetailer.
 */
export function requireApprovedRetailer(req, res, next) {
  if (req.retailer?.status !== "APPROVED") {
    return res.status(403).json({
      success: false,
      message: "Your account is pending KYC approval.",
    });
  }
  next();
}
