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
      // metal variant..................................
      const metalVariant = await prisma.metalVariant.findMany({
        select: {
          metalType: {
            select: {
              name: true,
            },
          },
          purityLabel: true,
          metalVariantSlug: true,
          _count: {
            select: {
              productVariants: true,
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

      //diamond..............................
      // diamond color..................................
      const diamondGemstone = await prisma.gemstoneVariant.findMany({
        select: {
          gemstoneType: {
            select: {
              name: true,
            },
          },
          clarity: true,
          gemstoneVariantSlug: true,
          _count: {
            select: {
              productVariant: true,
            },
          },
        },
      });
      //collection.......................
      const collection = await prisma.collection.findMany({
        select: {
          name: true,
          collectionSlug: true,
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

      //occasion.......................................
      const occasion = await prisma.occasion.findMany({
        select: {
          name: true,
          occasionSlug: true,
          _count: {
            select: {
              product: {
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
      return {
        jewelleryType,
        style,
        shape,
        metalVariant,
        diamondColor,
        diamondGemstone,
        collection,
        occasion,
      };
    } catch (error) {
      throw new Error("Error fetching filter data: " + error.message);
    }
  },
};

export default publicService;
