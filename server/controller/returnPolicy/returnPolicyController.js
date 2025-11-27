import returnPolicyService from "../../services/returnPolicy/returnPolicyService.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const returnPolicyController = {
  async getReturnPolicy(request, response) {
    try {
      const result = await returnPolicyService.getReturnPolicy(request.query);
      return response.status(200).json({
        message: "Return policy fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting return policy: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async getReturnPolicyById(request, response) {
    const { id } = request.params;
    try {
      const result = await returnPolicyService.getReturnPolicyById(id);
      return response.status(200).json({
        message: "Return policy fetched successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in getting return policy: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async createReturnPolicy(request, response) {
    const { title, content } = request.body;
    try {
      const result = await returnPolicyService.createReturnPolicy({
        title,
        content,
      });
      return response.status(200).json({
        message: "Return policy created successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in creating return policy: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async updateReturnPolicy(request, response) {
    const { id } = request.params;
    const { title, content } = request.body;
    try {
      const result = await returnPolicyService.updateReturnPolicy({
        id,
        title,
        content,
      });
      return response.status(200).json({
        message: "Return policy updated successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in updating return policy: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async deleteReturnPolicy(request, response) {
    const { id } = request.params;
    try {
      const result = await returnPolicyService.deleteReturnPolicy(id);
      return response.status(200).json({
        message: "Return policy deleted successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in deleting return policy: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async toggleReturnPolicy(request, response) {
    const { id } = request.params;
    try {
      const result = await returnPolicyService.toggleReturnPolicy(id);
      return response.status(200).json({
        message: "Return policy status updated successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in updating return policy status: ${error}`);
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

export default returnPolicyController;