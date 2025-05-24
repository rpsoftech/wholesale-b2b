import prisma from "../../config/prismaClient.js";

const userAddressService = {
  async getUserAddress(customerId) {
    const address = await prisma.address.findMany({
      where: { customerId },
    });
    if (!address) {
      throw new Error("Address not found");
    }
    return address;
  },
  async addAddress({
    customerId,
    houseNo,
    landMark,
    street,
    city,
    state,
    country,
    postalCode,
    isBilling = false,
  }) {
    // Validate all required fields in one check
    const requiredFields = {
      customerId,
      houseNo,
      landMark,
      street,
      city,
      state,
      country,
      postalCode,
    };
    if (Object.values(requiredFields).some((field) => !field)) {
      throw new Error("All fields are required");
    }

    // Check customer and address existence in parallel
    const [customer, findAddress] = await Promise.all([
      prisma.customer.findUnique({
        where: { id: customerId },
      }),
      prisma.address.findFirst({
        where: { customerId, street, city, state, country, postalCode },
      }),
    ]);

    if (!customer) throw new Error("Customer not found");

    if (findAddress) {
      throw {
        statusCode: 409,
        message: "This Address already exists!",
      };
    }

    return prisma.address.create({
      data: {
        customerId,
        houseNo,
        landMark,
        street,
        city,
        state,
        country,
        postalCode,
        isBilling,
      },
    });
  },
  async getUserAddressById(id, customerId) {
    try {
      if (!id) {
        throw new Error("Id is required");
      }

      const address = await prisma.address.findUnique({
        where: { id, customerId },
      });

      if (!address) {
        throw new Error("Address not found");
      }

      return {
        success: true,
        status: 200,
        message: "User address fetched successfully",
        data: address,
      };
    } catch (error) {
      throw error;
    }
  },

  async deleteUserAddress(id) {
    if (!id) {
      throw new Error("Id is required");
    }

    const address = await prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      throw new Error("Address not found");
    }

    const result = await prisma.address.delete({
      where: { id },
    });
    return result;
  },
  async updateUserAddress({
    id,
    userId,
    houseNo,
    landMark,
    state,
    street,
    city,
    country,
    postalCode,
  }) {
    if (
      !id ||
      !userId ||
      !houseNo ||
      !landMark ||
      !street ||
      !city ||
      !state ||
      !country ||
      !postalCode
    ) {
      throw new Error("All fields are required");
    }

    const existing = await prisma.address.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new Error("Address not found");
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new Error("user not found");
    }

    const address = await prisma.address.update({
      where: { id },
      data: {
        userId,
        houseNo,
        landMark,
        state,
        street,
        city,
        country,
        postalCode,
      },
    });

    return address;
  },
};

export default userAddressService;
