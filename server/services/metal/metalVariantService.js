import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";

const metalVariantService = {
  async getMetalVariant() {
    const metalVariant = await prisma.metalVariant.findMany();
    if (!metalVariant) {
      throw { status: 404, message: "Metal Variant not found" };
    }
    return metalVariant;
  },

  async getMetalVariantById(id) {
    if (!id) {
      throw { message: "MetalVariant id not exist" };
    }

    const metalVariantById = await prisma.metalVariant.findFirst({
      where: { id },
    });

    if (!metalVariantById) {
      throw { message: "Metal not found" };
    }
    return metalVariantById;
  },

  async createMetalVariant({ metalTypeId, purityLabel, metalPriceInGram }) {
    if (
      !metalTypeId ||
      !purityLabel?.trim() ||
      typeof metalPriceInGram !== "number" ||
      metalPriceInGram <= 0
    ) {
      throw {
        status: 400,
        message: "Provide all the required fields with valid values",
      };
    }

    const metalTypeExists = await prisma.metalType.findUnique({
      where: { id: metalTypeId },
    });

    if (!metalTypeExists) {
      throw { status: 404, message: "MetalType not found" };
    }

    const normalizedPurityLabel = purityLabel
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");

    const existingMetalVariant = await prisma.metalVariant.findFirst({
      where: {
        metalTypeId,
        purityLabel: normalizedPurityLabel,
      },
    });

    if (existingMetalVariant) {
      throw { status: 409, message: "Metal variant already exists" };
    }

    const generateMetalVariantSlug = generateSlug(
      `${metalTypeExists.name}-${normalizedPurityLabel}-${metalPriceInGram}`
    );

    const newMetalVariant = await prisma.metalVariant.create({
      data: {
        metalVariantSlug: generateMetalVariantSlug,
        metalTypeId,
        purityLabel: normalizedPurityLabel,
        metalPriceInGram,
      },
    });

    return newMetalVariant;
  },

  async updateMetalVariant({ id, metalTypeId, purityLabel, metalPriceInGram }) {
    if (!metalTypeId || !purityLabel || !metalPriceInGram) {
      throw { status: 400, message: "provide all the required fields" };
    }

    const metalTypeExists = await prisma.metalType.findUnique({
      where: { id: metalTypeId },
    });

    if (!metalTypeExists) {
      throw { status: 404, message: "MetalType not found" };
    }

    const findMetalVariant = await prisma.metalVariant.findUnique({
      where: { id },
    });

    if (!findMetalVariant) {
      throw { message: "metal variant not found" };
    }

    const updatedSlug = generateSlug(
      `${metalTypeExists.name}-${purityLabel}-${metalPriceInGram}`
    );

    const updateMetalVariant = await prisma.metalVariant.update({
      where: { id },
      data: {
        metalTypeId,
        purityLabel,
        metalPriceInGram,
        metalVariantSlug: updatedSlug,
      },
    });

    return updateMetalVariant;
  },

  async deleteMetalVariantById(id) {
    if (!id) {
      throw {
        status: 404,
        message: "id not exist of MetalVariant",
      };
    }

    const existing = await prisma.metalVariant.findFirst({
      where: { id },
    });

    if (!existing) {
      throw {
        status: 404,
        message: "colorvariant not exist",
      };
    }

    const deleteVariant = await prisma.metalVariant.delete({
      where: { id },
    });
    console.log(deleteVariant);

    return deleteVariant;
  },
};

export default metalVariantService;
