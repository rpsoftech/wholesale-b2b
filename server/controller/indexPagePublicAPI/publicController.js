import prisma from "../../config/prismaClient.js";
import publicService from "../../services/indexPagePublicAPI/publicService.js";
import { parseExcelToDeliveryServicePayload } from "../../utils/excelParser.js";
import { successResponse } from "../../utils/responseHandler.js";
import fs from "fs";

const publicController = {
  async fetchIndexPageData(request, response) {
    try {
      const result = await publicService.getPublicIndexData(request.query);
      return successResponse(
        response,
        200,
        "Data fetched successfully",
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
  //product page data filter jewellery type, style, shape, gold color, shape diamond color...................
  async fetchFilterData(request, response) {
    try {
      const result = await publicService.fetchFilterData(request.query);

      return successResponse(response, 200, "fetched successfully", result);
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

  async fetchProductStylesByJewelryType(request, response) {
    try {
      const { jewelryTypeSlug } = request.params;
      const result =
        await publicService.fetchProductStylesByJewelryType(jewelryTypeSlug);
      return successResponse(response, 200, "fetched successfully", result);
    } catch (error) {
      console.error(`Error in fetchProductStylesByJewelryType ${error}`);
      return errorResponse(response, error.statusCode || 500, error.message);
    }
  },


   async bulkUploadDeliveryServiceAreas(req, res) {
    const filePath = req?.file?.path;

    // if (!filePath) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Excel file is required",
    //   });
    // }

    try {
      // Parse Excel file
      const serviceAreasPayload = parseExcelToDeliveryServicePayload(filePath);
      
      

      if (serviceAreasPayload.length === 0) {
        // Delete file if no data found
        fs.unlinkSync(filePath);
        return res.status(400).json({
          success: false,
          message: "No valid data found in the Excel file",
        });
      }

      // Process the data
      const result = await publicService.bulkCreateDeliveryServiceAreas(serviceAreasPayload);


      // Delete file after processing
      fs.unlinkSync(filePath);

      res.status(201).json({
        success: true,
        message: "Delivery service areas uploaded successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Error in bulk upload delivery service areas: ${error}`);

      // Clean up file in case of error
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(500).json({
        success: false,
        message: error.message || "An error occurred during the upload process",
        errorDetails: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      });
    }
  },

  async getDeliveryServiceAreas(req, res) {
    try {
      const filters = {
        pincode: req.query.pincode,
        city: req.query.city,
        state: req.query.state,
        region: req.query.region,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 50,
      };

      const result = await publicService.getDeliveryServiceAreas(filters);

      res.status(200).json({
        success: true,
        message: "Delivery service areas retrieved successfully",
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      console.error(`Error fetching delivery service areas: ${error}`);
      
      res.status(500).json({
        success: false,
        message: error.message || "An error occurred while fetching delivery service areas",
      });
    }
  },

  async checkServiceAvailability(req, res) {
    try {
      const { pincode } = req.params;

      if (!pincode) {
        return res.status(400).json({
          success: false,
          message: "Pincode is required",
        });
      }

      const serviceArea = await prisma.deliveryServiceArea.findUnique({
        where: { deliveryPincode: pincode },
      });

      if (!serviceArea) {
        return res.status(200).json({
          success: false,
          message: "Service not available for this pincode",
          data: null,
        });
      }

      res.status(200).json({
        success: true,
        message: "Service availability checked successfully",
        data: serviceArea,
      });
    } catch (error) {
      console.error(`Error checking service availability: ${error}`);
      
      res.status(500).json({
        success: false,
        message: error.message || "An error occurred while checking service availability",
      });
    }
  },
};

export default publicController;
