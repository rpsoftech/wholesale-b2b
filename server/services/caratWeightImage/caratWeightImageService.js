import prisma from "../../config/prismaClient.js";
import { RedisService } from "../../utils/redisService.js";

const MODEL_NAME = "caratWeightImage";

const caratWeightImageService = {
  async getCaratWeightImage() {
    try {
      // Since there's only one carat weight image configuration, get the first one
      let caratWeightImage = await prisma.caratWeigthImage.findFirst();

      // If no carat weight image exists, create a default one
      if (!caratWeightImage) {
        caratWeightImage = await prisma.caratWeigthImage.create({
          data: {
            name1: "1 Carat Diamond Rings",
            imageUrl1: "",
            name2: "2 Carat Diamond Rings",
            imageUrl2: "",
            name3: "3 Carat Diamond Rings",
            imageUrl3: "",
            name4: "4 Carat Diamond Rings",
            imageUrl4: "",
            name5: "5 Carat Diamond Rings",
            imageUrl5: "",
          },
        });
      }

      return caratWeightImage;
    } catch (error) {
      throw error;
    }
  },

  async getPublicCaratWeightImage() {
    try {
      const cacheKey = `${MODEL_NAME}:publicCaratWeightImage`;
      const cachedResult = await RedisService.getCache(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }
      
      const caratWeightImage = await prisma.caratWeigthImage.findFirst();
      await RedisService.setCache(cacheKey, caratWeightImage, 10 * 60, MODEL_NAME);

      return caratWeightImage || null;
    } catch (error) {
      throw error;
    }
  },

  async updateCaratWeightImage({
    name1,
    imageUrl1,
    name2,
    imageUrl2,
    name3,
    imageUrl3,
    name4,
    imageUrl4,
    name5,
    imageUrl5,
  }) {
    try {
      // Get the existing carat weight image
      let existingCaratWeightImage = await prisma.caratWeigthImage.findFirst();

      // If no carat weight image exists, create one
      if (!existingCaratWeightImage) {
        return await prisma.caratWeigthImage.create({
          data: {
            name1: name1 || "1 Carat Diamond Rings",
            imageUrl1: imageUrl1 || "",
            name2: name2 || "2 Carat Diamond Rings",
            imageUrl2: imageUrl2 || "",
            name3: name3 || "3 Carat Diamond Rings",
            imageUrl3: imageUrl3 || "",
            name4: name4 || "4 Carat Diamond Rings",
            imageUrl4: imageUrl4 || "",
            name5: name5 || "5 Carat Diamond Rings",
            imageUrl5: imageUrl5 || "",
          },
        });
      }

      await RedisService.invalidateModel(MODEL_NAME);
      
      // Update the existing carat weight image
      return await prisma.caratWeigthImage.update({
        where: { id: existingCaratWeightImage.id },
        data: {
          name1: name1 !== undefined ? name1 : existingCaratWeightImage.name1,
          imageUrl1: imageUrl1 !== undefined ? imageUrl1 : existingCaratWeightImage.imageUrl1,
          name2: name2 !== undefined ? name2 : existingCaratWeightImage.name2,
          imageUrl2: imageUrl2 !== undefined ? imageUrl2 : existingCaratWeightImage.imageUrl2,
          name3: name3 !== undefined ? name3 : existingCaratWeightImage.name3,
          imageUrl3: imageUrl3 !== undefined ? imageUrl3 : existingCaratWeightImage.imageUrl3,
          name4: name4 !== undefined ? name4 : existingCaratWeightImage.name4,
          imageUrl4: imageUrl4 !== undefined ? imageUrl4 : existingCaratWeightImage.imageUrl4,
          name5: name5 !== undefined ? name5 : existingCaratWeightImage.name5,
          imageUrl5: imageUrl5 !== undefined ? imageUrl5 : existingCaratWeightImage.imageUrl5,
        },
      });
    } catch (error) {
      throw error;
    }
  },
};

export default caratWeightImageService;