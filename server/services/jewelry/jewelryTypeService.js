import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";

const jewelryTypeService = {
  async getJewelryTypeService() {
    const jewelryType = await prisma.jewelryType.findMany();
    if (!jewelryType) {
      throw new Error({ status: 404, message: "JwelryType not found" });
    }
    return jewelryType;
  },

  async jewelryTypeGetByIdService(id) {
    if (!id) {
      throw new Error({ status: 404, message: "JwelryType not found" });
    }
    const jewelryTypeFindById = await prisma.jewelryType.findUnique({
      where: {
        id,
      },
    });

    if (!jewelryTypeFindById) {
      throw {
        status: 404,
        message: "JwelryType not found",
      };
    }

    return jewelryTypeFindById;
  },

  async createJewelry({ name }) {
    console.log(name);
    if (!name) {
      throw new Error("Name field is required");
    }
    const slug = generateSlug(name);

    const existing = await prisma.jewelryType.findUnique({
      where: { jewelryTypeSlug: slug },
    });

    if (existing) {
      throw new Error("GewelryType already exists");
    }

    const create = await prisma.jewelryType.create({
      data: {
        name,
        jewelryTypeSlug: slug,
      },
    });
    return create;
  },

  async jewlryTypeUpdateService({ id, name }) {
    console.log(name);
    console.log(id);

    if (!name || !id) {
      throw {
        status: 404,
        message: "All the filds are requred",
      };
    }

    const existingJewlry = await prisma.jewelryType.findFirst({
      where: { id },
    });

    if (!existingJewlry) {
      throw {
        status: 404,
        message: "Metal Not exist",
      };
    }

    const slug = generateSlug(name);
    const newJewelryType = await prisma.jewelryType.update({
      where: { id, },
      data: { name, jewelryTypeSlug: slug },
    });

    return newJewelryType;
  },

  async jewelryTypeDeleteService({ id }) {
    if (!id) {
      throw { message: "Id doesn't match" };
    }

    const existing = await prisma.jewelryType.findFirst({
      where: { id },
    });

    if (!existing) {
      throw {
        status: 404,
        message: "Jewelry type not exist",
      };
    }

    const deletedJewelryType = await prisma.jewelryType.delete({
      where: { id },
    });
    console.log(deletedJewelryType);

    return deletedJewelryType;
  },
};

export default jewelryTypeService;
