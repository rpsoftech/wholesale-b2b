import prisma from "../../config/prismaClient.js";
import { paginate } from "../../utils/pagination.js";

const publicService = {
  async getPublicIndexData(query) {
    try {
      let whereFilter = {};

      const [newArrival, collection] = await Promise.all([
        prisma.productVariant
          .findMany({
            where: { ...whereFilter, isNewArrival: true },
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              finalPrice: true,
              productVariantImage: {
                select: {
                  id: true,
                  imageUrl: true,
                },
              },
              // product: {
              //   select: {
              //     name: true,
              //     slug: true,
              //   },
              // },
            },
          })
          .catch((error) => {
            throw new Error("Error fetching new arrivals: " + error.message);
          }),
        prisma.collection
          .findMany({
            where: whereFilter,
            orderBy: { createdAt: "desc" },
          })
          .catch((error) => {
            throw new Error("Error fetching collections: " + error.message);
          }),
      ]);

      return {
        newArrivals: newArrival,
        collections: collection,
      };
    } catch (error) {
      throw new Error("Error fetching index page data: " + error.message);
    }
  },
};

export default publicService;
