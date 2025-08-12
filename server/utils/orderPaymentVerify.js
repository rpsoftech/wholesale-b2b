import prisma from "../config/prismaClient.js";
import convertCurrency from "./currency.js";

export async function calculateOrderPricing(
  orderItems,
  couponId = null,
  currency,
  giftCardId = null,
  customerId
) {
  let totalAmountPrice = 0;
  let gstAmountPrice = 0;
  let discountAmountPrice = 0;


  const itemDetails = await Promise.all(
    orderItems.map(async (item) => {
      const productVariant = await prisma.productVariant.findUnique({
        where: { id: item.productVariantId },
        include: {
          GlobalDiscount: true,
        },
      });

      if (!productVariant) {
        throw new Error("Invalid product variant ID: " + item.productVariantId);
      }

      const quantity = parseInt(item.quantity) || 1;
      const finalPrice = parseFloat(productVariant.finalPrice);

      const gstRate = parseFloat(productVariant.gst) || 0; // GST in %
      const discount =
        parseFloat(productVariant?.GlobalDiscount?.discountValue) || 0;

      const itemSubtotal = finalPrice * quantity;

      // ✅ Calculate GST amount in currency
      const itemGst = (itemSubtotal * gstRate) / 100;

      const itemDiscount = discount * quantity;

      totalAmountPrice += itemSubtotal;
      gstAmountPrice += itemGst; // accumulate total GST
      discountAmountPrice += itemDiscount;

      return {
        productVariantId: item.productVariantId,
        quantity,
        priceAtPurchase: finalPrice,
        gst: itemGst, // GST amount for this item
        discountValue: discount,
        total: itemSubtotal,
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
      (!coupon.minCartValue || totalAmountPrice >= coupon.minCartValue)
    ) {
      if (coupon.discountType === "PERCENTAGE") {
        discountAmountPrice += (totalAmountPrice * coupon.discountValue) / 100;
      } else if (coupon.discountType === "FIXED") {
        discountAmountPrice += coupon.discountValue;
      }
    }
  }

  if (giftCardId) {
    const giftCard = await prisma.giftCard.findUnique({ where: { id: giftCardId } });

    if (
      giftCard &&
      !giftCard.isRedeemed &&
      (!giftCard.expiresAt || giftCard.expiresAt > new Date()) &&
      giftCard.assignedToId === customerId
    ) {
      discountAmountPrice += giftCard.value;
    }
  }

  const baseAmountPriceBeforeDiscount = totalAmountPrice - gstAmountPrice;
  const finalAmountPrice = totalAmountPrice - discountAmountPrice;

  // Step 1: price after all discounts
  const discountedTotal = totalAmountPrice - discountAmountPrice;

  // Step 2: remove GST from that price to get base price
  const totalBasePrice = discountedTotal / (1 + (gstAmountPrice / (totalAmountPrice - gstAmountPrice)));

  // Step 3: GST after discount
  gstAmountPrice = discountedTotal - totalBasePrice;
  const convertedAmt = await convertCurrency(finalAmountPrice, "INR", currency);

  return {
    itemDetails,
    totalAmountPrice: convertedAmt,
    gstAmountPrice, // total GST in currency
    discountAmountPrice,
    totalBasePrice
    // finalAmountPrice,
  };
}
