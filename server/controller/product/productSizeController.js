import productSizeService from "../../services/product/productSizeService.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const productSizeController = {
  async getProductSize(request, response) {
    try {
      const result = await productSizeService.getProductSize(request.query);
      return response.status(200).json({
        success: true,
        message: "Product size fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting ProductSize: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },
  async getProductSizeById(request, response) {
    const { id } = request.params;
    try {
      const result = await productSizeService.getProductSizeById(id);
      return response.status(200).json({
        success: true,
        message: "Product size fetched successfully by id",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting ProductSize: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async createProductSize(request, response) {
    const { label, unit } = request.body;

    try {
      const result = await productSizeService.createProductSize({
        label,
        unit,
      });
      return response.status(200).json({
        success: true,
        message: "Product size created successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in creating ProductSize: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async updateProductSize(request, response) {
    const { id } = request.params;
    const { label, unit } = request.body;

    try {
      const result = await productSizeService.updateProductSize({
        id,
        label,
        unit,
      });
      return response.status(200).json({
        success: true,
        message: "Product size updated successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in Updating ProductSize: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async deleteProductSize(request, response) {
    const { id } = request.params;

    try {
      const result = await productSizeService.deleteProductSize(id);
      return response.status(200).json({
        success: true,
        message: "Product size deleted successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in deleting ProductSize: ${error}`);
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

export default productSizeController;
