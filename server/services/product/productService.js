import prisma from "../../config/prismaClient.js";
import calculateCharge from "../../utils/calculatingMakingPrice.js";
import {
  generateSlug,
  generateUniqueSlug,
} from "../../utils/autogenerateSlug.js";
import { generateSku } from "../../utils/generateSKU.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const productService = {
  // async createProduct({
  //   name,
  //   description,
  //   jewelryTypeId,
  //   collectionId,
  //   productStyleId,
  //   productVariantData,
  // }) {
  //   if (!name || !jewelryTypeId || !collectionId || !productStyleId) {
  //     throw {
  //       message: "Provide all the required fields",
  //     };
  //   }

  //   const [jewelryType, collection, productStyle] = await Promise.all([
  //     prisma.jewelryType.findUnique({ where: { id: jewelryTypeId } }),
  //     prisma.collection.findUnique({ where: { id: collectionId } }),
  //     prisma.productStyle.findUnique({ where: { id: productStyleId } }),
  //   ]);

  //   if (!jewelryType) throw { message: "Jewelry type not found" };
  //   if (!collection) throw { message: "Collection not found" };
  //   if (!productStyle) throw { message: "Product style not found" };

  //   const slugInProduct = generateSlug(name);

  //   const existing = await prisma.product.findUnique({
  //     where: {
  //       productSlug: slugInProduct,
  //     },
  //   });

  //   if (existing) {
  //     throw {
  //       statusCode: 409,
  //       message: "Product already exist",
  //     };
  //   }
  //   const result = await prisma.$transaction(async (tx) => {
  //     //creating the product
  //     const newProduct = await prisma.product.create({
  //       data: {
  //         productSlug: slugInProduct,
  //         name,
  //         description,
  //         jewelryTypeId,
  //         collectionId,
  //         productStyleId,
  //       },
  //     });

  //     //creating productVariant

  //     const productVariants = await Promise.all(
  //       productVariantData.map(async (variant, index) => {
  //         const [metalVariant, gemstoneVariant, charge, coupon] =
  //           await Promise.all([
  //             tx.metalVariant.findUnique({
  //               where: { id: variant.metalVariantId },
  //             }),
  //             variant.gemstoneVariantId
  //               ? tx.gemstoneVariant.findUnique({
  //                   where: { id: variant.gemstoneVariantId },
  //                 })
  //               : null,
  //             tx.globalMakingCharge.findUnique({
  //               where: { id: variant.globalMakingChargesId },
  //             }),
  //             variant.couponId
  //               ? tx.coupon.findUnique({
  //                   where: { id: variant.couponId },
  //                 })
  //               : null,
  //           ]);

  //         if (!metalVariant || !charge) {
  //           throw {
  //             message: "Invalid metalVariantId or globalMakingChargesId",
  //           };
  //         }

  //         // Generate slug
  //         const variantSlug = generateSlug(
  //           name,
  //           metalVariant.purityLabel,
  //           `${index + 1}`
  //         );

  //         // Calculate base cost
  //         const metalCost =
  //           (variant.metalWeightInGram || 0) *
  //           (metalVariant.metalPriceInGram || 0);
  //         const gemstoneCost =
  //           (variant.gemstoneWeightInCarat || 0) *
  //           (gemstoneVariant?.gemstonePrice || 0);

  //         const baseAmount = metalCost + gemstoneCost;

  //         // Making charge
  //         const makingCharge = calculateCharge(baseAmount, {
  //           type: charge.type,
  //           chargeValue: charge.chargeValue,
  //           discountType: charge.discountType,
  //           discountValue: charge.discountValue,
  //         });

  //         const sellingPrice = baseAmount + makingCharge;
  //         // Final price logic
  //         let finalPrice = sellingPrice;

  //         const isCouponValid =
  //           coupon?.isActive &&
  //           (!coupon.validTo || new Date(coupon.validTo) > new Date());

  //         if (coupon && isCouponValid) {
  //           if (coupon.discountType === "PERCENTAGE") {
  //             finalPrice =
  //               sellingPrice - (sellingPrice * coupon.discountValue) / 100;
  //           } else if (coupon.discountType === "FIXED") {
  //             finalPrice = sellingPrice - coupon.discountValue;
  //           }

  //           // Prevent negative pricing
  //           if (finalPrice < 0) finalPrice = 0;
  //         }
  //         finalPrice = Math.round(finalPrice);

  //         return tx.productVariant.create({
  //           data: {
  //             productVariantSlug: variantSlug,
  //             metalVariantId: variant.metalVariantId,
  //             gemstoneVariantId: variant.gemstoneVariantId,
  //             globalMakingChargesId: variant.globalMakingChargesId,
  //             metalWeightInGram: variant.metalWeightInGram,
  //             gemstoneWeightInCarat: variant.gemstoneWeightInCarat,
  //             productId: newProduct.id,
  //             productSizeId: variant.productSizeId,
  //             occasionId: variant.occasionId,
  //             sellingPrice: Math.round(sellingPrice),
  //             finalPrice: Math.round(finalPrice),
  //             couponId: coupon?.id ?? null,
  //             stock: variant.stock ?? 0,
  //           },
  //         });
  //       })
  //     );

  //     return { product: newProduct, variants: productVariants };
  //   });

  //   return result;
  // },
  async createProduct(data) {
    try {
      const {
        name,
        description,
        jewelryTypeId,
        collectionId,
        productStyleId,
        occasionId,
        tags,
        metaTitle,
        metaDescription,
        metaKeywords,
        productVariantData = [],
      } = data;

      console.log("data=>", data);

      if (
        !name ||
        !jewelryTypeId ||
        !collectionId ||
        !productStyleId ||
        !productVariantData.length
      ) {
        throw {
          statusCode: 400,
          message: "Missing required fields or no variants provided.",
        };
      }

      const [jewelryType, collection, productStyle] = await Promise.all([
        prisma.jewelryType.findUnique({ where: { id: jewelryTypeId } }),
        prisma.collection.findUnique({ where: { id: collectionId } }),
        prisma.productStyle.findUnique({ where: { id: productStyleId } }),
      ]);

      if (!jewelryType || !collection || !productStyle) {
        throw { statusCode: 404, message: "Invalid reference ID(s) provided." };
      }

      const productSlug = generateSlug(name);
      const existing = await prisma.product.findUnique({
        where: { productSlug },
      });

      if (existing)
        throw { statusCode: 409, message: "Product already exists." };

      return await prisma.$transaction(async (tx) => {
        const product = await tx.product.create({
          data: {
            name,
            productSlug,
            description,
            jewelryTypeId,
            collectionId,
            productStyleId,
            occasionId: occasionId || null,
            tags,
            metaTitle,
            metaDescription,
            metaKeywords,
          },
        });

        const variants = await Promise.all(
          productVariantData.map(async (variant, index) => {
            const [metalVariant, gemstoneVariant, chargeRange, discount] =
              await Promise.all([
                tx.metalVariant.findUnique({
                  where: { id: variant.metalVariantId },
                }),
                variant.gemstoneVariantId
                  ? tx.gemstoneVariant.findUnique({
                      where: { id: variant.gemstoneVariantId },
                    })
                  : null,
                tx.makingChargeWeightRange.findUnique({
                  where: { id: variant.makingChargeWeightRangeId },
                }),
                variant.globalDiscountId
                  ? tx.globalDiscount.findUnique({
                      where: { id: variant.globalDiscountId },
                    })
                  : null,
              ]);

            if (!metalVariant || !chargeRange)
              throw {
                message: "Invalid metalVariantId or makingChargeWeightRangeId",
              };

            const generateSkuCode = generateSku(
              jewelryType,
              metalVariant.purityLabel,
              gemstoneVariant.clarity
            );

            const metalCost =
              (variant.metalWeightInGram || 0) *
              (metalVariant.metalPriceInGram || 0);
            const gemstoneCost =
              (variant.gemstoneWeightInCarat || 0) *
              (gemstoneVariant?.gemstonePrice || 0);
            const base = metalCost + gemstoneCost;

            const makingCharge = calculateCharge(base, {
              type: chargeRange.chargeType,
              chargeValue: chargeRange.chargeValue,
              discountType: chargeRange.discountType,
              discountValue: chargeRange.discountValue,
            });

            let final = base + makingCharge;
            // if (
            //   discount?.isActive &&
            //   (!discount.validTo || new Date(discount.validTo) > new Date())
            // ) {
            //   final -=
            //     discount.discountType === "PERCENTAGE"
            //       ? (final * discount.discountValue) / 100
            //       : discount.discountValue;
            //   if (final < 0) final = 0;
            // }

            // Calculate GST (default 0%)
            const gstPercentage = variant.gst ?? 0;
            const gstAmount = (final * gstPercentage) / 100;
            const finalWithGst = final + gstAmount;

            return tx.productVariant.create({
              data: {
                productVariantSlug: generateSlug(
                  name,
                  metalVariant.purityLabel || "",
                  `${index + 1}`
                ),
                productVariantTitle: `${name} - ${metalVariant.purityLabel}${
                  gemstoneVariant ? " with " + gemstoneVariant.clarity : ""
                }`,
                metalVariantId: variant.metalVariantId,
                gemstoneVariantId: variant.gemstoneVariantId,
                globalMakingChargesId: variant.globalMakingChargesId,
                makingChargeWeightRangeId: variant.makingChargeWeightRangeId,
                karigarId: variant.karigarId || null,
                globalDiscountId: variant.globalDiscountId || null,
                metalWeightInGram: variant.metalWeightInGram,
                gemstoneWeightInCarat: variant.gemstoneWeightInCarat,
                productId: product.id,
                productSizeId: variant.productSizeId,
                sellingPrice: Math.round(base + makingCharge),
                finalPrice: Math.round(finalWithGst),
                stock: variant.stock ?? 0,
                sku: generateSkuCode,
                gst: variant.gst ?? 0,
                isFeatured: variant.isFeatured ?? false,
                isNewArrival: variant.isNewArrival ?? false,
                newArrivalUntil: variant.newArrivalUntil || null,
                returnPolicyText: variant.returnPolicyText || null,
              },
            });
          })
        );

        return { product, variants };
      });
    } catch (error) {
      console.error("Login error:", error);
      // if (error.code) throw handlePrismaError(error);
      throw {
        statusCode: error.statusCode || 500,
        message: error.message || "Unexpected server error",
      };
    }
  },
  async getProduct() {
    const products = await prisma.product.findMany({
      include: {
        jewelryType: true,
        collection: true,
        productStyle: true,
        productVariant: {
          include: {
            metalVariant: {
              include: {
                MetalColorVariant: {
                  include: {
                    metalColor: true,
                  },
                },
                metalType: true,
              },
            },
            gemstoneVariant: {
              include: {
                GemstoneColorVariant: {
                  include: {
                    gemstoneColor: true,
                  },
                },
                gemstoneType: true,
              },
            },
            MakingChargeWeightRange: true,
            productVariantImage: true,
            productSize: true,
          },
        },
      },
    });

    if (!products) {
      throw {
        message: "Products not found",
      };
    }

    // Recalculate sellingPrice and finalPrice dynamically for each productVariant

    // const updatedProducts = await Promise.all(
    //   products.map(async (product) => {
    //     const updatedVariants = await Promise.all(
    //       product.productVariant.map(async (variant) => {
    //         const {
    //           metalVariant,
    //           gemstoneVariant,
    //           metalWeightInGram,
    //           gemstoneWeightInCarat,
    //           coupon,
    //         } = variant;

    //         const metalCost =
    //           (metalWeightInGram || 0) * (metalVariant?.metalPriceInGram || 0);
    //         const gemstoneCost =
    //           (gemstoneWeightInCarat || 0) *
    //           (gemstoneVariant?.gemstonePrice || 0);

    //         const baseAmount = metalCost + gemstoneCost;

    //         const globalMakingCharge =
    //           await prisma.globalMakingCharge.findUnique({
    //             where: { id: variant.globalMakingChargesId },
    //           });

    //         // Dynamically calculate makingCharge
    //         const makingCharge = calculateCharge(
    //           baseAmount,
    //           globalMakingCharge,
    //           metalWeightInGram,
    //           gemstoneWeightInCarat
    //         );

    //         const sellingPrice = baseAmount + makingCharge;

    //         //calculationg final price
    //         let finalPrice = sellingPrice;

    //         const isCouponValid =
    //           coupon?.isActive &&
    //           (!coupon.validTo || new Date(coupon.validTo) > new Date());

    //         if (coupon && isCouponValid) {
    //           if (coupon.discountType === "PERCENTAGE") {
    //             finalPrice =
    //               sellingPrice - (sellingPrice * coupon.discountValue) / 100;
    //           } else if (coupon.discountType === "FIXED") {
    //             finalPrice = sellingPrice - coupon.discountValue;
    //           }

    //           // Prevent negative pricing
    //           if (finalPrice < 0) finalPrice = 0;
    //         }
    //         finalPrice = Math.round(finalPrice);

    //         return {
    //           ...variant,
    //           sellingPrice,
    //           finalPrice,
    //         };
    //       })
    //     );

    //     return {
    //       ...product,
    //       productVariant: updatedVariants,
    //     };
    //   })
    // );

    return products;
  },

  async getProductById(id) {
    if (!id) {
      throw {
        message: "Provide all the required fields",
      };
    }
    const existing = await prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw {
        message: "Product not found",
      };
    }
    return existing;
  },

  async deleteProduct(id) {
    if (!id) {
      throw {
        message: "Provide all the required fields",
      };
    }
    const existing = await prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw {
        message: "Product not found",
      };
    }
    const result = await prisma.product.delete({
      where: { id },
    });

    return result;
  },
  // async updateProduct({
  //   id,
  //   name,
  //   description,
  //   jewelryTypeId,
  //   collectionId,
  //   productStyleId,
  //   productVariantData = [],
  // }) {
  //   if (!id || !name || !jewelryTypeId || !collectionId || !productStyleId) {
  //     throw {
  //       message: "Provide all the required fields",
  //     };
  //   }

  //   const slugInProduct = generateSlug(name);

  //   // Validate if the product exists
  //   const existingProduct = await prisma.product.findFirst({
  //     where: { id },
  //   });

  //   if (!existingProduct) {
  //     throw {
  //       message: "Product not found. Cannot update a non-existent product.",
  //     };
  //   }

  //   const [jewelryType, collection, productStyle] = await Promise.all([
  //     prisma.jewelryType.findUnique({ where: { id: jewelryTypeId } }),
  //     prisma.collection.findUnique({ where: { id: collectionId } }),
  //     prisma.productStyle.findUnique({ where: { id: productStyleId } }),
  //   ]);

  //   if (!jewelryType) throw { message: "Jewelry type not found" };
  //   if (!collection) throw { message: "Collection not found" };
  //   if (!productStyle) throw { message: "Product style not found" };

  //   const result = await prisma.$transaction(async (prisma) => {
  //     // Update the product
  //     const updatedProduct = await prisma.product.update({
  //       where: { id },
  //       data: {
  //         name,
  //         productSlug: slugInProduct,
  //         description,
  //         jewelryTypeId,
  //         collectionId,
  //         productStyleId,
  //       },
  //     });

  //     // Update existing product variants
  //     const updatedVariants = await Promise.all(
  //       productVariantData.map(async (variant, index) => {
  //         if (!variant.productVariantId) {
  //           throw {
  //             message:
  //               "ProductVariant ID is required to update an existing variant",
  //           };
  //         }

  //         // Fetch variant details for pricing
  //         const [metalVariant, gemstoneVariant, globalMakingCharge, coupon] =
  //           await Promise.all([
  //             prisma.metalVariant.findUnique({
  //               where: { id: variant.metalVariantId },
  //             }),
  //             variant.gemstoneVariantId
  //               ? prisma.gemstoneVariant.findUnique({
  //                   where: { id: variant.gemstoneVariantId },
  //                 })
  //               : null,
  //             prisma.globalMakingCharge.findUnique({
  //               where: { id: variant.globalMakingChargesId },
  //             }),
  //             variant.couponId
  //               ? prisma.coupon.findUnique({ where: { id: variant.couponId } })
  //               : null,
  //           ]);

  //         if (!metalVariant || !globalMakingCharge) {
  //           throw { message: "Invalid metal variant or making charge ID" };
  //         }

  //         // Generate slug
  //         const variantSlug = generateSlug(
  //           name,
  //           metalVariant.purityLabel,
  //           `${index + 1}`
  //         );

  //         // Calculate cost
  //         const metalCost =
  //           (variant.metalWeightInGram || 0) *
  //           (metalVariant?.metalPriceInGram || 0);
  //         const gemstoneCost =
  //           (variant.gemstoneWeightInCarat || 0) *
  //           (gemstoneVariant?.gemstonePrice || 0);

  //         const baseAmount = metalCost + gemstoneCost;

  //         const makingCharge = calculateCharge(baseAmount, {
  //           type: globalMakingCharge.type,
  //           chargeValue: globalMakingCharge.chargeValue,
  //           discountType: globalMakingCharge.discountType,
  //           discountValue: globalMakingCharge.discountValue,
  //         });

  //         const sellingPrice = baseAmount + makingCharge;

  //         // Apply coupon if valid
  //         let finalPrice = sellingPrice;
  //         const isCouponValid =
  //           coupon?.isActive &&
  //           (!coupon.validTo || new Date(coupon.validTo) > new Date());

  //         if (coupon && isCouponValid) {
  //           if (coupon.discountType === "PERCENTAGE") {
  //             finalPrice -= (sellingPrice * coupon.discountValue) / 100;
  //           } else if (coupon.discountType === "FIXED") {
  //             finalPrice -= coupon.discountValue;
  //           }

  //           finalPrice = Math.max(finalPrice, 0); // prevent negative price
  //         }

  //         finalPrice = Math.round(finalPrice);

  //         // Update the variant
  //         return prisma.productVariant.update({
  //           where: { id: variant.productVariantId },
  //           data: {
  //             productVariantSlug: variantSlug,
  //             productVariantTitle: `${name} - ${metalVariant.purityLabel}${
  //               gemstoneVariant ? " with " + gemstoneVariant.clarity : ""
  //             }`,
  //             metalVariantId: variant.metalVariantId,
  //             gemstoneVariantId: variant.gemstoneVariantId,
  //             globalMakingChargesId: variant.globalMakingChargesId,
  //             metalWeightInGram: variant.metalWeightInGram,
  //             gemstoneWeightInCarat: variant.gemstoneWeightInCarat,
  //             productSizeId: variant.productSizeId,
  //             occasionId: variant.occasionId,
  //             sellingPrice,
  //             finalPrice,
  //             couponId: variant.couponId ?? null,
  //             stock: variant.stock,
  //           },
  //         });
  //       })
  //     );

  //     return { product: updatedProduct, variants: updatedVariants };
  //   });

  //   return result;
  // },
  async updateProduct(data) {
    try {
      const {
        id,
        name,
        description,
        jewelryTypeId,
        collectionId,
        productStyleId,
        occasionId,
        tags = [],
        metaTitle,
        metaDescription,
        metaKeywords,
        productVariantData = [],
      } = data;

      if (!id || !name || !jewelryTypeId || !collectionId || !productStyleId) {
        throw { message: "Missing required fields for product update." };
      }

      const existingProduct = await prisma.product.findUnique({
        where: { id },
      });
      if (!existingProduct) {
        throw { message: "Product not found. Cannot update." };
      }

      const [jewelryType, collection, productStyle] = await Promise.all([
        prisma.jewelryType.findUnique({ where: { id: jewelryTypeId } }),
        prisma.collection.findUnique({ where: { id: collectionId } }),
        prisma.productStyle.findUnique({ where: { id: productStyleId } }),
      ]);

      if (!jewelryType || !collection || !productStyle) {
        throw { message: "Invalid reference ID(s) provided." };
      }

      const productSlug = generateSlug(name);

      return await prisma.$transaction(async (tx) => {
        const updatedProduct = await tx.product.update({
          where: { id },
          data: {
            name,
            productSlug,
            description,
            jewelryTypeId,
            collectionId,
            productStyleId,
            occasionId: occasionId || null,
            tags,
            metaTitle,
            metaDescription,
            metaKeywords,
          },
        });

        const updatedVariants = await Promise.all(
          productVariantData.map(async (variant, index) => {
            if (!variant.productVariantId) {
              throw {
                statusCode: 400,
                message: "ProductVariant ID is required for update.",
              };
            }

            const [metalVariant, gemstoneVariant, chargeRange, discount] =
              await Promise.all([
                tx.metalVariant.findUnique({
                  where: { id: variant.metalVariantId },
                }),
                variant.gemstoneVariantId
                  ? tx.gemstoneVariant.findUnique({
                      where: { id: variant.gemstoneVariantId },
                    })
                  : null,
                tx.makingChargeWeightRange.findUnique({
                  where: { id: variant.makingChargeWeightRangeId },
                }),
                variant.globalDiscountId
                  ? tx.globalDiscount.findUnique({
                      where: { id: variant.globalDiscountId },
                    })
                  : null,
              ]);

            if (!metalVariant || !chargeRange) {
              throw {
                message: "Invalid metalVariantId or makingChargeWeightRangeId",
              };
            }

            const metalCost =
              (variant.metalWeightInGram || 0) *
              (metalVariant.metalPriceInGram || 0);
            const gemstoneCost =
              (variant.gemstoneWeightInCarat || 0) *
              (gemstoneVariant?.gemstonePrice || 0);
            const base = metalCost + gemstoneCost;

            const makingCharge = calculateCharge(base, {
              type: chargeRange.chargeType,
              chargeValue: chargeRange.chargeValue,
              discountType: chargeRange.discountType,
              discountValue: chargeRange.discountValue,
            });

            let final = base + makingCharge;
            const gstPercentage = variant.gst ?? 0;
            const gstAmount = (final * gstPercentage) / 100;
            const finalWithGst = final + gstAmount;

            return tx.productVariant.update({
              where: { id: variant.productVariantId },
              data: {
                productVariantSlug: generateSlug(
                  name,
                  metalVariant.purityLabel || "",
                  `${index + 1}`
                ),
                productVariantTitle: `${name} - ${metalVariant.purityLabel}${
                  gemstoneVariant ? " with " + gemstoneVariant.clarity : ""
                }`,
                metalVariantId: variant.metalVariantId,
                gemstoneVariantId: variant.gemstoneVariantId,
                globalMakingChargesId: variant.globalMakingChargesId,
                makingChargeWeightRangeId: variant.makingChargeWeightRangeId,
                karigarId: variant.karigarId || null,
                globalDiscountId: variant.globalDiscountId || null,
                metalWeightInGram: variant.metalWeightInGram,
                gemstoneWeightInCarat: variant.gemstoneWeightInCarat,
                productSizeId: variant.productSizeId,
                sellingPrice: Math.round(base + makingCharge),
                finalPrice: Math.round(finalWithGst),
                gst: gstPercentage,
                stock: variant.stock ?? 0,
                sku: variant.sku || null,
                isFeatured: variant.isFeatured ?? false,
                isNewArrival: variant.isNewArrival ?? false,
                newArrivalUntil: variant.newArrivalUntil || null,
                returnPolicyText: variant.returnPolicyText || null,
              },
            });
          })
        );

        return { product: updatedProduct, variants: updatedVariants };
      });
    } catch (error) {
      console.log(error);
      throw {
        statusCode: error.statusCode || 500,
        message: error.message || "Unexpected server error",
      };
    }
  },

  async addProductVariant(productId, variantData) {
    if (!productId || !variantData) {
      throw {
        message: "Provide a valid product ID and product variant data",
      };
    }

    console.log("Id", productId);
    console.log("addProductVariant", variantData);

    // 1. Fetch and validate the product
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw {
        message:
          "Product not found. Cannot add a variant to a non-existent product.",
      };
    }

    // 2. Validate product size
    if (!variantData.productSizeId) {
      throw { message: "Product size ID is required" };
    }

    const productSize = await prisma.productVariantSize.findUnique({
      where: { id: variantData.productSizeId },
    });

    if (!productSize) {
      throw {
        message: `Product size with ID ${variantData.productSizeId} not found.`,
      };
    }

    // 3. Fetch related entities
    const [metalVariant, gemstoneVariant, charge, coupon] = await Promise.all([
      prisma.metalVariant.findUnique({
        where: { id: variantData.metalVariantId },
      }),
      variantData.gemstoneVariantId
        ? prisma.gemstoneVariant.findUnique({
            where: { id: variantData.gemstoneVariantId },
          })
        : null,
      prisma.globalMakingCharge.findUnique({
        where: { id: variantData.globalMakingChargesId },
      }),
      variantData.couponId
        ? prisma.coupon.findUnique({
            where: { id: variantData.couponId },
          })
        : null,
    ]);

    if (!metalVariant || !charge) {
      throw {
        message: "Invalid metalVariantId or globalMakingChargesId",
      };
    }

    // Step 7: Check for existing duplicate variant before proceeding
    const existingVariant = await prisma.productVariant.findFirst({
      where: {
        productId,
        metalVariantId: variantData.metalVariantId,
        gemstoneVariantId: variantData.gemstoneVariantId ?? null,
        globalMakingChargesId: variantData.globalMakingChargesId,
        productSizeId: variantData.productSizeId,
        metalWeightInGram: variantData.metalWeightInGram ?? 0,
        gemstoneWeightInCarat: variantData.gemstoneWeightInCarat ?? 0,
      },
    });

    if (existingVariant) {
      throw {
        statusCode: 409,
        message: `A product variant with the same combination already exists (Variant ID: ${existingVariant.id}).`,
        code: "DUPLICATE_PRODUCT_VARIANT",
        suggestion:
          "Try updating the existing variant instead of creating a new one.",
      };
    }

    // 4. Count existing variants with the same productId and purityLabel
    const existingCount = await prisma.productVariant.count({
      where: {
        productId,
        metalVariant: {
          purityLabel: metalVariant.purityLabel,
        },
      },
    });

    // 5. Generate unique slug
    const baseSlug = `${product.name}-${metalVariant.purityLabel}-${
      existingCount + 1
    }`;
    const uniqueSlug = await generateUniqueSlug(baseSlug, prisma);

    // 6. Calculate pricing
    const metalCost =
      (variantData.metalWeightInGram || 0) *
      (metalVariant.metalPriceInGram || 0);
    const gemstoneCost =
      (variantData.gemstoneWeightInCarat || 0) *
      (gemstoneVariant?.gemstonePrice || 0);

    const baseAmount = metalCost + gemstoneCost;

    const makingCharge = calculateCharge(
      baseAmount,
      charge,
      variantData.metalWeightInGram,
      variantData.gemstoneWeightInCarat
    );

    let sellingPrice = baseAmount + makingCharge;
    let finalPrice = sellingPrice;

    // 7. Apply coupon
    const isCouponValid =
      coupon?.isActive &&
      (!coupon.validTo || new Date(coupon.validTo) > new Date());

    if (coupon && isCouponValid) {
      if (coupon.discountType === "PERCENTAGE") {
        finalPrice -= (sellingPrice * coupon.discountValue) / 100;
      } else if (coupon.discountType === "FIXED") {
        finalPrice -= coupon.discountValue;
      }

      finalPrice = Math.max(finalPrice, 0); // Prevent negative price
    }

    finalPrice = Math.round(finalPrice);
    sellingPrice = Math.round(sellingPrice);

    // 8. Create the product variant
    const newVariant = await prisma.productVariant.create({
      data: {
        productVariantSlug: uniqueSlug,
        metalVariantId: variantData.metalVariantId,
        gemstoneVariantId: variantData.gemstoneVariantId,
        globalMakingChargesId: variantData.globalMakingChargesId,
        metalWeightInGram: variantData.metalWeightInGram,
        gemstoneWeightInCarat: variantData.gemstoneWeightInCarat,
        productId,
        productSizeId: variantData.productSizeId,
        occasionId: variantData.occasionId,
        sellingPrice,
        finalPrice,
        couponId: variantData.couponId ?? null,
        stock: variantData.stock ?? 0,
      },
    });

    console.log("newVariant", newVariant);
    return newVariant;
  },
  
  async bulkCreateProductAndProductVariant(products) {
    try {
      return await prisma.$transaction(async (prisma) => {
        const createdProducts = [];

        for (const product of products) {
          const {
            name,
            description,
            jewelryTypeSlug,
            collectionSlug,
            productStyleSlug,
            productVariants,
          } = product;

          if (
            !name ||
            !jewelryTypeSlug ||
            !collectionSlug ||
            !productStyleSlug ||
            !Array.isArray(productVariants) ||
            productVariants.length === 0
          ) {
            throw new Error("Invalid Product or product variants data");
          }

          const [jewelryType, collection, productStyle, existingProduct] =
            await Promise.all([
              prisma.jewelryType.findUnique({ where: { jewelryTypeSlug } }),
              prisma.collection.findUnique({ where: { collectionSlug } }),
              prisma.productStyle.findUnique({ where: { productStyleSlug } }),
              prisma.product.findUnique({ where: { name } }),
            ]);

          if (!jewelryType || !collection || !productStyle)
            throw new Error(
              "Invalid jewelryTypeSlug, collectionSlug or productStyleSlug"
            );

          const productSlug = generateSlug(name);
          const newProduct =
            existingProduct ||
            (await prisma.product.create({
              data: {
                name,
                productSlug,
                description,
                jewelryTypeId: jewelryType.id,
                collectionId: collection.id,
                productStyleId: productStyle.id,
              },
            }));

          const createdVariants = [];

          for (const variant of productVariants) {
            const {
              metalVariantSlug,
              gemstoneVariantSlug,
              globalMakingChargeSlug,
              metalWeightInGram: rawMetalWeight,
              gemstoneWeightInCarat: rawGemstoneWeight,
              productSizeSlug,
              occasionSlug,
              couponSlug,
              stock,
            } = variant;

            const metalWeightInGram = parseFloat(rawMetalWeight) || 0;
            const gemstoneWeightInCarat = parseFloat(rawGemstoneWeight) || 0;

            const metalVariant = await prisma.metalVariant.findUnique({
              where: { metalVariantSlug },
            });
            if (!metalVariant)
              throw new Error(`Invalid metalVariantSlug: ${metalVariantSlug}`);

            const gemstoneVariant = gemstoneVariantSlug
              ? await prisma.gemstoneVariant.findUnique({
                  where: { gemstoneVariantSlug },
                })
              : null;
            if (gemstoneVariantSlug && !gemstoneVariant) {
              throw new Error(
                `Invalid gemstoneVariantSlug: ${gemstoneVariantSlug}`
              );
            }

            const duplicateCheck = await prisma.productVariant.findFirst({
              where: {
                productId: newProduct.id,
                metalVariantId: metalVariant.id,
                gemstoneVariantId: gemstoneVariant?.id ?? null,
              },
            });

            if (duplicateCheck) {
              console.log(
                `SKIPPED: Variant already exists for ${name} with metal=${metalVariantSlug} and gemstone=${gemstoneVariantSlug}`
              );
              continue;
            }

            const globalMakingCharges =
              await prisma.globalMakingCharge.findUnique({
                where: { globalMakingChargeSlug },
              });
            if (!globalMakingCharges)
              throw new Error(
                `Invalid globalMakingChargeSlug: ${globalMakingChargeSlug}`
              );

            const productSize = productSizeSlug
              ? await prisma.productVariantSize.findUnique({
                  where: { productSizeSlug },
                })
              : null;

            const occasion = occasionSlug
              ? await prisma.occasion.findUnique({ where: { occasionSlug } })
              : null;

            const coupon = couponSlug
              ? await prisma.coupon.findUnique({ where: { couponSlug } })
              : null;

            const metalCost =
              metalWeightInGram * (metalVariant.metalPriceInGram || 0);
            const gemstoneCost =
              gemstoneWeightInCarat * (gemstoneVariant?.gemstonePrice || 0);
            const baseAmount = metalCost + gemstoneCost;

            const makingCharge = calculateCharge(
              baseAmount,
              globalMakingCharges,
              metalWeightInGram,
              gemstoneWeightInCarat
            );

            const sellingPrice = baseAmount + makingCharge;
            let finalPrice = sellingPrice;

            if (coupon?.isActive && typeof coupon.discountValue === "number") {
              if (coupon.discountType === "PERCENTAGE") {
                finalPrice -= (sellingPrice * coupon.discountValue) / 100;
              } else if (coupon.discountType === "FIXED") {
                finalPrice -= coupon.discountValue;
              }
              finalPrice = Math.max(finalPrice, 0);
            }

            const baseSlug = generateSlug(
              `${name}-${metalVariant.purityLabel}-${metalWeightInGram}-${gemstoneWeightInCarat}`
            );
            let productVariantSlug = baseSlug;
            let suffix = 1;

            while (
              await prisma.productVariant.findUnique({
                where: { productVariantSlug },
              })
            ) {
              productVariantSlug = `${baseSlug}-${suffix++}`;
            }

            const createdVariant = await prisma.productVariant.create({
              data: {
                productVariantSlug,
                metalVariantId: metalVariant.id,
                gemstoneVariantId: gemstoneVariant?.id || null,
                globalMakingChargesId: globalMakingCharges.id,
                metalWeightInGram,
                gemstoneWeightInCarat,
                productSizeId: productSize?.id || null,
                occasionId: occasion?.id || null,
                productId: newProduct.id,
                sellingPrice: Math.round(sellingPrice),
                finalPrice: Math.round(finalPrice),
                couponId: coupon?.id || null,
                stock: stock ?? 0,
              },
            });

            createdVariants.push(createdVariant);
          }

          createdProducts.push({
            product: newProduct,
            variants: createdVariants,
          });
        }

        return createdProducts;
      });
    } catch (error) {
      console.error("Transaction failed:", error);
      throw new Error("Failed to create products and variants");
    }
  },
};
export default productService;
