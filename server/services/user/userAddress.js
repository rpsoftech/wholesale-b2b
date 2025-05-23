import prisma from "../../config/prismaClient.js";

const userAddressService = {
  async getUserAddress() {
    const address = await prisma.address.findMany();
    if (!address) {
      throw new Error("Address not found");
    }
    return address;
  },

  async addAddress({
    userId,
    houseNo,
    landMark,
    street,
    city,
    state,
    country,
    postalCode,
  }) {
    if (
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
    console.log(
      "address => ",
      userId,
      houseNo,
      landMark,
      street,
      city,
      state,
      country,
      postalCode
    );

    const existing = await prisma.address.findUnique({
      where: { id: userId },
    });
    if (existing) {
      throw new Error("Address already exists for this user");
    }
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("user not found");
    }

    const address = await prisma.address.create({
      data: {
        userId,
        houseNo,
        landMark,
        street,
        state,
        city,
        country,
        postalCode,
      },
    });

    return address;
  },

  async getUserAddressById(id) {
    if (!id) {
      throw new Error("Id is required");
    }

    const address = await prisma.address.findUnique({
      where: { id },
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
