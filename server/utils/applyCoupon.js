import prisma from "../config/prismaClient.js";
import cartService from "../services/cart/cartService.js";

async function applyCouponUtil({ userId, code, cartId }) {
  console.log("cartId=", cartId);
  if (!userId || !code || !cartId) {
    throw new Error("userId, code, and cartId are required");
  }

  const findCart = await prisma.cart.findUnique({
    where: { id: cartId },
  });
  console.log("findCart=", findCart);

  if (!findCart) {
    throw new Error("Cart not found");
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code },
  });

  if (!coupon || !coupon.isActive) {
    throw new Error("Invalid or inactive coupon");
  }

  const now = new Date();
  if (
    (coupon.validFrom && now < coupon.validFrom) ||
    (coupon.validTo && now > coupon.validTo)
  ) {
    throw new Error("Coupon is not valid at this time");
  }

  // if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
  //   throw new Error("Coupon usage limit reached");
  // }

  const alreadyUsed = await prisma.couponUsage.findUnique({
    where: {
      couponId_userId: {
        couponId: coupon.id,
        userId,
      },
    },
  });

  // if (alreadyUsed) {
  //   throw new Error("You have already used this coupon");
  // }

  console.log("finalCart is",findCart);
  

  const total = Number.parseFloat(findCart.finalAmount);
  if (coupon.minCartValue && total < coupon.minCartValue) {
    throw new Error(
      `Minimum cart value for this coupon is ₹${coupon.minCartValue}`
    );
  }

  let discountAmount = 0;

  if (coupon.discountType === "PERCENTAGE") {
    discountAmount = (total * coupon.discountValue) / 100;
  } else if (coupon.discountType === "FIXED") {
    discountAmount = coupon.discountValue;
  } else {
    throw new Error("Invalid discount type. Allowed: FIXED, PERCENTAGE");
  }

  await prisma.cart.update({
    where: {
      id: cartId,
    },
    data: {
      appliedCoupon: {
        connect: {
          id: coupon.id,
        },
      },
    },
  });

  await cartService.updateCartTotals(cartId, coupon.id);

  return {
    success: true,
    message: "Coupon applied successfully",
    discountAmount,
    finalAmount: total - discountAmount,
    couponId: coupon.id,
  };
}

export default applyCouponUtil;
