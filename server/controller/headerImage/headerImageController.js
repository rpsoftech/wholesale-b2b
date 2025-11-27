import { successResponse } from "../../utils/responseHandler.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";
import headerImageService from "../../services/headerImage/headerImageService.js";
import { uploadFilesToS3 } from "../../middleware/aws.file.stream.js";

const headerImageController = {
  // Get header image (Admin)
  async getHeaderImage(request, response) {
    try {
      const result = await headerImageService.getHeaderImage();
      return successResponse(
        response,
        200,
        "Header image fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in fetching header image: ${error}`);
      return response.json({
        statusCode: error.statusCode,
        message: error.message,
        success: false,
        code: error.code,
      });
    }
  },

  // Get public header image
  async getPublicHeaderImage(request, response) {
    try {
      const result = await headerImageService.getPublicHeaderImage();
      return successResponse(
        response,
        200,
        "Public header image fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in fetching public header image: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  // Update header image
  async updateHeaderImage(request, response) {
    const {
      name1,
      name2,
      name3,
      name4,
      name5,
      name6
    } = request.body;

    const fileUrls = request.files && (await uploadFilesToS3(request.files));

    // Helper function to find files by fieldname
    const findFileUrl = (fieldname) => {
      const file = fileUrls.find((file) => file.fieldname === fieldname);
      return file?.url || undefined;
    };

    try {
      const result = await headerImageService.updateHeaderImage({
        name1,
        image1Url1: findFileUrl("image1Url1"),
        image1Url2: findFileUrl("image1Url2"),
        name2,
        image2Url1: findFileUrl("image2Url1"),
        image2Url2: findFileUrl("image2Url2"),
        name3,
        image3Url1: findFileUrl("image3Url1"),
        image3Url2: findFileUrl("image3Url2"),
        name4,
        image4Url1: findFileUrl("image4Url1"),
        image4Url2: findFileUrl("image4Url2"),
        name5,
        image5Url1: findFileUrl("image5Url1"),
        image5Url2: findFileUrl("image5Url2"),
        name6,
        image6Url1: findFileUrl("image6Url1"),
        image6Url2: findFileUrl("image6Url2"),
      });

      return successResponse(
        response,
        200,
        "Header image updated successfully",
        result
      );
    } catch (error) {
      console.error(`Error in updating header image: ${error}`);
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

export default headerImageController;