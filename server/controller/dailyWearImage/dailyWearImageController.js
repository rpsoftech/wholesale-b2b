import { successResponse } from "../../utils/responseHandler.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";
import dailyWearImageService from "../../services/dailyWearImage/dailyWearImageService.js";
import { uploadFilesToS3 } from "../../middleware/aws.file.stream.js";

const dailyWearImageController = {
  // Get daily wear image (Admin)
  async getDailyWearImage(request, response) {
    try {
      const result = await dailyWearImageService.getDailyWearImage();
      return successResponse(
        response,
        200,
        "Daily wear image fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in fetching daily wear image: ${error}`);
      return response.json({
        statusCode: error.statusCode,
        message: error.message,
        success: false,
        code: error.code,
      });
    }
  },

  // Get public daily wear image
  async getPublicDailyWearImage(request, response) {
    try {
      const result = await dailyWearImageService.getPublicDailyWearImage();
      return successResponse(
        response,
        200,
        "Public daily wear image fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in fetching public daily wear image: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  // Update daily wear image
  async updateDailyWearImage(request, response) {
    const {
      name1,
      name2,
      name3,
      name4
    } = request.body;

    const fileUrls = request.files && (await uploadFilesToS3(request.files));

    // Helper function to find files by fieldname
    const findFileUrl = (fieldname) => {
      const file = fileUrls?.find((file) => file.fieldname === fieldname);
      return file?.url || undefined;
    };

    try {
      const result = await dailyWearImageService.updateDailyWearImage({
        name1,
        imageUrl1: findFileUrl("imageUrl1"),
        name2,
        imageUrl2: findFileUrl("imageUrl2"),
        name3,
        imageUrl3: findFileUrl("imageUrl3"),
        name4,
        imageUrl4: findFileUrl("imageUrl4"),
      });

      return successResponse(
        response,
        200,
        "Daily wear image updated successfully",
        result
      );
    } catch (error) {
      console.error(`Error in updating daily wear image: ${error}`);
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

export default dailyWearImageController;