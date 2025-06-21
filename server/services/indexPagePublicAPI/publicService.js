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
  //product page data filter jewellery type, style, shape, gold color, shape diamond color...................
  async fetchFilterData() {
    try {
      //jewellery type.................
      const jewelleryType = await prisma.jewelryType.findMany({
        select: {
          name: true,
          jewelryTypeSlug: true,
          _count: {
            select: {
              products: {
                where: {
                  productVariant: {
                    some: {},
                  },
                },
              },
            },
          },
        },
      });

      //style.................
      const style = await prisma.productStyle.findMany({
        select: {
          name: true,
          productStyleSlug: true,
          _count: {
            select: {
              products: {
                where: {
                  productVariant: {
                    some: {},
                  },
                },
              },
            },
          },
        },
      });
      //shape.................
      const shape = await prisma.gemstoneVariant.findMany({
        select: {
          shape: true,
          gemstoneVariantSlug: true,
          _count: {
            select: {
              productVariant: true,
            },
          },
        },
      });
      // gold color..................................
      const goldColor = await prisma.metalColor.findMany({
        select: {
          name: true,
          metalColorSlug: true,
          _count: {
            select: {
              productVariant: true,
            },
          },
        },
      });
      // diamond color..................................
      const diamondColor = await prisma.gemstoneVariant.findMany({
        select: {
          color: true,
          gemstoneVariantSlug: true,
          _count: {
            select: {
              productVariant: true,
            },
          },
        },
      });
      return {
        jewelleryType,
        style,
        shape,
        goldColor,
        diamondColor,
      };
    } catch (error) {
      throw new Error("Error fetching filter data: " + error.message);
    }
  },
};

export default publicService;
