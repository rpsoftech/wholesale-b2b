import prisma from "../config/prismaClient.js";

export async function calculateOrderPricing(orderItems, couponId = null) {
  let totalAmount = 0;
  let gstAmount = 0;
  let discountAmount = 0;

  const itemDetails = await Promise.all(
    orderItems.map(async (item) => {
      const productVariant = await prisma.productVariant.findUnique({
        where: { id: item.productVariantId },
      });

      if (!productVariant) {
        throw new Error("Invalid product variant ID: " + item.productVariantId);
      }

      const quantity = parseInt(item.quantity) || 1;
      const price = parseFloat(productVariant.finalPrice);
      const gst = parseFloat(item.gst) || 0;
      const discount = parseFloat(item.discountValue) || 0;

      const itemSubtotal = price * quantity;
      const itemGst = gst * quantity;
      const itemDiscount = discount * quantity;

      totalAmount += itemSubtotal;
      gstAmount += itemGst;
      discountAmount += itemDiscount;

      return {
        productVariantId: item.productVariantId,
        quantity,
        priceAtPurchase: price,
        gst,
        discountValue: discount,
        total: itemSubtotal + itemGst - itemDiscount,
      };
    })
  );

  // Optional: Apply coupon
  if (couponId) {
    const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });

    if (
      coupon &&
      coupon.isActive &&
      (!coupon.validFrom || new Date() >= coupon.validFrom) &&
      (!coupon.validTo || new Date() <= coupon.validTo) &&
      (!coupon.minCartValue || totalAmount >= coupon.minCartValue)
    ) {
      if (coupon.discountType === "PERCENTAGE") {
        discountAmount += (totalAmount * coupon.discountValue) / 100;
      } else if (coupon.discountType === "FLAT") {
        discountAmount += coupon.discountValue;
      }
    }
  }

  const finalAmount = totalAmount + gstAmount - discountAmount;

  return {
    itemDetails,
    totalAmount,
    gstAmount,
    discountAmount,
    finalAmount,
  };
}
