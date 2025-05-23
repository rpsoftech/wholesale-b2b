import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";
import calculateCharge from "../../utils/calculatingMakingPrice.js";

const productVariantService = {
  async getProductVariant() {
    const result = await prisma.productVariant.findMany({
      include: {
        occasion: true,
        gemstoneVariant: true,
        metalVariant: true,
        globalMakingCharges: true,
        coupon: true,
      },
    });

    if (!result) {
      throw {
        message: "ProductVariant not found",
      };
    }

    // Recalculate sellingPrice and finalPrice dynamically
    const updatedResult = await Promise.all(
      result.map(async (productVariant) => {
        const {
          metalVariant,
          gemstoneVariant,
          metalWeightInGram,
          gemstoneWeightInCarat,
          coupon,
        } = productVariant;

        const metalCost =
          (metalWeightInGram || 0) * (metalVariant?.metalPriceInGram || 0);
        const gemstoneCost =
          (gemstoneWeightInCarat || 0) * (gemstoneVariant?.gemstonePrice || 0);

        const baseAmount = metalCost + gemstoneCost;

        const globalMakingCharge = await prisma.globalMakingCharge.findUnique({
          where: { id: productVariant.globalMakingChargesId },
        });

        // Dynamically calculate makingCharge
        const makingCharge = calculateCharge(
          baseAmount,
          globalMakingCharge,
          metalWeightInGram,
          gemstoneWeightInCarat
        );

        const sellingPrice = baseAmount + makingCharge;

        //apply coupon logic final price

        let finalPrice = sellingPrice;
        const isCouponValid =
          coupon?.isActive &&
          (!coupon.validTo || new Date(coupon.validTo) > new Date());

        if (coupon && isCouponValid) {
          if (coupon.discountType === "PERCENTAGE") {
            finalPrice =
              sellingPrice - (sellingPrice * coupon.discountValue) / 100;
          } else if (coupon.discountType === "FIXED") {
            finalPrice = sellingPrice - coupon.discountValue;
          }
        }

        finalPrice = Math.round(finalPrice);

        return {
          ...productVariant,
          sellingPrice,
          finalPrice,
        };
      })
    );

    return updatedResult;
  },

  async getProductVariantById(id) {
    if (!id) {
      throw { message: "ProductVariant id not exist" };
    }

    const productVariant = await prisma.productVariant.findFirst({
      where: { id },
      include: {
        occasion: true,
        gemstoneVariant: true,
        metalVariant: true,
        coupon: true,
      },
    });

    if (!productVariant) {
      throw {
        message: "ProductVariant not found",
      };
    }

    // Recalculate sellingPrice and finalPrice dynamically
    const {
      metalVariant,
      gemstoneVariant,
      metalWeightInGram,
      gemstoneWeightInCarat,
      coupon,
    } = productVariant;

    const metalCost =
      (metalWeightInGram || 0) * (metalVariant?.metalPriceInGram || 0);
    const gemstoneCost =
      (gemstoneWeightInCarat || 0) * (gemstoneVariant?.gemstonePrice || 0);

    const baseAmount = metalCost + gemstoneCost;

    const globalMakingCharge = await prisma.globalMakingCharge.findUnique({
      where: { id: productVariant.globalMakingChargesId },
    });

    // Dynamically calculate makingCharge
    const makingCharge = calculateCharge(
      baseAmount,
      globalMakingCharge,
      metalWeightInGram,
      gemstoneWeightInCarat
    );

    const sellingPrice = baseAmount + makingCharge;

    // Check for valid coupon
    let finalPrice = sellingPrice;
    const isCouponValid =
      coupon?.isActive &&
      (!coupon.validTo || new Date(coupon.validTo) > new Date());

    if (coupon && isCouponValid) {
      if (coupon.discountType === "PERCENTAGE") {
        finalPrice = sellingPrice - (sellingPrice * coupon.discountValue) / 100;
      } else if (coupon.discountType === "FIXED") {
        finalPrice = sellingPrice - coupon.discountValue;
      }
    }

    finalPrice = Math.round(finalPrice);

    return {
      ...productVariant,
      sellingPrice,
      finalPrice,
    };
  },

  async createProductVariant({
    metalVariantId,
    gemstoneVariantId,
    globalMakingChargesId,
    metalWeightInGram,
    gemstoneWeightInCarat,
    productSizeId,
    productId,
    occasionId,
    stock,
  }) {
    if (
      !globalMakingChargesId ||
      !productId ||
      !occasionId ||
      !metalWeightInGram ||
      !gemstoneWeightInCarat ||
      stock === undefined
    ) {
      throw { message: "Please provide all the required fields" };
    }

    const [
      globalMakingCharge,
      product,
      occasion,
      gemstoneVariant,
      metalVariant,
    ] = await Promise.all([
      prisma.globalMakingCharge.findUnique({
        where: { id: globalMakingChargesId },
      }),
      prisma.product.findUnique({ where: { id: productId } }),
      prisma.occasion.findUnique({ where: { id: occasionId } }),
      prisma.gemstoneVariant.findUnique({ where: { id: gemstoneVariantId } }),
      prisma.metalVariant.findUnique({ where: { id: metalVariantId } }),
    ]);

    if (!globalMakingCharge)
      throw { message: "Global Making Charge does not exist" };
    if (!product) throw { message: "Product does not exist" };
    if (!occasion) throw { message: "Occasion does not exist" };
    if (!gemstoneVariant) throw { message: "Gemstone Variant does not exist" };
    if (!metalVariant) throw { message: "Metal Variant does not exist" };

    console.log(
      globalMakingCharge,
      product,
      occasion,
      gemstoneVariant,
      metalVariant
    );

    const slug = generateSlug(
      `${product.name} ${gemstoneVariant.name} ${metalVariant.name}-${occasion.name}`
    );

    const existing = await prisma.productVariant.findUnique({
      where: {
        productVariantSlug: slug,
      },
    });

    if (existing) {
      throw { message: "Product variant already exists" };
    }
    console.log("existing", existing);

    const metalCost =
      (metalWeightInGram || 0) * (metalVariant.metalPriceInGram || 0);
    const gemstoneCost =
      (gemstoneWeightInCarat || 0) * (gemstoneVariant.gemstonePrice || 0);

    const baseAmount = metalCost + gemstoneCost;

    console.log("metalCost", metalCost);
    console.log("gemstoneCost", gemstoneCost);
    console.log("baseAmount", baseAmount);

    const makingCharge = calculateCharge(
      baseAmount, // Product ka basePrice use karo
      globalMakingCharge,
      metalWeightInGram,
      gemstoneWeightInCarat
    );

    console.log("makingCharge", makingCharge);

    const finalSellingPrice = baseAmount + makingCharge;

    console.log("finalSellingPrice", finalSellingPrice);

    const productVariant = await prisma.productVariant.create({
      data: {
        productVariantSlug: slug,
        metalVariantId,
        gemstoneVariantId,
        globalMakingChargesId,
        metalWeightInGram,
        gemstoneWeightInCarat,
        productSizeId,
        productId,
        occasionId,
        sellingPrice: finalSellingPrice,
        finalPrice: finalSellingPrice,
        stock,
      },
    });
    console.log("productVariant", productVariant);
    console.log("productVariant", productVariant.id);

    return {
      success: true,
      status: 201,
      message: "Product variant created successfully",
      data: {
        ...productVariant,
        originalSellingPrice: product.basePrice,
        makingCharge,
      },
    };
  },

  async updateProductVariant({
    id,
    metalVariantId,
    gemstoneVariantId,
    globalMakingChargesId,
    metalWeightInGram,
    gemstoneWeightInCarat,
    productSizeId,
    productId,
    occasionId,
    couponId,
    stock,
  }) {
    if (
      !id ||
      !globalMakingChargesId ||
      !productId ||
      !occasionId ||
      !metalWeightInGram ||
      !gemstoneWeightInCarat ||
      stock === undefined
    ) {
      throw { message: "Please provide all the required fields" };
    }

    const [
      globalMakingCharge,
      product,
      occasion,
      gemstoneVariant,
      metalVariant,
      coupon,
    ] = await Promise.all([
      prisma.globalMakingCharge.findUnique({
        where: { id: globalMakingChargesId },
      }),
      prisma.product.findUnique({ where: { id: productId } }),
      prisma.occasion.findUnique({ where: { id: occasionId } }),
      prisma.gemstoneVariant.findUnique({ where: { id: gemstoneVariantId } }),
      prisma.metalVariant.findUnique({ where: { id: metalVariantId } }),
      couponId ? prisma.coupon.findUnique({ where: { id: couponId } }) : null,
    ]);

    if (!globalMakingCharge)
      throw { message: "Global Making Charge does not exist" };
    if (!product) throw { message: "Product does not exist" };
    if (!occasion) throw { message: "Occasion does not exist" };
    if (!gemstoneVariant) throw { message: "Gemstone Variant does not exist" };
    if (!metalVariant) throw { message: "Metal Variant does not exist" };

    // Recalculate sellingPrice and finalPrice dynamically
    const metalCost =
      (metalWeightInGram || 0) * (metalVariant?.metalPriceInGram || 0);
    const gemstoneCost =
      (gemstoneWeightInCarat || 0) * (gemstoneVariant?.gemstonePrice || 0);

    const baseAmount = metalCost + gemstoneCost;

    const makingCharge = calculateCharge(
      baseAmount,
      globalMakingCharge,
      metalWeightInGram,
      gemstoneWeightInCarat
    );

    const sellingPrice = baseAmount + makingCharge;

    const slug = generateSlug(
      `${product.name}-${gemstoneVariant.name}-${metalVariant.name}-${occasion.name}`
    );

    // Check for valid coupon
    const existing = await prisma.productVariant.findFirst({
      where: { id },
      include: {
        coupon: true,
      },
    });

    if (!existing) {
      throw { message: "Product variant does not exist" };
    }

    let finalPrice = sellingPrice;

    const isCouponValid =
      coupon?.isActive &&
      (!coupon.validTo || new Date(coupon.validTo) > new Date());

    if (coupon && isCouponValid) {
      if (coupon.discountType === "PERCENTAGE") {
        finalPrice = sellingPrice - (sellingPrice * coupon.discountValue) / 100;
      } else if (coupon.discountType === "FIXED") {
        finalPrice = sellingPrice - coupon.discountValue;
      }
    }

    finalPrice = Math.round(finalPrice);

    const productVariant = await prisma.productVariant.update({
      where: { id },
      data: {
        productVariantSlug: slug,
        metalVariantId,
        gemstoneVariantId,
        globalMakingChargesId,
        metalWeightInGram,
        gemstoneWeightInCarat,
        productSizeId,
        productId,
        occasionId,
        sellingPrice,
        finalPrice,
        couponId: couponId ?? null,
        stock,
      },
    });

    // console.log("Updated productVariant", productVariant);
    console.log("coupon", coupon);
    console.log("sellingPrice", sellingPrice);
    console.log("finalPrice", finalPrice);
    console.log("makingCharge", makingCharge);

    return {
      success: true,
      status: 200,
      message: "Product variant updated successfully",
      data: {
        ...productVariant,
        sellingPrice,
        finalPrice,
        makingCharge,
        stock,
      },
    };
  },

  async deleteProductVariant(id) {
    if (!id) {
      throw { message: "ProductVariant id not exist" };
    }

    const existing = await prisma.productVariant.findFirst({
      where: { id },
    });

    if (!existing) {
      throw { message: "ProductVariant not found" };
    }
    const result = await prisma.productVariant.delete({
      where: { id },
    });
    return result;
  },
};
export default productVariantService;
