import { successResponse } from "../../utils/responseHandler.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";
import { uploadFilesToS3 } from "../../middleware/aws.file.stream.js";
import announcementBannerService from "../../services/announcementBanner/announcementBannerService.js";

const announcementBannerController = {
  // Get announcement banner (Admin)
  async getAnnouncementBanner(request, response) {
    try {
      const result = await announcementBannerService.getAnnouncementBanner();
      return successResponse(
        response,
        200,
        "Announcement banner fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in fetching announcement banner: ${error}`);
      return response.json({
        statusCode: error.statusCode,
        message: error.message,
        success: false,
        code: error.code,
      });
    }
  },

  // Get public announcement banner (active only)
  async getPublicAnnouncementBanner(request, response) {
    try {
      const result = await announcementBannerService.getPublicAnnouncementBanner();
      return successResponse(
        response,
        200,
        "Public announcement banner fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in fetching public announcement banner: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  // Update announcement banner
  async updateAnnouncementBanner(request, response) {
    const { title, content, redirectUrl } = request.body;

    const fileUrls = request.files && (await uploadFilesToS3(request.files));

    const desktopImg =
      fileUrls.find((file) => file.fieldname === "desktopImg") || "";
    const mobileImg =
      fileUrls.find((file) => file.fieldname === "mobileImg") || "";

    try {
      const result = await announcementBannerService.updateAnnouncementBanner({
        imageDesktopUrl: desktopImg?.url,
        imageMobileUrl: mobileImg?.url,
        redirectUrl,
        title,
        content,
      });

      return successResponse(
        response,
        200,
        "Announcement banner updated successfully",
        result
      );
    } catch (error) {
      console.error(`Error in updating announcement banner: ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  // Toggle announcement banner active/inactive
  async toggleAnnouncementBanner(request, response) {
    try {
      const result = await announcementBannerService.toggleAnnouncementBanner();
      return successResponse(
        response,
        200,
        "Announcement banner status toggled successfully",
        result
      );
    } catch (error) {
      console.error(`Error in toggling announcement banner status: ${error}`);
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

export default announcementBannerController;