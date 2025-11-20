import calculateCharge from "../utils/calculatingMakingPrice.js";

export const calculateFinalProductCost = (
  variant,
  metalVariant,
  gemstoneVariant,
  chargeRange,
  gemstoneDiscount = null,
  globalDiscount = null
) => {
  // console.log("variant=>", variant);
  // --- Step 1: Individual Cost Calculations ---
  const metalWeight = parseFloat(variant.metalWeightInGram) || 0;
  const gemstoneCarat = parseFloat(
    variant.gemstoneWeightInCarat || variant?.diamondInWeightCarat || 0
  );
  const sideDiamondCarat = parseFloat(variant.sideDiamondWeight) || 0;

  const metalRate = metalVariant?.metalPriceInGram || 0;
  const gemstoneRate = gemstoneVariant?.gemstonePrice || 0;
  const sideDiamondRate = parseInt(variant.sideDiamondPriceCarat) || 0;

  const metalCost = metalWeight * metalRate;
  let gemstoneCost = gemstoneCarat * gemstoneRate;

    const originalGemstoneCost = gemstoneCost;
  let gemstoneDiscountAmount = 0;

  if (gemstoneDiscount) {
    if (gemstoneDiscount.discountType === "PERCENTAGE") {
      gemstoneDiscountAmount =
        (gemstoneCost * gemstoneDiscount.discountValue) / 100;
      gemstoneCost = gemstoneCost - gemstoneDiscountAmount;
    } else if (gemstoneDiscount.discountType === "FIXED") {
      gemstoneDiscountAmount = gemstoneDiscount.discountValue;
      gemstoneCost = gemstoneCost - gemstoneDiscountAmount;
    }
    if (gemstoneCost < 0) {
      gemstoneDiscountAmount = gemstoneCost; // Adjust discount amount if gemstone cost goes negative
      gemstoneCost = 0;
    }
  }

  const sideDiamondCost = sideDiamondCarat * sideDiamondRate;

  const base = metalCost + gemstoneCost + sideDiamondCost;

  // --- Step 2: Gross Weight Calculation ---
  const gemstoneWeight = gemstoneCarat * 0.2; // carat to gram
  const sideDiamondWeight = sideDiamondCarat * 0.2; // carat to gram

  const grossWeight = metalWeight + gemstoneWeight + sideDiamondWeight;

  // --- Step 3: Making Charge ---
  const makingCharge = calculateCharge(base, {
    type: chargeRange?.chargeType,
    chargeValue: chargeRange?.chargeValue,
    discountType: chargeRange?.discountType,
    discountValue: chargeRange?.discountValue,
    metalWeight: metalWeight,
  });

  // --- Step 4: Final Before GST ---
  let final = base + makingCharge;

  // --- Step 5: Apply Global Discount (NEW STEP) ---
  let globalDiscountAmount = 0;
  let discountedPrice = final;

  if (globalDiscount) {
    if (globalDiscount.discountType === "PERCENTAGE") {
      globalDiscountAmount = (final * globalDiscount.discountValue) / 100;
      discountedPrice = final - globalDiscountAmount;
    } else if (globalDiscount.discountType === "FIXED") {
      globalDiscountAmount = globalDiscount.discountValue;
      discountedPrice = final - globalDiscountAmount;
    }

    // Ensure price doesn't go negative
    if (discountedPrice < 0) {
      globalDiscountAmount = final; // Adjust discount amount if price goes negative
      discountedPrice = 0;
    }
  }

  // --- Step 6: GST Calculation ---
  const gstPercentage = parseInt(variant.gst) || 0;
  const gstAmount = (discountedPrice * gstPercentage) / 100;
  const finalWithGst = discountedPrice + gstAmount;

  // --- Return Full Breakdown ---
  return {
    metalCost,
    gemstoneCost:originalGemstoneCost,
    sideDiamondCost,
    base,
    makingCharge,
    gstAmount: Math.round(gstAmount),
    final: Math.round(final),
    finalWithGst: Math.round(finalWithGst),
    metalWeight,
    gemstoneWeight,
    sideDiamondWeight,
    grossWeight: parseFloat(grossWeight.toFixed(2)),
    gemstoneDiscountAmount: Math.round(gemstoneDiscountAmount),
    totalDiscountAmount: Math.round(gemstoneDiscountAmount),
    globalDiscountAmount: Math.round(globalDiscountAmount + globalDiscountAmount),
    discountedPrice: Math.round(discountedPrice), // Price after global discount (before GST)
  };
};
