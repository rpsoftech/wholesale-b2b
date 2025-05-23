import couponService from "../../services/coupon/couponService.js";
import { successResponse } from "../../utils/responseHandler.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const couponController = {
  async createCoupon(request, response) {
    const { code, discountValue, validFrom, validTo, discountType } =
      request.body;

    try {
      const result = await couponService.createCoupon({
        code,
        discountValue,
        discountType,
        validFrom,
        validTo,
      });
      return successResponse(
        response,
        201,
        "coupon created Successfully",
        result
      );
    } catch (error) {
      console.error(`Error in Creating Coupon: ${error}`);

      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async getCoupon(request, response) {
    try {
      const result = await couponService.getCoupon();
      return successResponse(
        response,
        200,
        "Coupones fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in getting coupon: ${error}`);

      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async getCouponById(request, response) {
    const { id } = request.params;
    try {
      const result = await couponService.getCouponById(id);
      return successResponse(
        response,
        200,
        "Coupones fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in getting couponById: ${error}`);

      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async deleteCoupon(request, response) {
    const { id } = request.params;
    try {
      const result = await couponService.deleteCoupon(id);
      return successResponse(
        response,
        200,
        "Coupones Deleted successfully",
        result
      );
    } catch (error) {
      console.error(`Error in deleting coupon: ${error}`);

      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async updateCoupon(request, response) {
    const { id } = request.params;
    const { code, discountValue, discountType, validFrom, validTo } =
      request.body;
    try {
      const result = await couponService.updateCoupon({
        id,
        code,
        discountValue,
        discountType,
        validFrom,
        validTo,
      });
      return successResponse(
        response,
        201,
        "coupon updated Successfully",
        result
      );
    } catch (error) {
      console.error(`Error in updating coupon: ${error}`);

      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },
};

export default couponController;
