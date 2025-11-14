import prisma from "../config/prismaClient.js";
import convertCurrency from "./currency.js";

// export async function calculateOrderPricing(
//   orderItems,
//   couponId = null,
//   currency,
//    giftCardIds = null,
//   customerId
// ) {
//   let totalAmountPrice = 0;
//   let gstAmountPrice = 0;
//   let discountAmountPrice = 0;


//   const itemDetails = await Promise.all(
//     orderItems.map(async (item) => {
//       const productVariant = await prisma.productVariant.findUnique({
//         where: { id: item.productVariantId },
//         include: {
//           GlobalDiscount: true,
//         },
//       });

//       if (!productVariant) {
//         throw new Error("Invalid product variant ID: " + item.productVariantId);
//       }

//       const quantity = parseInt(item.quantity) || 1;
//       const finalPrice = parseFloat(productVariant.finalPrice);

//       const gstRate = parseFloat(productVariant.gst) || 0; // GST in %
//       const discount =
//         parseFloat(productVariant?.GlobalDiscount?.discountValue) || 0;

//       const itemSubtotal = finalPrice * quantity;

//       // ✅ Calculate GST amount in currency
//       const itemGst = (itemSubtotal * gstRate) / 100;

//       const itemDiscount = discount * quantity;

//       totalAmountPrice += itemSubtotal;
//       gstAmountPrice += itemGst; // accumulate total GST
//       discountAmountPrice += itemDiscount;

//       return {
//         productVariantId: item.productVariantId,
//         quantity,
//         priceAtPurchase: finalPrice,
//         gst: itemGst, // GST amount for this item
//         discountValue: discount,
//         total: itemSubtotal,
//       };
//     })
//   );

//   // Optional: Apply coupon
//   if (couponId) {
//     const coupon = await prisma.coupon.findUnique({ where: { id: couponId } });

//     if (
//       coupon &&
//       coupon.isActive &&
//       (!coupon.validFrom || new Date() >= coupon.validFrom) &&
//       (!coupon.validTo || new Date() <= coupon.validTo) &&
//       (!coupon.minCartValue || totalAmountPrice >= coupon.minCartValue)
//     ) {
//       if (coupon.discountType === "PERCENTAGE") {
//         discountAmountPrice += (totalAmountPrice * coupon.discountValue) / 100;
//       } else if (coupon.discountType === "FIXED") {
//         discountAmountPrice += coupon.discountValue;
//       }
//     }
//   }

//   // let giftAmountValue=0

//   // if (giftCardId) {
//   //   const giftCard = await prisma.giftCard.findUnique({ where: { id: giftCardId } });

//   //   if (
//   //     giftCard &&
//   //     !giftCard.isRedeemed &&
//   //     (!giftCard.expiresAt || giftCard.expiresAt > new Date()) &&
//   //     giftCard.assignedToId === customerId
//   //   ) {
//   //     giftAmountValue += giftCard.value;
//   //   }
//   // }

//   const totalBeforeGiftCards = totalAmountPrice - discountAmountPrice;
  
//   // Apply gift cards
//   let totalGiftValue = 0;
//   if (giftCardIds && giftCardIds.length > 0) {
//     const giftCards = await prisma.giftCard.findMany({
//       where: { 
//         id: { in: giftCardIds },
//         isRedeemed: false,
//         OR: [
//           { expiresAt: null },
//           { expiresAt: { gt: new Date() } }
//         ],
//         assignedToId: customerId
//       },
//     });

//     if (giftCards.length !== giftCardIds.length) {
//       throw new Error("One or more gift cards are invalid or already used");
//     }

//     totalGiftValue = giftCards.reduce((total, gift) => total + gift.value, 0);
    
//     if (totalGiftValue > totalBeforeGiftCards) {
//       throw new Error("Total gift card value cannot exceed order amount");
//     }

//     // Add gift card value to discount
//     discountAmountPrice += totalGiftValue;
//   }


//   // Step 1: Final total after all discounts (GST included)
//   // const discountedTotal = totalAmountPrice - discountAmountPrice;

//   // // Step 2: Calculate GST rate (based on original amounts)
//   // const gstRate = gstAmountPrice / (totalAmountPrice - gstAmountPrice); // this becomes a % in decimal

//   // // Step 3: Remove GST from discounted total to get base price
//   // const totalBasePrice = discountedTotal / (1 + gstRate);

//   // // Step 4: GST after discount
//   // gstAmountPrice = discountedTotal - totalBasePrice;


//   // ✅ Step 1: Total after discount (still includes GST)
//   // const discountedTotal = totalAmountPrice - discountAmountPrice;

//   // // ✅ Step 2: GST rate from original calculation (in %)
//   // const gstRatePercent = (gstAmountPrice / (totalAmountPrice - gstAmountPrice)) * 100;

