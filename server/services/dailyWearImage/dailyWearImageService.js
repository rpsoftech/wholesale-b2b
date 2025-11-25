import prisma from "../../config/prismaClient.js";
import { RedisService } from "../../utils/redisService.js";

const MODEL_NAME = "dailyWearImage";

const dailyWearImageService = {
  async getDailyWearImage() {
    try {
      // Since there's only one daily wear image configuration, get the first one
      let dailyWearImage = await prisma.dailyWearImage.findFirst();

      // If no daily wear image exists, create a default one
      if (!dailyWearImage) {
        dailyWearImage = await prisma.dailyWearImage.create({
          data: {
            name1: "Work Wear",
            imageUrl1: "",
            name2: "Everyday Wear",
            imageUrl2: "",
            name3: "The Party Edit",
            imageUrl3: "",
            name4: "Statement Wear",
            imageUrl4: "",
          },
        });
      }

      return dailyWearImage;
    } catch (error) {
      throw error;
    }
  },

  async getPublicDailyWearImage() {
    try {
      const cacheKey = `${MODEL_NAME}:publicDailyWearImage`;
      const cachedResult = await RedisService.getCache(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }
      
      const dailyWearImage = await prisma.dailyWearImage.findFirst();
      await RedisService.setCache(cacheKey, dailyWearImage, 10 * 60, MODEL_NAME);

      return dailyWearImage || null;
    } catch (error) {
      throw error;
    }
  },

  async updateDailyWearImage({
    name1,
    imageUrl1,
    name2,
    imageUrl2,
    name3,
    imageUrl3,
    name4,
    imageUrl4,
  }) {
    try {
      // Get the existing daily wear image
      let existingDailyWearImage = await prisma.dailyWearImage.findFirst();

      // If no daily wear image exists, create one
      if (!existingDailyWearImage) {
        return await prisma.dailyWearImage.create({
          data: {
            name1: name1 || "Work Wear",
            imageUrl1: imageUrl1 || "",
            name2: name2 || "Everyday Wear",
            imageUrl2: imageUrl2 || "",
            name3: name3 || "The Party Edit",
            imageUrl3: imageUrl3 || "",
            name4: name4 || "Statement Wear",
            imageUrl4: imageUrl4 || "",
          },
        });
      }

      await RedisService.invalidateModel(MODEL_NAME);
      
      // Update the existing daily wear image
      return await prisma.dailyWearImage.update({
        where: { id: existingDailyWearImage.id },
        data: {
          name1: name1 !== undefined ? name1 : existingDailyWearImage.name1,
          imageUrl1: imageUrl1 !== undefined ? imageUrl1 : existingDailyWearImage.imageUrl1,
          name2: name2 !== undefined ? name2 : existingDailyWearImage.name2,
          imageUrl2: imageUrl2 !== undefined ? imageUrl2 : existingDailyWearImage.imageUrl2,
          name3: name3 !== undefined ? name3 : existingDailyWearImage.name3,
          imageUrl3: imageUrl3 !== undefined ? imageUrl3 : existingDailyWearImage.imageUrl3,
          name4: name4 !== undefined ? name4 : existingDailyWearImage.name4,
          imageUrl4: imageUrl4 !== undefined ? imageUrl4 : existingDailyWearImage.imageUrl4,
        },
      });
    } catch (error) {
      throw error;
    }
  },
};

export default dailyWearImageService;