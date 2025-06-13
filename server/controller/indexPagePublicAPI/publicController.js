import publicService from "../../services/indexPagePublicAPI/publicService.js";
import { successResponse } from "../../utils/responseHandler.js";

const publicController = {
  async fetchIndexPageData(request, response) {
    try {
      const result = await publicService.getPublicIndexData(request.query);
      return successResponse(
        response,
        200,
        "collection fetched successfully",
        result
      );
    } catch (error) {
      console.error(`Error in FetchingCollection ${error}`);
      return response.json({
        statusCode: error.statusCode,
        message: error.message,
        success: false,
        code: error.code,
      });
    }
  },
};

export default publicController;
