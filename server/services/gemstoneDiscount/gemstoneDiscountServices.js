import prisma from "../../config/prismaClient.js";
import { calculateFinalProductCost } from "../../helper/productPriceCalculation.js";
import { paginate } from "../../utils/pagination.js";
import { RedisService } from "../../utils/redisService.js";

const MODEL_NAME = "product";

const gemstoneDiscountService = {
  async createGemstoneDiscountService(data) {
    try {
      const { title, description, discountType, discountValue } = data;

      if (discountType !== "PERCENTAGE" && discountType !== "FIXED") {
        throw {
          statusCode: 400,
          message: "Please discount value enter FIXED/PERCENTAGE",
        };
      }

      if (!title || !discountType) {
        throw { statusCode: 400, message: "Missing required fields" };
      }

      if (!discountValue || discountValue <= 0) {
        throw {
          statusCode: 400,
          message: "Discount value must be greater than 0",
        };
      }

      if (discountType === "PERCENTAGE" && discountValue > 100) {
        throw {
          statusCode: 400,
          message: "Percentage discount cannot exceed 100%",
        };
      }

      //find unique & validate
      const findDiscount = await prisma.gemstoneDiscount.findFirst({
        where: {
          title,
        },
      });

      if (findDiscount) {
        throw new Error("Discount is already created!");
      }

      return await prisma.gemstoneDiscount.create({
        data: {
          title,
          description,
          discountType,
          discountValue,
        },
      });
    } catch (error) {
      console.log(error);
      throw new Error(
        "Something went wrong while creating discount: " + error.message
      );
    }
  },

  async getAllGemstoneDiscountsService(query) {
    const { search, discountType } = query;
    try {
      let whereFilter = {};
      // Validate database connection
      if (!prisma) {
        throw { statusCode: 500, message: "Database connection error" };
      }
      //searching
      if (search !== "" && search !== undefined && search !== null) {
        whereFilter = {
          ...whereFilter,
          OR: [
            {
              title: {
                contains: search,
                mode: "insensitive",
              },
            },
          ],
        };
      }

      //filter by discountType
      if (discountType === "FIXED" || discountType === "PERCENTAGE") {
        whereFilter = {
          ...whereFilter,
          discountType,
        };
      }

      const totalCount = await prisma.gemstoneDiscount.count({
        where: { ...whereFilter },
      });

      const { page, limit, skip, totalPages, currentPage } = paginate(
        query,
        totalCount
      );

      const discounts = await prisma.gemstoneDiscount.findMany({
        where: whereFilter,
        skip,
        take: limit,
        include: {
          ProductVariant: {
            include: {
              gemstoneVariant: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      // Validate that discounts were retrieved successfully
      if (!discounts) {
        throw { statusCode: 404, message: "Unable to retrieve discounts" };
      }

      return {
        discounts,
        pagination: {
          page,
          totalPages,
          currentPage,
          totalCount,
          limit,
        },
      };
    } catch (error) {
      throw new Error("Something went wrong fetching " + error.message);
    }
  },

  async getGemstoneDiscountByIdService(id) {
    try {
      // Validate id is provided
      if (!id) {
        throw { statusCode: 400, message: "Discount ID is required" };
      }

      // Validate id format
      if (typeof id !== "string" || id.trim() === "") {
        throw { statusCode: 400, message: "Invalid discount ID format" };
      }

      // Validate database connection
      if (!prisma) {
        throw { statusCode: 500, message: "Database connection error" };
      }

      const discount = await prisma.gemstoneDiscount.findUnique({
        where: { id },
        include: {
          ProductVariant: {
            include: {
              gemstoneVariant: true,
            },
          },
        },
      });

      if (!discount) throw { statusCode: 404, message: "Discount not found" };
      return discount;
    } catch (error) {
      throw error;
    }
  },

  async updateGemstoneDiscountService(id, data) {
    try {
      const { title, description, discountType, discountValue } = data;

      // Validate discount type
      if (
        discountType &&
        discountType !== "PERCENTAGE" &&
        discountType !== "FIXED"
      ) {
        throw {
          statusCode: 400,
          message: "Please discount value enter FIXED/PERCENTAGE",
        };
      }

      // Validate required fields if being updated
      if (discountType && !title) {
        throw { statusCode: 400, message: "Missing required fields" };
      }

      // Validate discount value if being updated
      if (discountValue !== undefined) {
        if (discountValue <= 0) {
          throw {
            statusCode: 400,
            message: "Discount value must be greater than 0",
          };
        }

        if (discountType === "PERCENTAGE" && discountValue > 100) {
          throw {
            statusCode: 400,
            message: "Percentage discount cannot exceed 100%",
          };
        }
      }

      const existingDiscount = await prisma.gemstoneDiscount.findUnique({
        where: { id },
        include: {
          ProductVariant: {
            include: {
              gemstoneVariant: true,
              GlobalDiscount: true,
              metalVariant: {
                include: {
                  metalType: true,
                },
              },
              MakingChargeWeightRange: true,
            },
          },
        },
      });

      if (!existingDiscount) {
        throw { statusCode: 404, message: "Discount not found" };
      }

      const updatedDiscount = await prisma.gemstoneDiscount.update({
        where: { id },
        data: {
          title,
          description,
          discountType,
          discountValue,
        },
      });

      const discountChanged =
        discountValue !== existingDiscount.discountValue ||
        discountType !== existingDiscount.discountType;

      if (!discountChanged) {
        return updatedDiscount;
      }

      const affectedVariants = existingDiscount.ProductVariant;

      if (affectedVariants.length > 0) {
        await Promise.all(
          affectedVariants.map(async (variant) => {
            if (!variant.gemstoneVariant) {
              return;
            }

            try {
              // Store current price as previous price
              const previousPrice = variant.finalPrice || 0;

              // Calculate final price with updated discount using helper
              const calculatedCost = calculateFinalProductCost(
                variant,
                variant.metalVariant,
                variant.gemstoneVariant,
                variant.MakingChargeWeightRange,
                updatedDiscount,
                variant.GlobalDiscount // Pass updated discount and global discount to helper
              );

              // Ensure price doesn't go below 0
              const discountedPrice = Math.max(0, calculatedCost.finalWithGst);

              return prisma.productVariant.update({
                where: { id: variant.id },
                data: {
                  gemstoneDiscountId: updatedDiscount.id,
                  previousPrice: Math.round(previousPrice),
                  finalPrice: Math.round(discountedPrice),
                },
              });
            } catch (error) {
              console.error(`Error updating variant ${variant.id}:`, error);
              // Continue with other variants even if one fails
              return null;
            }
          })
        );
      }

      await RedisService.invalidateModel(MODEL_NAME);

      return updatedDiscount;
    } catch (error) {
      throw error;
    }
  },

  async deleteGemstoneDiscountService(id) {
    try {
      // Validate id is provided
      if (!id) {
        throw { statusCode: 400, message: "Discount ID is required" };
      }

      // Validate id format
      if (typeof id !== "string" || id.trim() === "") {
        throw { statusCode: 400, message: "Invalid discount ID format" };
      }

      const existing = await prisma.gemstoneDiscount.findUnique({
        where: { id },
      });
      if (!existing) throw { statusCode: 404, message: "Discount not found" };

      // Disconnect all variants first
      await prisma.productVariant.updateMany({
        where: { gemstoneDiscountId: id },
        data: { gemstoneDiscountId: null },
      });

      await RedisService.invalidateModel(MODEL_NAME);

      return await prisma.gemstoneDiscount.delete({ where: { id } });
    } catch (error) {
      throw error;
    }
  },

  async applyDiscountToMultipleVariants(discountId, variantIds = []) {
    if (!variantIds.length) {
      throw { statusCode: 400, message: "No variant IDs provided." };
    }
    console.log("discountId =>>", discountId);
    console.log("variantIds =>>", variantIds);

    const discount = await prisma.gemstoneDiscount.findUnique({
      where: { id: discountId },
    });

    if (!discount) {
      throw { statusCode: 404, message: "Discount not found." };
    }

    const variants = await prisma.productVariant.findMany({
      where: {
        id: { in: variantIds },
        isActive: true,
      },
      include: {
        gemstoneVariant: true,
        GlobalDiscount: true,
        metalVariant: {
          include: {
            metalType: true,
          },
        },
        MakingChargeWeightRange: true,
      },
    });

    const results = [];
    for (const variant of variants) {
      if (!variant.gemstoneVariant) {
        results.push({
          variantId: variant.id,
          status: "not a gemstone variant",
        });
        continue;
      }

      if (variant.gemstoneDiscountId === discountId) {
        results.push({ variantId: variant.id, status: "already applied" });
        continue;
      }

      if (variant.gemstoneDiscountId) {
        results.push({
          variantId: variant.id,
          status: "other discount already applied",
        });
        continue;
      }

      try {
        // Store current price as previous price
        const previousPrice = variant.finalPrice || 0;

        // Calculate final price with discount using helper
        const calculatedCost = calculateFinalProductCost(
          variant,
          variant.metalVariant,
          variant.gemstoneVariant,
          variant.MakingChargeWeightRange,
          discount, // Pass discount to helper
          variant.GlobalDiscount // No global discount in this context
        );
        console.log("calculatedCost=>", calculatedCost);

        // Ensure price doesn't go below 0
        const discountedPrice = Math.max(0, calculatedCost.finalWithGst);

        const updated = await prisma.productVariant.update({
          where: { id: variant.id },
          data: {
            gemstoneDiscountId: discountId,
            previousPrice: Math.round(previousPrice),
            finalPrice: Math.round(discountedPrice),
          },
        });

        console.log("updated=>", updated);

        await RedisService.invalidateModel(MODEL_NAME);

        results.push({
          variantId: variant.id,
          status: "discount applied",
          previousPrice: Math.round(previousPrice),
          newPrice: Math.round(discountedPrice),
          discountAmount: calculatedCost.gemstoneDiscountAmount,
          savings: Math.round(previousPrice - discountedPrice),
        });
      } catch (error) {
        results.push({
          variantId: variant.id,
          status: "error",
          error: error.message,
        });
      }
    }

    return results;
  },

  // remove discount service
  async removeDiscountFromVariants(variantIds = []) {
    if (!variantIds.length) {
      throw { statusCode: 400, message: "No variant IDs provided." };
    }

    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds }, isActive: true },
      include: {
        gemstoneVariant: true,
        metalVariant: {
          include: {
            metalType: true,
          },
        },
        MakingChargeWeightRange: true,
        GlobalDiscount: true,
      },
    });

    const results = [];

    for (const variant of variants) {
      if (!variant.gemstoneDiscountId) {
        results.push({
          variantId: variant.id,
          status: "no discount to remove",
        });
        continue;
      }

      if (!variant.gemstoneVariant) {
        results.push({
          variantId: variant.id,
          status: "not a gemstone variant",
        });
        continue;
      }

      try {
        // Calculate final price WITHOUT discount using the same helper
        const calculatedCost = calculateFinalProductCost(
          variant,
          variant.metalVariant,
          variant.gemstoneVariant,
          variant.MakingChargeWeightRange,
          null,
          variant.GlobalDiscount
        );

        const updated = await prisma.productVariant.update({
          where: { id: variant.id },
          data: {
            gemstoneDiscountId: null,
            finalPrice: Math.round(calculatedCost.finalWithGst),
            previousPrice: null, // Clear previous price since we're removing discount
          },
        });

        results.push({
          variantId: variant.id,
          status: "discount removed",
          newPrice: Math.round(calculatedCost.finalWithGst),
        });
      } catch (error) {
        results.push({
          variantId: variant.id,
          status: "error",
          error: error.message,
        });
      }
    }

    return results;
  },
};

export default gemstoneDiscountService;
