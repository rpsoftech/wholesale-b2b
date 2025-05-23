import productVariantService from "../../services/productVariant/productVariantService.js";
import { successResponse } from "../../utils/responseHandler.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const productVariantController = {
  async getProductVariant(request, response) {
    try {
      const result = await productVariantService.getProductVariant();
      return response.status(200).json({
        success: true,
        message: "ProductVariant fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting ProductVariant: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async getProductVariantById(request, response) {
    const { id } = request.params;

    try {
      const result = await productVariantService.getProductVariantById(id);
      response.status(200).json({
        success: true,
        message: "Product variant by id fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting ProductVariant: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async createProductVariant(request, response) {
    const {
      slug,
      metalVariantId,
      gemstoneVariantId,
      globalMakingChargesId,
      metalWeightInGram,
      gemstoneWeightInCarat,
      productSizeId,
      productId,
      occasionId,
      sellingPrice,
      stock,
    } = request.body;

    try {
      const result = await productVariantService.createProductVariant({
        slug,
        metalVariantId,
        gemstoneVariantId,
        globalMakingChargesId,
        metalWeightInGram,
        gemstoneWeightInCarat,
        productSizeId,
        productId,
        occasionId,
        sellingPrice,
        stock,
      });

      return response.status(200).json({
        success: true,
        message: "Metal Variant Created Successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in Creating ProductVariant: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async updateProductVariant(request, response) {
    const { id } = request.params;
    const {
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
    } = request.body;

    try {
      const result = await productVariantService.updateProductVariant({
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
      });

      return successResponse(response, 201, "Product Variant updated", result);
    } catch (error) {
      console.error(`Error in Updating ProductVariant: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async deleteProductVariant(request, response) {
    const { id } = request.params;
    try {
      const result = await productVariantService.deleteProductVariant(id);
      response.status(200).json({
        success: true,
        message: "Product variant by id deleted successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in deleting ProductVariant: ${error}`);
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
export default productVariantController;
