import productVariantService from "../../services/productVariant/productVariantService.js";
import { successResponse } from "../../utils/responseHandler.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";
import { uploadFilesToS3 } from "../../middleware/aws.file.stream.js";

const productVariantController = {
  async getProductVariant(request, response) {
    try {
      const result = await productVariantService.getProductVariant(
        request.query
      );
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

      return response.json({
        statusCode: error.statusCode,
        message: error.message,
        success: false,
        code: error.code,
      });
    }
  },

  async createProductVariant(req, res) {
    try {
      const {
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
        gst,
        isFeatured,
        isNewArrival,
        newArrivalUntil,
        returnPolicyText,
      } = req.body;

      const result = await productVariantService.createProductVariant({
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
        gst,
        isFeatured,
        isNewArrival,
        newArrivalUntil,
        returnPolicyText,
      });

      return res.status(result.status).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      console.error("Error creating product variant:", error);
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Something went wrong while creating variant",
      });
    }
  },

  async updateProductVariant(request, response) {
    const { id } = request.params;
    const {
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
      gst,
      returnPolicyText,
      isFeatured,
      isNewArrival,
      newArrivalUntil,
    } = request.body;
    console.log("body=>", request.body);
    try {
      const result = await productVariantService.updateProductVariant({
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
        stock,
        gst,
        isFeatured,
        isNewArrival,
        newArrivalUntil,
        returnPolicyText,
      });

      return successResponse(response, 200, "Product Variant updated", result);
    } catch (error) {
      console.error(`Error in Updating ProductVariant: ${error}`);
      // const prismaError = handlePrismaError(error);
      return response.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Something went wrong while creating variant",
      });
    }
  },

  async deleteProductVariant(request, response) {
    const { id } = request.params;

    try {
      const result = await productVariantService.deleteProductVariant(id);

      return response.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      console.error(`Error in deleting ProductVariant:`, error);

      return response.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Internal Server Error",
        statusCode: error.statusCode || 500,
      });
    }
  },

  async toggleProductVariant(request, response) {
    const { id } = request.params;

    try {
      const result =
        await productVariantService.activeInactiveProductVariant(id);

      return response.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      console.error(`Error in deleting ProductVariant:`, error);

      return response.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Internal Server Error",
        statusCode: error.statusCode || 500,
      });
    }
  },

  async featuredProductVariant(request, response) {
    const { id } = request.params;

    try {
      const result = await productVariantService.featuredProductVariant(id);

      return response.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      console.error(`Error in deleting ProductVariant:`, error);

      return response.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Internal Server Error",
        statusCode: error.statusCode || 500,
      });
    }
  },

  async newArrivalProductVariant(request, response) {
    const { id } = request.params;

    try {
      const result = await productVariantService.newArrivalProductVariant(id);

      return response.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      console.error(`Error in deleting ProductVariant:`, error);

      return response.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Internal Server Error",
        statusCode: error.statusCode || 500,
      });
    }
  },

  //remove product variant image.........................
  async removeProductVariantImage(request, response) {
    const { id } = request.params;

    try {
      const result = await productVariantService.removeProductVariantImage(id);

      return response.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      console.error(`Error in deleting ProductVariant:`, error);

      return response.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Internal Server Error",
        statusCode: error.statusCode || 500,
      });
    }
  },

  //add product variant image..................................
  async addProductVariantImage(request, response) {
    const { id } = request.params;
    try {
      const uploaded = request.files
        ? await uploadFilesToS3(request.files)
        : [];

      console.log("uploaded=", uploaded);

      const images = uploaded.map((f) => f.url);

      const result = await productVariantService.addProductVariantImage(
        id,
        images
      );

      return response.status(200).json({
        success: true,
        message: result.message,
        data: result.data,
      });
    } catch (error) {
      console.error(`Error in deleting ProductVariant:`, error);

      return response.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Internal Server Error",
        statusCode: error.statusCode || 500,
      });
    }
  },
};
export default productVariantController;
