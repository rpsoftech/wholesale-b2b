import prisma from "../../config/prismaClient.js";

const globalDiscountService = {
  async createGlobalDiscountService(data) {
    try {
      const {
        title,
        description,
        discountType,
        discountValue,
        validFrom,
        validTo,
      } = data;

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

      if (validFrom && validTo && new Date(validFrom) >= new Date(validTo)) {
        throw {
          statusCode: 400,
          message: "Valid from date must be before valid to date",
        };
      }

      //find unique & validate.............................
      const findDiscount = await prisma.globalDiscount.findFirst({
        where: {
          title,
        },
      });

      if (findDiscount) {
        throw new Error("Discount is already created!");
      }

      return await prisma.globalDiscount.create({
        data: {
          title,
          description,
          discountType,
          discountValue,
          validFrom: validFrom ? validFrom : null,
          validTo: validTo ? validTo : null,
        },
      });
    } catch (error) {
      console.log(error);
      throw new Error(
        "Something went wrong while creating discount: " + error.message
      );
    }
  },

  async getAllGlobalDiscountsService() {
    try {
      // Validate database connection
      if (!prisma) {
        throw { statusCode: 500, message: "Database connection error" };
      }

      const discounts = await prisma.globalDiscount.findMany({
        include: {
          ProductVariant: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      // Validate that discounts were retrieved successfully
      if (!discounts) {
        throw { statusCode: 404, message: "Unable to retrieve discounts" };
      }

      return discounts;
    } catch (error) {
      throw error;
    }
  },

  async getGlobalDiscountByIdService(id) {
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

      const discount = await prisma.globalDiscount.findUnique({
        where: { id },
        include: {
          ProductVariant: true,
        },
      });

      if (!discount) throw { statusCode: 404, message: "Discount not found" };
      return discount;
    } catch (error) {
      throw error;
    }
  },

  async updateGlobalDiscountService(id, data) {
    try {
      const {
        title,
        description,
        discountType,
        discountValue,
        validFrom,
        validTo,
      } = data;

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

      // Validate dates if being updated
      if (validFrom && validTo && new Date(validFrom) >= new Date(validTo)) {
        throw {
          statusCode: 400,
          message: "Valid from date must be before valid to date",
        };
      }

      const existing = await prisma.globalDiscount.findUnique({
        where: { id },
      });
      if (!existing) throw { statusCode: 404, message: "Discount not found" };

      return await prisma.globalDiscount.update({
        where: { id },
        data: {
          title,
          description,
          discountType,
          discountValue,
          validFrom: validFrom ? new Date(validFrom) : null,
          validTo: validTo ? new Date(validTo) : null,
        },
      });
    } catch (error) {
      throw error;
    }
  },

  async deleteGlobalDiscountService(id) {
    try {
      // Validate id is provided
      if (!id) {
        throw { statusCode: 400, message: "Discount ID is required" };
      }

      // Validate id format
      if (typeof id !== "string" || id.trim() === "") {
        throw { statusCode: 400, message: "Invalid discount ID format" };
      }

      const existing = await prisma.globalDiscount.findUnique({
        where: { id },
      });
      if (!existing) throw { statusCode: 404, message: "Discount not found" };

      // Disconnect all variants first
      await prisma.productVariant.updateMany({
        where: { globalDiscountId: id },
        data: { globalDiscountId: null },
      });

      return await prisma.globalDiscount.delete({ where: { id } });
    } catch (error) {
      throw error;
    }
  },
};

export default globalDiscountService;
