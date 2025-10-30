import { uploadFilesToS3 } from "../../middleware/aws.file.stream.js";
import customizationRequestService from "../../services/customizationRequest/customizationRequestService.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const customizationRequestController = {
  async getCustomizationRequests(request, response) {
    try {
      const result = await customizationRequestService.getCustomizationRequests(request.query);
      return response.status(200).json({
        success: true,
        message: "Customization requests fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting customization requests: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async getCustomizationRequestById(request, response) {
    const { id } = request.params;
    try {
      const result = await customizationRequestService.getCustomizationRequestById(id);
      return response.status(200).json({
        success: true,
        message: "Customization request fetched successfully by id",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting customization request: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async createCustomizationRequest(request, response) {
    const {
      name,
      phone,
      email,
      customJewelry,
      jewelryType,
      specifics,
      ringSize,
      diamondShape,
      diamondCaratWeight,
      metalType,
      metalColor,
      budget,
      designSpecifics,
      isProductRelated,
      nameOfProduct,
      designChanges,
      estimatedTime,
      expectations
    } = request.body;

    console.log("request.body",request.body);
    
    const files = request.files && (await uploadFilesToS3(request.files));
    const fileUrls = files ? files.map(file => file.url) : [];
    console.log("files",fileUrls);
    
    try {
      const result = await customizationRequestService.createCustomizationRequest({
        name,
        phone,
        email,
        customJewelry,
        jewelryType,
        specifics,
        ringSize,
        diamondShape,
        diamondCaratWeight,
        metalType,
        metalColor,
        budget: budget ? parseFloat(budget) : null,
        designSpecifics,
        isProductRelated: isProductRelated ? isProductRelated === 'true' : null,
        nameOfProduct,
        designChanges,
        fileUrls,
        estimatedTime,
        expectations
      });
      return response.status(200).json({
        success: true,
        message: "Customization request created successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in creating customization request: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async updateCustomizationRequest(request, response) {
    const { id } = request.params;
    const {
      name,
      phone,
      email,
      customJewelry,
      jewelryType,
      specifics,
      ringSize,
      diamondShape,
      diamondCaratWeight,
      metalType,
      metalColor,
      budget,
      designSpecifics,
      isProductRelated,
      nameOfProduct,
      designChanges,
      estimatedTime,
      expectations
    } = request.body;

    const files = request.files && (await uploadFilesToS3(request.files));
    const fileUrls = files ? files.map(file => file.url) : [];

    try {
      const result = await customizationRequestService.updateCustomizationRequest({
        id,
        name,
        phone,
        email,
        customJewelry,
        jewelryType,
        specifics,
        ringSize,
        diamondShape,
        diamondCaratWeight,
        metalType,
        metalColor,
        budget: budget ? parseFloat(budget) : null,
        designSpecifics,
        isProductRelated: isProductRelated ? isProductRelated === 'true' : null,
        nameOfProduct,
        designChanges,
        fileUrls,
        estimatedTime,
        expectations
      });
      return response.status(200).json({
        success: true,
        message: "Customization request updated successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in updating customization request: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async deleteCustomizationRequest(request, response) {
    const { id } = request.params;
    try {
      const result = await customizationRequestService.deleteCustomizationRequest(id);
      return response.status(200).json({
        success: true,
        message: "Customization request deleted successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in deleting customization request: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async updateCustomizationRequestStatus(request, response) {
    const { id } = request.params;
    const { status } = request.body;
    
    try {
      const result = await customizationRequestService.updateCustomizationRequestStatus(id, status);
      return response.status(200).json({
        success: true,
        message: "Customization request status updated successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in updating customization request status: ${error}`);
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

export default customizationRequestController;