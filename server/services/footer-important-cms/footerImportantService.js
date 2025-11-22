import prisma from "../../config/prismaClient.js";
import { RedisService } from "../../utils/redisService.js";

const MODEL_NAME = "footerImportantCMS";

const footerImportantService = {
  async getPageBySlug(slug) {
    const cacheKey = `${MODEL_NAME}:slug:${slug}`;
    const cachedResult = await RedisService.getCache(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }
    const result = await prisma.footerImportantLinkCMS.findUnique({
      where: { slug },
    });
    await RedisService.setCache(cacheKey, result, 10 * 60, MODEL_NAME);
    return result;
  },

  async getAllPages() {
    const pages = await prisma.footerImportantLinkCMS.findMany();
    console.log("pages=", pages);
    return pages;
  },

  async createPage(data) {
    return await prisma.footerImportantLinkCMS.create({ data });
  },

  async getPageById(id) {
    return await prisma.footerImportantLinkCMS.findUnique({ where: { id } });
  },

  async updatePage(id, data) {
    try {
      const page = await prisma.footerImportantLinkCMS.findUnique({
        where: { id },
      });
      if (!page) throw new Error("This page not found!");
      
      await RedisService.invalidateModel(MODEL_NAME);

      return await prisma.footerImportantLinkCMS.update({
        where: { id },
        data,
      });
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  async deletePage(id) {
    try {
      const page = await prisma.footerImportantLinkCMS.findUnique({
        where: { id },
      });
      if (!page) throw new Error("This page not found!");
      return await prisma.footerImportantLinkCMS.delete({
        where: { id },
      });
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },
};

export default footerImportantService;
