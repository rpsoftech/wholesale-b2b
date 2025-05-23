import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";

const occassionService = {
  async getOccassion() {
    const result = await prisma.occasion.findMany();
    if (!result) {
      return {
        success: false,
        status: 404,
        message: "Occassion not found",
      };
    }
    return result;
  },

  async getOccassionById(id) {
    if (!id) {
      throw {
        message: "Id not found",
      };
    }
    const existing = await prisma.occasion.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Occassion not found",
      };
    }
    return existing;
  },

  async createOccassion({ name, description }) {
    if (!name) {
      throw {
        message: "Please provide all the required fields",
      };
    }

    const formattedName = name.trim().toUpperCase();

    const slug = generateSlug(name);

    const existing = await prisma.occasion.findUnique({
      where: { occasionSlug: slug },
    });
    if (existing) {
      throw {
        status: 409,
        message: "Occassion already exist",
      };
    }
    const result = await prisma.occasion.create({
      data: { name: formattedName, description, occasionSlug: slug },
    });
    return result;
  },

  async updateOccassion({ id, name, description }) {
    if (!id || !name) {
      throw {
        message: "Please provide all the required fields",
      };
    }

    const formattedName = name.trim().toUpperCase();

    const slug = generateSlug(name);

    const existing = await prisma.occasion.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Occassion not exist",
      };
    }
    const result = await prisma.occasion.update({
      where: { id },
      data: { name: formattedName, description, occasionSlug: slug },
    });

    return result;
  },

  async deleteOccassion(id) {
    if (!id) {
      throw {
        message: "Please provide all the required fields",
      };
    }
    const existing = await prisma.occasion.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Occassion not exist",
      };
    }
    const result = await prisma.occasion.delete({
      where: { id },
    });

    return result;
  },
};
export default occassionService;
