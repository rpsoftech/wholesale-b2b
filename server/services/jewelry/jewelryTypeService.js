import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";
import { paginate } from "../../utils/pagination.js";
import { RedisService } from "../../utils/redisService.js";

const MODEL_NAME = "jewelryType";

const jewelryTypeService = {
  async getJewelryTypeService(query) {
    const { search } = query;

    const cacheKey = `${MODEL_NAME}:${search || "all"}`;

    // Step 1: Pehle cache check karein
    const cachedResult = await RedisService.getCache(cacheKey);
    if (cachedResult) {
      console.log("✅ Returning cached jewelry types");
      return cachedResult;
    }

    console.log("🔄 Cache miss - fetching from database");

    let whereFilter = {};
    //searching................
    if (search !== undefined && search !== "") {
      whereFilter = {
        ...whereFilter,
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        ],
      };
    }

    const totalCount = await prisma.jewelryType.count({
      where: whereFilter,
    });

    const { page, limit, skip, totalPages, currentPage } = paginate(
      query,
      totalCount
    );

    const jewelryType = await prisma.jewelryType.findMany({
      where: whereFilter,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    });
    if (!jewelryType) {
      throw new Error({ status: 404, message: "JwelryType not found" });
    }
    const result = {
      jewelryType,
      pagination: { page, limit, skip, totalPages, currentPage, totalCount },
    };
    // Cache set with model name
    await RedisService.setCache(cacheKey, result, 5 * 60, MODEL_NAME);

    return result;
  },

  //Public api service.....................................
  async getJewelryTypePublicService() {
    const cacheKey = `${MODEL_NAME}:public`;
    const cachedResult = await RedisService.getCache(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }
    const jewelryType = await prisma.jewelryType.findMany();
    if (!jewelryType) {
      throw new Error({ status: 404, message: "Jewelry Type not found" });
    }
    await RedisService.setCache(cacheKey, jewelryType, 5 * 60, MODEL_NAME);
    return jewelryType;
  },

  async jewelryTypeGetByIdService(id) {
    if (!id) {
      throw new Error({ status: 404, message: "JwelryType not found" });
    }
    const cacheKey = `${MODEL_NAME}:id:${id}`;
    const cachedResult = await RedisService.getCache(cacheKey);
    if (cachedResult) {
      return cachedResult;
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

    await RedisService.setCache(
      cacheKey,
      jewelryTypeFindById,
      10 * 60,
      MODEL_NAME
    );
    return jewelryTypeFindById;
  },

  async createJewelry({ name, image }) {
    console.log(name);
    if (!name) {
      throw new Error("Name field is required");
    }
    const slug = generateSlug(name);

    const existing = await prisma.jewelryType.findUnique({
      where: { jewelryTypeSlug: slug },
    });

    if (existing) {
      throw new Error("JewelryType already exists");
    }

    const create = await prisma.jewelryType.create({
      data: {
        name,
        jewelryTypeSlug: slug,
        imageUrl: image[0]?.url,
      },
    });

    await RedisService.invalidateModel(MODEL_NAME);
    return create;
  },

  async jewlryTypeUpdateService({ id, name, image }) {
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
      where: { id },
      data: {
        name,
        jewelryTypeSlug: slug,
        imageUrl: image[0]?.url,
      },
    });

    // ✅ **Cache invalidate after update**
    await RedisService.invalidateModel(MODEL_NAME);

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

    // ✅ **Cache invalidate after delete**
    await RedisService.invalidateModel(MODEL_NAME);

    return deletedJewelryType;
  },

  async jewelryTypeToggleService({ id }) {
    const existing = await prisma.jewelryType.findFirst({
      where: { id },
    });

    if (!existing) {
      throw {
        status: 404,
        message: "Jewelry type not exist",
      };
    }

    const toggleStatus = await prisma.jewelryType.update({
      where: { id },
      data: {
        isActive: !existing.isActive,
      },
    });

    await RedisService.invalidateModel(MODEL_NAME);

    return toggleStatus;
  },
};

export default jewelryTypeService;
