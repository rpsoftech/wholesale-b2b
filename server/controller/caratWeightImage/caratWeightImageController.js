import { successResponse } from "../../utils/responseHandler.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";
import caratWeightImageService from "../../services/caratWeightImage/caratWeightImageService.js";
import { uploadFilesToS3 } from "../../middleware/aws.file.stream.js";

const caratWeightImageController = {
  // Get carat weight image (Admin)
  async getCaratWeightImage(request, response) {
    try {
      const result = await caratWeightImageService.getCaratWeightImage();
      return successResponse(
        response,
        200,
        "Carat weight image fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in fetching carat weight image: ${error}`);
      return response.json({
        statusCode: error.statusCode,
        message: error.message,
        success: false,
        code: error.code,
      });
    }
  },

  // Get public carat weight image
  async getPublicCaratWeightImage(request, response) {
    try {
      const result = await caratWeightImageService.getPublicCaratWeightImage();
      return successResponse(
        response,
        200,
        "Public carat weight image fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in fetching public carat weight image: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  // Update carat weight image
  async updateCaratWeightImage(request, response) {
    const {
      name1,
      name2,
      name3,
      name4,
      name5
    } = request.body;

    const fileUrls = request.files && (await uploadFilesToS3(request.files));

    // Helper function to find files by fieldname
    const findFileUrl = (fieldname) => {
      const file = fileUrls?.find((file) => file.fieldname === fieldname);
      return file?.url || undefined;
    };

    try {
      const result = await caratWeightImageService.updateCaratWeightImage({
        name1,
        imageUrl1: findFileUrl("imageUrl1"),
        name2,
        imageUrl2: findFileUrl("imageUrl2"),
        name3,
        imageUrl3: findFileUrl("imageUrl3"),
        name4,
        imageUrl4: findFileUrl("imageUrl4"),
        name5,
        imageUrl5: findFileUrl("imageUrl5"),
      });

      return successResponse(
        response,
        200,
        "Carat weight image updated successfully",
        result
      );
    } catch (error) {
      console.error(`Error in updating carat weight image: ${error}`);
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

export default caratWeightImageController;