//   // // ✅ Step 3: Subtotal (without GST) after discount
//   // const totalBasePrice = +(discountedTotal / (1 + gstRatePercent / 100)).toFixed(2);

//   // // ✅ Step 4: GST amount after discount
//   // gstAmountPrice = +(totalBasePrice * (gstRatePercent / 100)).toFixed(2);



//   // Total after discount (includes GST)
//   let discountedTotal = totalAmountPrice - discountAmountPrice;

//   // Overall GST rate as percentage
//   const gstRatePercent = (gstAmountPrice / totalAmountPrice) * 100;

//   // Subtotal (without GST) after discount
//   const totalBasePrice = +(discountedTotal / (1 + gstRatePercent / 100)).toFixed(2);

//   // GST after discount
//   gstAmountPrice = +(discountedTotal - totalBasePrice).toFixed(2);

//   discountAmountPrice+=totalGiftValue
//   discountedTotal=totalAmountPrice-discountAmountPrice


//   // Step 5: Convert
//   const convertedAmt = await convertCurrency(discountedTotal, "INR", currency);
// console.log("convertedAmt",convertedAmt);


//   // const baseAmountPriceBeforeDiscount = totalAmountPrice - gstAmountPrice;
//   // const finalAmountPrice = totalAmountPrice - discountAmountPrice;

//   // // Step 1: price after all discounts
//   // const discountedTotal = totalAmountPrice - discountAmountPrice;

//   // // Step 2: remove GST from that price to get base price
//   // const totalBasePrice = discountedTotal / (1 + (gstAmountPrice / (totalAmountPrice - gstAmountPrice)));

//   // // Step 3: GST after discount
//   // gstAmountPrice = discountedTotal - totalBasePrice;
//   // const convertedAmt = await convertCurrency(finalAmountPrice, "INR", currency);



//   return {
//     itemDetails,
//     totalAmountPrice: convertedAmt,
//     gstAmountPrice, // total GST in currency
//     discountAmountPrice,
//     totalBasePrice,
//     // finalAmountPrice,
//     totalGiftValue,
//   };
// }

export async function calculateOrderPricing(
  orderItems,
  couponId = null,
  currency,
  giftCardIds = null,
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

      const gstRate = parseFloat(productVariant.gst) || 0;
      const discount = parseFloat(productVariant?.GlobalDiscount?.discountValue) || 0;

      const itemSubtotal = finalPrice * quantity;
      const itemGst = (itemSubtotal * gstRate) / 100;
      const itemDiscount = discount * quantity;

      totalAmountPrice += itemSubtotal;
      gstAmountPrice += itemGst;
      discountAmountPrice += itemDiscount;

      return {
        productVariantId: item.productVariantId,
        quantity,
        priceAtPurchase: finalPrice,
        gst: itemGst,
        discountValue: discount,
        total: itemSubtotal,
      };
    })
  );

  // Apply coupon discount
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

  // Calculate total before gift cards (includes GST)
  const totalBeforeGiftCards = totalAmountPrice - discountAmountPrice;
  
  // Apply gift cards
  let totalGiftValue = 0;
  if (giftCardIds && giftCardIds.length > 0) {
    const giftCards = await prisma.giftCard.findMany({
      where: { 
        id: { in: giftCardIds },
        isRedeemed: false,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ],
        assignedToId: customerId
      },
    });

    if (giftCards.length !== giftCardIds.length) {
      throw new Error("One or more gift cards are invalid or already used");
    }

    totalGiftValue = giftCards.reduce((total, gift) => total + gift.value, 0);
    
    if (totalGiftValue > totalBeforeGiftCards) {
      throw new Error("Total gift card value cannot exceed order amount");
    }

    // Add gift card value to discount
    discountAmountPrice += totalGiftValue;
  }

  // Calculate final amounts after all discounts
  const finalTotalAfterDiscounts = totalAmountPrice - discountAmountPrice;
  
  // Calculate the proportion of GST in the original amount
  const originalBaseAmount = totalAmountPrice - gstAmountPrice;
  const gstProportion = gstAmountPrice / totalAmountPrice;
  
  // Apply the same proportion to the discounted amount
  const finalGstAmount = finalTotalAfterDiscounts * gstProportion;
  const finalBasePrice = finalTotalAfterDiscounts - finalGstAmount;

  // Convert to target currency
  const convertedAmt = await convertCurrency(finalTotalAfterDiscounts, "INR", currency);

  return {
    itemDetails,
    totalAmountPrice: convertedAmt,
    gstAmountPrice: finalGstAmount,
    discountAmountPrice,
    totalBasePrice: finalBasePrice,
    totalGiftValue,
  };
}
