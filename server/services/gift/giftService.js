import prisma from "../../config/prismaClient.js";
import { generateGiftCardCode } from "../../utils/giftCodeGenerator.js";
import { paginate } from "../../utils/pagination.js";

export const giftCardService = {
  // CREATE
  async createGiftCard({ assignedToId, value, expiresAt, createdById }) {
    // Get customer name from assignedToId
    const customer = await prisma.customer.findUnique({
      where: { id: assignedToId },
      select: { firstName: true },
    });

    // Check if customer already has an active gift card
    const existingGiftCard = await prisma.giftCard.findFirst({
      where: {
        assignedToId,
        value,
        isRedeemed: false,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });

    if (existingGiftCard) {
      throw new Error(
        "Customer already has an active gift card with the same value"
      );
    }

    const code = generateGiftCardCode(customer?.firstName); // Pass customer name to code generator

    return await prisma.giftCard.create({
      data: {
        code,
        value,
        assignedToId,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        createdById,
      },
    });
  },

  // READ ALL
  async getAllGiftCards({ search, isRedeemed, query }) {
    console.log("query", query);

    const where = {};

    if (search) {
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
        { assignedTo: { email: { contains: search, mode: "insensitive" } } },
      ];
    }
    if (isRedeemed !== undefined && isRedeemed !== "") {
      where.isRedeemed =
        typeof isRedeemed === "string"
          ? isRedeemed.toLowerCase() === "true"
          : Boolean(isRedeemed);
    }

    const totalCount = await prisma.giftCard.count({
      where,
    });

    const { page, limit, skip, totalPages, currentPage } = paginate(
      query,
      totalCount
    );

    const gifts = await prisma.giftCard.findMany({
      where,
      skip,
      take: limit,
      include: {
        assignedTo: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        redeemedBy: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return {
      gifts,
      pagination: {
        page,
        totalPages,
        currentPage,
        totalCount,
        limit,
      },
    };
  },

  // READ SINGLE
  async getGiftCardById(id) {
    return await prisma.giftCard.findUnique({
      where: { id },
      include: {
        assignedTo: {
          select: {
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        redeemedBy: true,
      },
    });
  },

  // UPDATE
  async updateGiftCard(id, data) {
    try {
      if (!id) {
        throw new Error("Gift card id is required");
      }

      // First, get the current gift card to check its current state
      const currentGiftCard = await prisma.giftCard.findUnique({
        where: { id },
        select: {
          assignedToId: true,
          value: true,
          isRedeemed: true,
          expiresAt: true,
        },
      });

      if (!currentGiftCard) {
        throw new Error("Gift card not found");
      }

      // Check if the gift card is already redeemed
      if (currentGiftCard.isRedeemed) {
        throw new Error("Cannot update a redeemed gift card");
      }

      // Determine what values to check for duplicates
      const checkAssignedToId =
        data.assignedToId !== undefined
          ? data.assignedToId
          : currentGiftCard.assignedToId;
      const checkValue =
        data.value !== undefined ? data.value : currentGiftCard.value;

      const isValueChanging =
        data.value !== undefined && data.value !== currentGiftCard.value;
      const isCustomerChanging =
        data.assignedToId !== undefined &&
        data.assignedToId !== currentGiftCard.assignedToId;

      // Only check for duplicates if either value or assignedToId is being changed
      if (isValueChanging || isCustomerChanging) {
        // If assignedToId is changing, ensure the customer exists
        if (data.assignedToId !== undefined) {
          const customerExists = await prisma.customer.findUnique({
            where: { id: data.assignedToId },
            select: { id: true },
          });

          if (!customerExists) {
            throw new Error("Assigned customer not found");
          }
        }

        // Check if the target customer already has an active gift card with the target value
        const existingGiftCard = await prisma.giftCard.findFirst({
          where: {
            id: { not: id }, // Exclude the current gift card
            assignedToId: checkAssignedToId,
            value: checkValue,
            isRedeemed: false,
            OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
          },
        });

        if (existingGiftCard) {
          throw new Error(
            "Customer already has an active gift card with this value"
          );
        }
      }

      // Update the gift card in the database
      return await prisma.giftCard.update({
        where: { id },
        data,
      });
    } catch (error) {
      throw error;
    }
  },

  // DELETE
  async deleteGiftCard(id) {
    try {
      if (!id) {
        throw new Error("Gift id is required!");
      }
      return await prisma.giftCard.delete({ where: { id } });
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  // CUSTOMER: Get My Gift Cards
  async getGiftCardsByCustomer(customerId) {
    return await prisma.giftCard.findMany({
      where: { assignedToId: customerId },
      orderBy: { createdAt: "desc" },
    });
  },

  // CUSTOMER: Redeem
  async redeemGiftCard({ code, customerId, orderValue }) {
    const giftCard = await prisma.giftCard.findUnique({ where: { code } });

    if (!giftCard) throw new Error("Invalid gift card code");
    if (giftCard.isRedeemed) throw new Error("Gift card already redeemed");
    if (giftCard.expiresAt && giftCard.expiresAt < new Date())
      throw new Error("Gift card expired");
    if (giftCard.assignedToId !== customerId)
      throw new Error("Gift card not assigned to this user");

    if (giftCard.value > orderValue) {
      throw new Error("Gift Card value is greater than order value");
    }

    return {
      value: giftCard.value,
      currency: giftCard.currency,
      giftId: giftCard.id,
    };
  },
};
