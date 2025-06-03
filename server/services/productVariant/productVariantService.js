import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";
import calculateCharge from "../../utils/calculatingMakingPrice.js";
import { generateSku } from "../../utils/generateSKU.js";
import { paginate } from "../../utils/pagination.js";

const productVariantService = {
  // async createProductVariant({
  //   metalVariantId,
  //   gemstoneVariantId,
  //   globalMakingChargesId,
  //   metalWeightInGram,
  //   gemstoneWeightInCarat,
  //   productSizeId,
  //   productId,
  //   occasionId,
  //   stock,
  // }) {
  //   if (
  //     !globalMakingChargesId ||
  //     !productId ||
  //     !occasionId ||
  //     !metalWeightInGram ||
  //     !gemstoneWeightInCarat ||
  //     stock === undefined
  //   ) {
  //     throw { message: "Please provide all the required fields" };
  //   }

  //   const [
  //     globalMakingCharge,
  //     product,
  //     occasion,
  //     gemstoneVariant,
  //     metalVariant,
  //   ] = await Promise.all([
  //     prisma.globalMakingCharge.findUnique({
  //       where: { id: globalMakingChargesId },
  //     }),
  //     prisma.product.findUnique({ where: { id: productId } }),
  //     prisma.occasion.findUnique({ where: { id: occasionId } }),
  //     prisma.gemstoneVariant.findUnique({ where: { id: gemstoneVariantId } }),
  //     prisma.metalVariant.findUnique({ where: { id: metalVariantId } }),
  //   ]);

  //   if (!globalMakingCharge)
  //     throw { message: "Global Making Charge does not exist" };
  //   if (!product) throw { message: "Product does not exist" };
  //   if (!occasion) throw { message: "Occasion does not exist" };
  //   if (!gemstoneVariant) throw { message: "Gemstone Variant does not exist" };
  //   if (!metalVariant) throw { message: "Metal Variant does not exist" };

  //   console.log(
  //     globalMakingCharge,
  //     product,
  //     occasion,
  //     gemstoneVariant,
  //     metalVariant
  //   );

  //   const slug = generateSlug(
  //     `${product.name} ${gemstoneVariant.name} ${metalVariant.name}-${occasion.name}`
  //   );

  //   const existing = await prisma.productVariant.findUnique({
  //     where: {
  //       productVariantSlug: slug,
  //     },
  //   });

  //   if (existing) {
  //     throw { message: "Product variant already exists" };
  //   }
  //   console.log("existing", existing);

  //   const metalCost =
  //     (metalWeightInGram || 0) * (metalVariant.metalPriceInGram || 0);
  //   const gemstoneCost =
  //     (gemstoneWeightInCarat || 0) * (gemstoneVariant.gemstonePrice || 0);

  //   const baseAmount = metalCost + gemstoneCost;

  //   console.log("metalCost", metalCost);
  //   console.log("gemstoneCost", gemstoneCost);
  //   console.log("baseAmount", baseAmount);

  //   const makingCharge = calculateCharge(
  //     baseAmount, // Product ka basePrice use karo
  //     globalMakingCharge,
  //     metalWeightInGram,
  //     gemstoneWeightInCarat
  //   );

  //   console.log("makingCharge", makingCharge);

  //   const finalSellingPrice = baseAmount + makingCharge;

  //   console.log("finalSellingPrice", finalSellingPrice);

  //   const productVariant = await prisma.productVariant.create({
  //     data: {
  //       productVariantSlug: slug,
  //       metalVariantId,
  //       gemstoneVariantId,
  //       globalMakingChargesId,
  //       metalWeightInGram,
  //       gemstoneWeightInCarat,
  //       productSizeId,
  //       productId,
  //       occasionId,
  //       sellingPrice: finalSellingPrice,
  //       finalPrice: finalSellingPrice,
  //       stock,
  //     },
  //   });
  //   console.log("productVariant", productVariant);
  //   console.log("productVariant", productVariant.id);

  //   return {
  //     success: true,
  //     status: 201,
  //     message: "Product variant created successfully",
  //     data: {
  //       ...productVariant,
  //       originalSellingPrice: product.basePrice,
  //       makingCharge,
  //     },
  //   };
  // },
  async createProductVariant({
    metalVariantId,
    gemstoneVariantId,
    globalMakingChargesId,
    makingChargeWeightRangeId,
    metalWeightInGram,
    gemstoneWeightInCarat,
    productSizeId,
    productId,
    globalDiscountId,
    karigarId,
    stock,
    gst = 0,
    isFeatured = false,
    isNewArrival = false,
    newArrivalUntil = null,
    returnPolicyText = null,
  }) {
    if (
      !productId ||
      !metalVariantId ||
      !makingChargeWeightRangeId ||
      metalWeightInGram === undefined ||
      stock === undefined
    ) {
      throw { message: "Missing required fields" };
    }

    const [product, metalVariant, gemstoneVariant, chargeRange, discount] =
      await Promise.all([
        prisma.product.findUnique({
          where: { id: productId },
          include: {
            jewelryType: {
              select: {
                name: true,
              },
            },
          },
        }),
        prisma.metalVariant.findUnique({ where: { id: metalVariantId } }),
        gemstoneVariantId
          ? prisma.gemstoneVariant.findUnique({
              where: { id: gemstoneVariantId },
            })
          : null,
        prisma.makingChargeWeightRange.findUnique({
          where: { id: makingChargeWeightRangeId },
        }),
        globalDiscountId
          ? prisma.globalDiscount.findUnique({
              where: { id: globalDiscountId },
            })
          : null,
      ]);

    if (!product || !metalVariant || !chargeRange) {
      throw {
        message: "Invalid references for product, metal, or charge range",
      };
    }

    // SKU generation
    const generateSkuCode = generateSku(
      product.jewelryType.name,
      metalVariant.purityLabel,
      gemstoneVariant.clarity
    );

    // Slug
    const variantSlug = generateSlug(
      product.name,
      metalVariant.purityLabel,
      gemstoneVariant?.clarity || "",
      Date.now().toString()
    );

    // Base cost
    const metalCost =
      (metalWeightInGram || 0) * (metalVariant.metalPriceInGram || 0);
    const gemstoneCost =
      (gemstoneWeightInCarat || 0) * (gemstoneVariant?.gemstonePrice || 0);
    const base = metalCost + gemstoneCost;

    // Making charge
    const makingCharge = calculateCharge(base, {
      type: chargeRange.chargeType,
      chargeValue: chargeRange.chargeValue,
      discountType: chargeRange.discountType,
      discountValue: chargeRange.discountValue,
    });

    // Final price before GST
    let final = base + makingCharge;

    // GST
    const gstAmount = (final * gst) / 100;
    const finalWithGst = final + gstAmount;

    const productVariant = await prisma.productVariant.create({
      data: {
        productVariantSlug: variantSlug,
        productVariantTitle: `${product.name} - ${metalVariant.purityLabel}${
          gemstoneVariant ? " with " + gemstoneVariant.clarity : ""
        }`,
        metalVariantId,
        gemstoneVariantId,
        globalMakingChargesId,
        makingChargeWeightRangeId,
        karigarId,
        globalDiscountId,
        metalWeightInGram,
        gemstoneWeightInCarat,
        productId,
        productSizeId,
        sellingPrice: Math.round(base + makingCharge),
        finalPrice: Math.round(finalWithGst),
        stock,
        sku: generateSkuCode,
        gst,
        isFeatured,
        isNewArrival,
        newArrivalUntil,
        returnPolicyText,
      },
    });

    return {
      success: true,
      status: 201,
      message: "Product variant created successfully",
      data: productVariant,
    };
  },

  async updateProductVariant({
    id,
    metalVariantId,
    gemstoneVariantId,
    globalMakingChargesId,
    makingChargeWeightRangeId,
    metalWeightInGram,
    gemstoneWeightInCarat,
    productSizeId,
    productId,
    globalDiscountId,
    karigarId,
    gst,
    stock,
    isFeatured,
    isNewArrival,
    newArrivalUntil,
    returnPolicyText,
  }) {
    try {
      if (
        !id ||
        !productId ||
        !metalVariantId ||
        !makingChargeWeightRangeId ||
        metalWeightInGram === undefined ||
        stock === undefined
      ) {
        throw { message: "Missing required fields" };
      }

      const [product, metalVariant, gemstoneVariant, chargeRange, discount] =
        await Promise.all([
          prisma.product.findUnique({
            where: { id: productId },
            include: {
              jewelryType: {
                select: { name: true },
              },
            },
          }),
          prisma.metalVariant.findUnique({ where: { id: metalVariantId } }),
          gemstoneVariantId
            ? prisma.gemstoneVariant.findUnique({
                where: { id: gemstoneVariantId },
              })
            : null,
          prisma.makingChargeWeightRange.findUnique({
            where: { id: makingChargeWeightRangeId },
          }),
          globalDiscountId
            ? prisma.globalDiscount.findUnique({
                where: { id: globalDiscountId },
              })
            : null,
        ]);

      if (!product || !metalVariant || !chargeRange) {
        throw {
          message: "Invalid references for product, metal, or charge range",
        };
      }

      // SKU and Slug Regeneration
      const generateSkuCode = generateSku(
        product.jewelryType.name,
        metalVariant.purityLabel,
        gemstoneVariant?.clarity
      );

      const variantSlug = generateSlug(
        product.name,
        metalVariant.purityLabel,
        gemstoneVariant?.clarity || "",
        Date.now().toString()
      );

      // Price Calculations
      const metalCost =
        (metalWeightInGram || 0) * (metalVariant.metalPriceInGram || 0);
      const gemstoneCost =
        (gemstoneWeightInCarat || 0) * (gemstoneVariant?.gemstonePrice || 0);
      const base = metalCost + gemstoneCost;

      const makingCharge = calculateCharge(base, {
        type: chargeRange.chargeType,
        chargeValue: chargeRange.chargeValue,
        discountType: chargeRange.discountType,
        discountValue: chargeRange.discountValue,
      });

      let final = base + makingCharge;
      const gstAmount = (final * gst) / 100;
      const finalWithGst = final + gstAmount;

      const updated = await prisma.productVariant.update({
        where: { id },
        data: {
          productVariantSlug: variantSlug,
          productVariantTitle: `${product.name} - ${metalVariant.purityLabel}${
            gemstoneVariant ? " with " + gemstoneVariant.clarity : ""
          }`,
          metalVariantId,
          gemstoneVariantId,
          globalMakingChargesId,
          makingChargeWeightRangeId,
          metalWeightInGram,
          gemstoneWeightInCarat,
          productSizeId,
          productId,
          globalDiscountId,
          karigarId,
          sellingPrice: Math.round(base + makingCharge),
          finalPrice: Math.round(finalWithGst),
          gst,
          stock,
          sku: generateSkuCode,
          isFeatured,
          isNewArrival,
          newArrivalUntil,
          returnPolicyText,
        },
      });

      return {
        success: true,
        status: 200,
        message: "Product variant updated successfully",
        data: updated,
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async getProductVariant(query) {
    try {
      const { search } = query;
      let whereFilter = {};
      if (search !== null && search !== undefined && search !== "") {
        whereFilter = {
          ...whereFilter,
          OR: [
            { productVariantTitle: { contains: search, mode: "insensitive" } },
          ],
        };
      }

      const totalCount = await prisma.productVariant.count({
        where: whereFilter,
      });

      const { page, limit, skip, totalPages, currentPage } = paginate(
        query,
        totalCount
      );
      console.log(page, limit, skip, totalPages, currentPage);

      const productVariant = await prisma.productVariant.findMany({
        where: whereFilter,
        skip,
        take: limit,
        include: {
          gemstoneVariant: true,
          metalVariant: true,
          MakingChargeWeightRange: true,
          Karigar: true,
          products: true,
          GlobalDiscount: true,
          productVariantImage: true,
          productSize: true,
        },
      });

      if (!productVariant) {
        throw {
          message: "ProductVariant not found",
        };
      }
      return {
        productVariant,
        pagination: { page, limit, skip, totalPages, currentPage },
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  async getProductVariantById(id) {
    try {
      if (!id) {
        throw {
          message: "ProductVariant id not exist",
          statusCode: 400,
        };
      }

      const productVariant = await prisma.productVariant.findFirst({
        where: { id },
        include: {
          gemstoneVariant: true,
          metalVariant: true,
          MakingChargeWeightRange: true,
          GlobalDiscount: true,
          Karigar: true,
          products: true,
          productVariantImage: true,
          productSize: true,
        },
      });

      if (!productVariant) {
        throw {
          message: "ProductVariant not found",
          statusCode: 404,
        };
      }

      return productVariant;
    } catch (error) {
      throw error;
    }
  },

  async deleteProductVariant(id) {
    try {
      if (!id) {
        throw {
          success: false,
          statusCode: 400,
          message: "ProductVariant ID is required",
        };
      }

      const existing = await prisma.productVariant.findFirst({
        where: { id },
      });

      if (!existing) {
        throw {
          success: false,
          statusCode: 404,
          message: "ProductVariant not found",
        };
      }

      const result = await prisma.productVariant.delete({
        where: { id },
      });

      return {
        success: true,
        statusCode: 200,
        message: "Product variant deleted successfully",
        data: result,
      };
    } catch (error) {
      throw error;
    }
  },
};
export default productVariantService;
