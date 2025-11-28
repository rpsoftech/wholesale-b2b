import prisma from "../../config/prismaClient.js";
import { sendEmail } from "../../helper/sendEmail.js";
import { io } from "../../index.js";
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

    // Send email to support
    await this.sendCustomizationRequestEmail(result);

    // Create notification
    await this.createCustomizationRequestNotification(result.id, result.name);

    return result;
  },

  async sendCustomizationRequestEmail(customizationRequest) {
    try {
      const emailHtml =
        this.getCustomizationRequestTemplate(customizationRequest);

      await sendEmail({
        // to: "support@jupidiamonds.com",
        to: "sachin.official648@gmail.com",
        subject: `New Customization Request from ${customizationRequest.name}`,
        html: emailHtml,
      });
    } catch (error) {
      console.error("Error sending customization request email:", error);
    }
  },

  getCustomizationRequestTemplate(customizationRequest) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #fff; }
        .container { max-width: 600px; margin: 0 auto; padding: 0; }
        .content { background: white; padding: 30px; border: 1px solid #ddd; border-top: none; border-bottom: none; }
        .field { margin-bottom: 15px; }
        .field-label { font-weight: bold; color: #555;font-size: 16px; }
        .field-value { margin-top: 5px; }
      </style>
    </head>
    <body>
      <div style="max-width: 600px; margin: 0 auto; padding: 0; background-color: #fff; font-family:'Trebuchet MS', 'Lucida Sans Unicode', 'Lucida Grande', 'Lucida Sans', Arial, sans-serif;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse;">
          <tr>
            <td align="center" style="padding: 40px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                
                <!-- Header -->
                <tr>
                  <td style="padding: 16px 30px; background: linear-gradient(135deg, #CE967E 0%, #CE967E 100%); border-bottom: 1px solid #eaeaea; border-radius: 8px 8px 0 0; text-align: center;">
                    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                      <tr>                  
                        <td>
                          <h1 style="margin: 0; color: #fff; font-size: 24px; font-weight: 700;">Jupi Diamonds</h1>
                          <p style="margin: 5px 0 0 0; color: #fff; font-size: 20px; font-weight: 700;">Customization Request</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 30px;">
                    
                    <div class="field">
                      <div class="field-label">Customer Name:</div>
                      <div class="field-value">${customizationRequest.name}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Email:</div>
                      <div class="field-value">${customizationRequest.email}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Phone:</div>
                      <div class="field-value">${customizationRequest.phone || "Not provided"}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Custom Jewelry Type:</div>
                      <div class="field-value">${customizationRequest.customJewelry}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Jewelry Type:</div>
                      <div class="field-value">${customizationRequest.jewelryType || "Not specified"}</div>
                    </div>
                    ${
                      customizationRequest.budget
                        ? `
                    <div class="field">
                      <div class="field-label">Budget:</div>
                      <div class="field-value">${customizationRequest.budget}</div>
                    </div>
                    `
                        : ""
                    }
                    ${
                      customizationRequest.specifics
                        ? `
                    <div class="field">
                      <div class="field-label">Specific Requirements:</div>
                      <div class="field-value">${customizationRequest.specifics}</div>
                    </div>
                    `
                        : ""
                    }
                    ${
                      customizationRequest.designSpecifics
                        ? `
                    <div class="field">
                      <div class="field-label">Design Specifics:</div>
                      <div class="field-value">${customizationRequest.designSpecifics}</div>
                    </div>
                    `
                        : ""
                    }
                    ${
                      customizationRequest.expectations
                        ? `
                    <div class="field">
                      <div class="field-label">Expectations:</div>
                      <div class="field-value">${customizationRequest.expectations}</div>
                    </div>
                    `
                        : ""
                    }
                    <div class="field">
                      <div class="field-label">Request ID:</div>
                      <div class="field-value">${customizationRequest.id}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Submitted On:</div>
                      <div class="field-value">${new Date(customizationRequest.createdAt).toLocaleString()}</div>
                    </div>
                    
                    <p style="font-size: 14px; color: #95a5a6; text-align: center; margin-top: 30px; padding: 15px; background-color: #f8f9fa; border-radius: 6px;">
                      This customization request requires your attention. Please review and respond to the customer promptly.
                    </p>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="padding: 20px 30px; background-color: #CE967E; color: #fff; border-radius: 0 0 8px 8px; text-align: center;font-weight:600;">
                    <p style="margin: 0; font-size: 12px; line-height: 1.4;">
                      &copy; 2025 Jupi Diamonds. All rights reserved.<br>
                    </p>
                    <p style="margin: 10px 0 0 0; font-size: 12px;">
                      <a href="https://jupidiamonds.com/privacy-policy" style="color: #fff; text-decoration: none;">Privacy Policy</a> • 
                      <a href="https://jupidiamonds.com/terms-and-conditions" style="color: #fff; text-decoration: none;">Terms of Service</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </div>
    </body>
    </html>
  `;
  },

  async createCustomizationRequestNotification(requestId, customerName) {
    const message = `New customization request has been submitted by ${customerName}. (Request ID: ${requestId})`;

    const notification = await prisma.notification.create({
      data: {
        title: "New Customization Request",
        message,
        type: "CUSTOMIZATION_REQUEST",
        status: "UNREAD",
        referenceId: requestId,
        referenceType: "CUSTOMIZATION_REQUEST",
        url: "admin/custom-design",
      },
    });

    // Emit real-time to all admins
    io.emit("admin-notification", {
      id: notification.id,
      title: notification.title,
      message: notification.message,
      referenceType: "CUSTOMIZATION_REQUEST",
      createdAt: notification.createdAt,
      referenceId: requestId,
      url: "admin/custom-design",
    });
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
