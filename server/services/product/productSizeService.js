import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";

const productSizeService = {
  async getProductSize(query) {
    const { search } = query;
    let whereFilter = {};
    if (search) {
      whereFilter = {
        OR: [
          { label: { contains: search, mode: "insensitive" } },
          { unit: { contains: search, mode: "insensitive" } },
        ],
      };
    }
    const result = await prisma.productVariantSize.findMany({
      where: whereFilter,
      orderBy: { createdAt: "desc" },
    });
    if (!result) {
      throw { success: false, status: 404, message: "Product Size not found" };
    }
    return result;
  },

  async getProductSizeById(id) {
    if (!id) {
      throw { message: "Please provide ProductSize id," };
    }

    const existing = await prisma.productVariantSize.findUnique({
      where: { id },
    });

    if (!existing) {
      throw {
        status: 404,
        message: "ProductSize not found",
      };
    }

    return existing;
  },

  async createProductSize({ label, unit }) {
    if (!label || !unit) {
      throw {
        message: "Please provide all the required field",
      };
    }

    const formattedUnit = unit.trim().toUpperCase();

    const slug = generateSlug(`${label}-${formattedUnit}`);

    const existing = await prisma.productVariantSize.findFirst({
      where: { productSizeSlug: slug },
    });

    if (existing) {
      throw {
        message: "Product Size already exist",
      };
    }

    const result = await prisma.productVariantSize.create({
      data: {
        label,
        unit: formattedUnit,
        productSizeSlug: slug,
      },
    });

    return result;
  },

  async updateProductSize({ id, label, unit }) {
    if (!id || !label || !unit) {
      throw {
        message: "Please provide the required Fields",
      };
    }

    const formattedUnit = unit.trim().toUpperCase();
    const slug = generateSlug(`${label}-${formattedUnit}`);

    const existing = await prisma.productVariantSize.findUnique({
      where: { id },
    });
    if (!existing) {
      throw {
        message: "Product size not found",
      };
    }

    const result = await prisma.productVariantSize.update({
      where: { id },
      data: { label, unit: formattedUnit, productSizeSlug: slug },
    });

    return result;
  },

  async deleteProductSize(id) {
    if (!id) {
      throw {
        message: "Please provide the required Fields",
      };
    }

    const existing = await prisma.productVariantSize.findUnique({
      where: { id },
    });

    if (!existing) {
      throw {
        message: "Product Size not Found",
      };
    }

    const result = await prisma.productVariantSize.delete({
      where: { id },
    });

    return result;
  },
};

export default productSizeService;
