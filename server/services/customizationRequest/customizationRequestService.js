import prisma from "../../config/prismaClient.js";
import { paginate } from "../../utils/pagination.js";

const customizationRequestService = {
  async getCustomizationRequests(query) {
    const { search, status, jewelryType } = query;
    let whereFilter = {};

    if (search !== undefined && search !== "") {
      whereFilter = {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            jewelryType: {
              contains: search,
              mode: "insensitive",
            },
          },
          {
            phone: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      };
    }

    if (status !== undefined && status !== "") {
      whereFilter = {
        ...whereFilter,
        status: status,
      };
    }

    if (jewelryType !== undefined && jewelryType !== "") {
      whereFilter = {
        ...whereFilter,
        jewelryType: jewelryType,
      };
    }

    const totalCount = await prisma.customizationRequest.count({
      where: whereFilter,
    });

    const { page, limit, skip, totalPages, currentPage } = paginate(
      query,
      totalCount
    );

    const result = await prisma.customizationRequest.findMany({
      where: whereFilter,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    if (!result) {
      throw {
        success: false,
        status: 404,
        message: "Customization requests not found",
      };
    }

    return {
      result,
      pagination: { page, limit, skip, totalPages, totalCount, currentPage },
    };
  },

  async getCustomizationRequestById(id) {
    if (!id) {
      throw { message: "Please provide customization request id" };
    }

    const existing = await prisma.customizationRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw {
        status: 404,
        message: "Customization request not found",
      };
    }

    return existing;
  },

  async createCustomizationRequest(data) {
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
      fileUrls,
      estimatedTime,
      expectations,
    } = data;

    // Basic validation for required fields
    if (!name || !email || !customJewelry) {
      throw {
        message:
          "Please provide all the required fields (name, email, customJewelry)",
      };
    }

    let formattedPhone = phone;
    if (phone) {
      // Remove any existing + and whitespace, then add +
      formattedPhone = "+" + phone.replace(/^\+|\s/g, "");
    }

    const result = await prisma.customizationRequest.create({
      data: {
        name,
        phone: formattedPhone,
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
        fileUrls,
        estimatedTime,
        expectations,
        status: "PENDING", // Default status
      },
    });

    return result;
  },

  async updateCustomizationRequest(data) {
    const {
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
      budget,
      designSpecifics,
      isProductRelated,
      nameOfProduct,
      designChanges,
      fileUrls,
      estimatedTime,
      expectations,
    } = data;

    if (!id) {
      throw {
        message: "Please provide customization request id",
      };
    }

    const existing = await prisma.customizationRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw {
        message: "Customization request not found",
      };
    }

    const result = await prisma.customizationRequest.update({
      where: { id },
      data: {
        name: name !== undefined ? name : existing.name,
        phone: phone !== undefined ? phone : existing.phone,
        email: email !== undefined ? email : existing.email,
        customJewelry:
          customJewelry !== undefined ? customJewelry : existing.customJewelry,
        jewelryType:
          jewelryType !== undefined ? jewelryType : existing.jewelryType,
        specifics: specifics !== undefined ? specifics : existing.specifics,
        ringSize: ringSize !== undefined ? ringSize : existing.ringSize,
        diamondShape:
          diamondShape !== undefined ? diamondShape : existing.diamondShape,
        diamondCaratWeight:
          diamondCaratWeight !== undefined
            ? diamondCaratWeight
            : existing.diamondCaratWeight,
        metalType: metalType !== undefined ? metalType : existing.metalType,
        metalColor: metalColor !== undefined ? metalColor : existing.metalColor,
        budget: budget !== undefined ? budget : existing.budget,
        designSpecifics:
          designSpecifics !== undefined
            ? designSpecifics
            : existing.designSpecifics,
        isProductRelated:
          isProductRelated !== undefined
            ? isProductRelated
            : existing.isProductRelated,
        nameOfProduct:
          nameOfProduct !== undefined ? nameOfProduct : existing.nameOfProduct,
        designChanges:
          designChanges !== undefined ? designChanges : existing.designChanges,
        fileUrls: fileUrls !== undefined ? fileUrls : existing.fileUrls,
        estimatedTime:
          estimatedTime !== undefined ? estimatedTime : existing.estimatedTime,
        expectations:
          expectations !== undefined ? expectations : existing.expectations,
      },
    });

    return result;
  },

  async deleteCustomizationRequest(id) {
    if (!id || typeof id !== "string") {
      throw {
        status: 404,
        message: "Please provide the required fields",
      };
    }

    const existing = await prisma.customizationRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw {
        message: "Customization request not found",
      };
    }

    const result = await prisma.customizationRequest.delete({
      where: { id },
    });

    return result;
  },

  async updateCustomizationRequestStatus(id, status) {
    if (!id || !status) {
      throw {
        status: 404,
        message: "Please provide the required fields (id and status)",
      };
    }

    // Validate status
    const validStatuses = [
      "PENDING",
      "REVIEWED",
      "IN_PROGRESS",
      "COMPLETED",
      "REJECTED",
    ];
    if (!validStatuses.includes(status)) {
      throw {
        status: 400,
        message:
          "Invalid status. Must be one of: PENDING, REVIEWED, IN_PROGRESS, COMPLETED, REJECTED",
      };
    }

    const existing = await prisma.customizationRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw {
        message: "Customization request not found",
      };
    }

    const result = await prisma.customizationRequest.update({
      where: { id },
      data: {
        status: status,
      },
    });

    return result;
  },
};

export default customizationRequestService;
