import prisma from "../../config/prismaClient.js";
import { RedisService } from "../../utils/redisService.js";

const MODEL_NAME = "headerImage";

const headerImageService = {
  async getHeaderImage() {
    try {
      // Since there's only one header image configuration, get the first one
      let headerImage = await prisma.headerImage.findFirst();

      // If no header image exists, create a default one
      if (!headerImage) {
        headerImage = await prisma.headerImage.create({
          data: {
            name1: "Rings",
            image1Url1: "",
            image1Url2: "",
            name2: "Earrings",
            image2Url1: "",
            image2Url2: "",
            name3: "Necklaces",
            image3Url1: "",
            image3Url2: "",
            name4: "Bracelets",
            image4Url1: "",
            image4Url2: "",
            name5: "Men's Collection",
            image5Url1: "",
            image5Url2: "",
            name6: "Gifts",
            image6Url1: "",
            image6Url2: "",
          },
        });
      }

      return headerImage;
    } catch (error) {
      throw error;
    }
  },

  async getPublicHeaderImage() {
    try {
      const cacheKey = `${MODEL_NAME}:publicHeaderImage`;
      const cachedResult = await RedisService.getCache(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }
      const headerImage = await prisma.headerImage.findFirst();
      await RedisService.setCache(cacheKey, headerImage, 10 * 60, MODEL_NAME);

      return headerImage || null;
    } catch (error) {
      throw error;
    }
  },

  async updateHeaderImage({
    name1,
    image1Url1,
    image1Url2,
    name2,
    image2Url1,
    image2Url2,
    name3,
    image3Url1,
    image3Url2,
    name4,
    image4Url1,
    image4Url2,
    name5,
    image5Url1,
    image5Url2,
    name6,
    image6Url1,
    image6Url2,
  }) {
    try {
      // Get the existing header image
      let existingHeaderImage = await prisma.headerImage.findFirst();

      // If no header image exists, create one
      if (!existingHeaderImage) {
        return await prisma.headerImage.create({
          data: {
            name1: name1 || "Rings",
            image1Url1: image1Url1 || "",
            image1Url2: image1Url2 || "",
            name2: name2 || "Earrings",
            image2Url1: image2Url1 || "",
            image2Url2: image2Url2 || "",
            name3: name3 || "Necklaces",
            image3Url1: image3Url1 || "",
            image3Url2: image3Url2 || "",
            name4: name4 || "Bracelets",
            image4Url1: image4Url1 || "",
            image4Url2: image4Url2 || "",
            name5: name5 || "Men's Collection",
            image5Url1: image5Url1 || "",
            image5Url2: image5Url2 || "",
            name6: name6 || "Gifts",
            image6Url1: image6Url1 || "",
            image6Url2: image6Url2 || "",
          },
        });
      }

      await RedisService.invalidateModel(MODEL_NAME);
      // Update the existing header image
      return await prisma.headerImage.update({
        where: { id: existingHeaderImage.id },
        data: {
          name1: name1 !== undefined ? name1 : existingHeaderImage.name1,
          image1Url1:
            image1Url1 !== undefined
              ? image1Url1
              : existingHeaderImage.image1Url1,
          image1Url2:
            image1Url2 !== undefined
              ? image1Url2
              : existingHeaderImage.image1Url2,
          name2: name2 !== undefined ? name2 : existingHeaderImage.name2,
          image2Url1:
            image2Url1 !== undefined
              ? image2Url1
              : existingHeaderImage.image2Url1,
          image2Url2:
            image2Url2 !== undefined
              ? image2Url2
              : existingHeaderImage.image2Url2,
          name3: name3 !== undefined ? name3 : existingHeaderImage.name3,
          image3Url1:
            image3Url1 !== undefined
              ? image3Url1
              : existingHeaderImage.image3Url1,
          image3Url2:
            image3Url2 !== undefined
              ? image3Url2
              : existingHeaderImage.image3Url2,
          name4: name4 !== undefined ? name4 : existingHeaderImage.name4,
          image4Url1:
            image4Url1 !== undefined
              ? image4Url1
              : existingHeaderImage.image4Url1,
          image4Url2:
            image4Url2 !== undefined
              ? image4Url2
              : existingHeaderImage.image4Url2,
          name5: name5 !== undefined ? name5 : existingHeaderImage.name5,
          image5Url1:
            image5Url1 !== undefined
              ? image5Url1
              : existingHeaderImage.image5Url1,
          image5Url2:
            image5Url2 !== undefined
              ? image5Url2
              : existingHeaderImage.image5Url2,
          name6: name6 !== undefined ? name6 : existingHeaderImage.name6,
          image6Url1:
            image6Url1 !== undefined
              ? image6Url1
              : existingHeaderImage.image6Url1,
          image6Url2:
            image6Url2 !== undefined
              ? image6Url2
              : existingHeaderImage.image6Url2,
        },
      });
    } catch (error) {
      throw error;
    }
  },
};

export default headerImageService;
