import prisma from "../../config/prismaClient.js";
import { paginate } from "../../utils/pagination.js";
import productVariantService from "../../services/productVariant/productVariantService.js";
import { RedisService } from "../../utils/redisService.js";

const MODEL_NAME = "indexPagePublicAPI";
const MODEL_NAME_TWO = "productStyleByJewelryType";
const MODEL_NAME_THREE = "sidebarData";

const publicService = {
  async getPublicIndexData(query) {
    try {
      let whereFilter = {};
      // const cacheKey = `${MODEL_NAME}:indexPageData`;
      // const cachedResult = await RedisService.getCache(cacheKey);
      // if (cachedResult) {
      //   console.log("✅ Returning cached jewelry types");
      //   return cachedResult;
      // }

      const [
        banner,
        newArrival,
        collection,
        shpByDiamondShape,
        shopByRingStyle,
        menCollection,
        reviewFeedBack,
        occasions,
        trendingProduct,
        jewelleryType,
        dailyWearImages,
        caratWeigthImages,
      ] = await Promise.all([
        prisma.banner
          .findMany({
            where: { ...whereFilter, isActive: true },
            select: {
              id: true,
              title: true,
              subtitle: true,
              buttonName: true,
              imageUrl: true,
              mobileFiles: true,
              redirectUrl: true,
            },
            orderBy: { createdAt: "desc" },
          })
          .catch((error) => {
            throw new Error("Error fetching banner: " + error.message);
          }),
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
            throw new Error("Error fetching review: " + error.message);
          }),
        prisma.gemstoneVariant
          .findMany({
            where: whereFilter,
            select: {
              shape: true,
              color: true,
              gemstoneVariantSlug: true,
              clarity: true,
              imageUrl: true,
            },
            orderBy: { createdAt: "desc" },
          })
          .then((variants) => {
            // First group by color, then by shape within each color
            const groupedByColorAndShape = variants.reduce((acc, variant) => {
              const color = variant.color || "Uncategorized";
              const shape = variant.shape || "Uncategorized";

              // Initialize color group if it doesn't exist
              if (!acc[color]) {
                acc[color] = {};
              }

              // Initialize shape group within color if it doesn't exist
              if (!acc[color][shape]) {
                acc[color][shape] = {
                  color: color,
                  shape: shape,
                  variants: [],
                };
              }

              // Add variant to the appropriate group
              acc[color][shape].variants.push({
                gemstoneVariantSlug: variant.gemstoneVariantSlug,
                imageUrl: variant.imageUrl,
                clarity: variant.clarity,
              });

              return acc;
            }, {});

            // Flatten the structure into an array of color groups with nested shapes
            const result = Object.values(groupedByColorAndShape).flatMap(
              (colorGroup) => Object.values(colorGroup)
            );

            return result;
          })
          .catch((error) => {
            throw new Error("Error fetching diamond Shape: " + error.message);
          }),

        prisma.productStyle
          .findMany({
            select: {
              name: true,
              productStyleSlug: true,
              imageUrl: true,
              jewelryType: {
                select: {
                  jewelryTypeSlug: true,
                },
              },
            },
            where: {
              jewelryType: {
                jewelryTypeSlug: {
                  equals: "rings",
                  mode: "insensitive",
                },
              },
            },
            orderBy: {
              createdAt: "asc",
            },
          })
          .catch((error) => {
            throw new Error("Error fetching Ring Style: " + error.message);
          }),

        prisma.collection
          .findMany({
            where: {
              gender: "MEN",
            },
            select: {
              collectionSlug: true,
              name: true,
              gender: true,
              description: true,
              thumbnailImage: true,
            },
            orderBy: { createdAt: "desc" },
          })
          .catch((error) => {
            throw new Error("Error fetching Men Collection: " + error.message);
          }),

        prisma.productReview
          .findMany({
            where: { ...whereFilter, isApproved: true, isFeatured: true },
            select: {
              customer: {
                select: {
                  firstName: true,
                  lastName: true,
                  profileImage: true,
                  designation: true,
                  companyName: true,
                },
              },
              rating: true,
              reviewTitle: true,
              reviewBody: true,
              images: true,
            },
            orderBy: { createdAt: "desc" },
          })
          .catch((error) => {
            throw new Error("Error fetching review: " + error.message);
          }),

        prisma.occasion
          .findMany({
            where: { ...whereFilter, isActive: true },
            orderBy: { createdAt: "desc" },
          })
          .catch((error) => {
            throw new Error("Error fetching occasion: " + error.message);
          }),

        productVariantService.getTrendingProducts().catch((error) => {
          throw new Error("Error fetching trending products: " + error.message);
        }),

        prisma.jewelryType
          .findMany({ where: { isActive: true } })
          .catch((error) => {
            throw new Error("Error fetching jewelry types: " + error.message);
          }),
        prisma.dailyWearImage.findMany().catch((error) => {
          throw new Error("Error fetching daily wear images: " + error.message);
        }),
        prisma.caratWeigthImage.findMany().catch((error) => {
          throw new Error("Error fetching carat weight images: " + error.message);
        }),
      ]);

      const result = {
        banner,
        newArrivals: newArrival,
        collections: collection,
        trendingProduct,
        shpByDiamondShape,
        shopByRingStyle,
        menCollection,
        reviewFeedBack,
        occasions,
        jewelleryType,
        dailyWearImages,
        caratWeigthImages,
      };
      // await RedisService.setCache(cacheKey, result, 10 * 60, MODEL_NAME);

      return result;
    } catch (error) {
      throw new Error("Error fetching index page data: " + error.message);
    }
  },
  //product page data filter jewellery type, style, shape, gold color, shape diamond color...................
  async fetchFilterData(query) {
    try {
      const jewelryTypeSlug =
        query["jewelryTypeSlug[]"] || query.jewelryTypeSlug;

      const cacheKey = `${MODEL_NAME_THREE}:filterData:${jewelryTypeSlug || "all"}`;
      const cachedResult = await RedisService.getCache(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }
      // Execute all queries in parallel using Promise.all
      const [
        jewelleryType,
        style,
        shape,
        metalVariant,
        diamondColor,
        diamondGemstone,
        collection,
        occasion,
        color,
        caratWeightRanges,
        dailyWear,
      ] = await Promise.all([
        // Jewelry type query
        prisma.jewelryType.findMany({
          where: { isActive: true },
          select: {
            name: true,
            jewelryTypeSlug: true,
            products: {
              select: {
                _count: {
                  select: {
                    productVariant: {
                      where: { isActive: true },
                    },
                  },
                },
              },
            },
          },
        }),

        // Style query
        prisma.productStyle.findMany({
          where: jewelryTypeSlug
            ? {
                jewelryType: {
                  jewelryTypeSlug: {
                    in: Array.isArray(jewelryTypeSlug)
                      ? jewelryTypeSlug
                      : [jewelryTypeSlug],
                  },
                },
              }
            : {},
          select: {
            name: true,
            productStyleSlug: true,
            jewelryType: {
              select: {
                jewelryTypeSlug: true,
              },
            },
            products: {
              select: {
                _count: {
                  select: {
                    productVariant: {
                      where: { isActive: true },
                    },
                  },
                },
              },
            },
          },
        }),

        // Shape query
        prisma.gemstoneVariant.findMany({
          select: {
            shape: true,
            clarity: true,
            gemstoneVariantSlug: true,
            _count: {
              select: {
                productVariant: {
                  where: { isActive: true },
                },
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        }),

        // Metal variant query
        prisma.metalVariant.findMany({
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
                productVariants: {
                  where: { isActive: true },
                },
              },
            },
          },
        }),

        // Diamond color query
        prisma.gemstoneVariant.findMany({
          select: {
            color: true,
            gemstoneVariantSlug: true,
            _count: {
              select: {
                productVariant: {
                  where: { isActive: true },
                },
              },
            },
          },
        }),

        // Diamond gemstone query
        prisma.gemstoneVariant.findMany({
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
        }),

        // Collection query
        prisma.collection.findMany({
          select: {
            name: true,
            collectionSlug: true,
            _count: {
              select: {
                products: true,
              },
            },
          },
        }),

        // Occasion query
        prisma.occasion.findMany({
          select: {
            name: true,
            occasionSlug: true,
            product: {
              select: {
                _count: {
                  select: {
                    productVariant: {
                      where: { isActive: true },
                    },
                  },
                },
              },
            },
          },
        }),

        // Color query
        prisma.metalColor.findMany({
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            name: true,
            metalColorSlug: true,
            _count: {
              select: {
                productVariant: {
                  where: { isActive: true },
                },
              },
            },
          },
        }),

        //         prisma.$queryRaw`
        //   WITH all_ranges AS (
        //     SELECT 'Below 1 carat' as range_name, 1 as sort_order UNION ALL
        //     SELECT '1 - 2 carat', 2 UNION ALL
        //     SELECT '2 - 3 carat', 3 UNION ALL
        //     SELECT '3 - 4 carat', 4 UNION ALL
        //     SELECT '4 - 5 carat', 5 UNION ALL
        //     SELECT 'Plus 5 carat', 6
        //   ),
        //   actual_ranges AS (
        //     SELECT
        //       CASE
        //         WHEN "gemstoneWeightInCarat" < 1 THEN 'Below 1 carat'
        //         WHEN "gemstoneWeightInCarat" >= 1 AND "gemstoneWeightInCarat" < 2 THEN '1 - 2 carat'
        //         WHEN "gemstoneWeightInCarat" >= 2 AND "gemstoneWeightInCarat" < 3 THEN '2 - 3 carat'
        //         WHEN "gemstoneWeightInCarat" >= 3 AND "gemstoneWeightInCarat" < 4 THEN '3 - 4 carat'
        //         WHEN "gemstoneWeightInCarat" >= 4 AND "gemstoneWeightInCarat" < 5 THEN '4 - 5 carat'
        //         WHEN "gemstoneWeightInCarat" >= 5 THEN 'Plus 5 carat'
        //       END as range_name,
        //       COUNT(*) as count
        //     FROM "ProductVariant"
        //     WHERE "gemstoneWeightInCarat" IS NOT NULL
        //     GROUP BY 1
        //   )
        //   SELECT
        //     ar.range_name as range,
        //     COALESCE(actual.count, 0) as count
        //   FROM all_ranges ar
        //   LEFT JOIN actual_ranges actual ON ar.range_name = actual.range_name
        //   ORDER BY ar.sort_order
        // `,

        prisma.$queryRaw`
  WITH all_ranges AS (
    SELECT 'Below 1 carat' as range_name, 1 as sort_order UNION ALL
    SELECT '1 - 2 carat', 2 UNION ALL
    SELECT '2 - 3 carat', 3 UNION ALL
    SELECT '3 - 4 carat', 4 UNION ALL
    SELECT '4 - 5 carat', 5 UNION ALL
    SELECT 'Plus 5 carat', 6
  ),
  actual_ranges AS (
    SELECT 
      CASE 
        WHEN (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) < 1 THEN 'Below 1 carat'
        WHEN (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) >= 1 
             AND (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) < 2 THEN '1 - 2 carat'
        WHEN (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) >= 2 
             AND (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) < 3 THEN '2 - 3 carat'
        WHEN (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) >= 3 
             AND (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) < 4 THEN '3 - 4 carat'
        WHEN (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) >= 4 
             AND (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) < 5 THEN '4 - 5 carat'
        WHEN (COALESCE("gemstoneWeightInCarat", 0) + COALESCE("sideDiamondWeight", 0)) >= 5 THEN 'Plus 5 carat'
      END as range_name,
      COUNT(*) as count
    FROM "ProductVariant"
    WHERE "isActive" = true
    AND ("gemstoneWeightInCarat" > 0 OR "sideDiamondWeight" > 0)
    GROUP BY 1

  )
  SELECT 
    ar.range_name as range,
    COALESCE(actual.count, 0) as count
  FROM all_ranges ar
  LEFT JOIN actual_ranges actual ON ar.range_name = actual.range_name
  ORDER BY ar.sort_order
`,

        prisma.productVariant.groupBy({
          by: ["dailyWear"],
          where: {
            isActive: true,
          },
          _count: {
            id: true,
          },
        }),
      ]);

      // const formattedCaratRanges = caratWeightRanges.map((range) => ({
      //   name: range.range,
      //   count: Number(range.count),
      //   slug: range.range.toLowerCase().replace(/\s+/g, "-"),
      // }));

      const formattedCaratRanges = caratWeightRanges.map((range) => ({
        name: range.range,
        count: Number(range.count),
        slug: range.range.toLowerCase().replace(/\s+/g, "-"),
      }));
      const groupedByColor = diamondColor.reduce((acc, variant) => {
        const color = variant.color || "Unknown";
        if (!acc[color]) {
          acc[color] = {
            name: color,
            slug: color.toLowerCase().replace(/\s+/g, "-"),
            count: 0,
            variants: [
              {
                slug: [],
                count: [],
              },
            ],
          };
        }

        acc[color].count += variant._count.productVariant;
        acc[color].variants[0].slug.push(variant.gemstoneVariantSlug);
        acc[color].variants[0].count.push(variant._count.productVariant);

        return acc;
      }, {});

      const colorGroups = Object.values(groupedByColor).map((group) => ({
        ...group,
        variants: [
          {
            slug: group.variants[0].slug.join(","),
            count: group.variants[0].count.join(","),
          },
        ],
      }));

      const groupedByShape = shape.reduce((acc, variant) => {
        const shapeName = variant.shape || "Unknown";
        if (!acc[shapeName]) {
          acc[shapeName] = {
            name: shapeName,
            slug: shapeName.toLowerCase().replace(/\s+/g, "-"),
            count: 0,
            variants: [
              {
                slug: [],
                count: [],
              },
            ],
          };
        }

        acc[shapeName].count += variant._count.productVariant;
        acc[shapeName].variants[0].slug.push(variant.gemstoneVariantSlug);
        acc[shapeName].variants[0].count.push(variant._count.productVariant);

        return acc;
      }, {});

      // Convert arrays to comma-separated strings
      const shapeGroups = Object.values(groupedByShape).map((group) => ({
        ...group,
        variants: [
          {
            slug: group.variants[0].slug.join(","),
            count: group.variants[0].count.join(","),
          },
        ],
      }));

      // Calculate total variants for each occasion
      const occasionsWithTotalVariants = occasion.map((occasion) => {
        const totalVariants = occasion.product.reduce((sum, product) => {
          return sum + product._count.productVariant;
        }, 0);

        return {
          ...occasion,
          totalVariants,
          productCount: occasion.product.length,
        };
      });

      // Format daily wear data - NEW
      const formattedDailyWear = dailyWear.map((item) => ({
        name: item.dailyWear.replace(/_/g, " "), // Convert WORK_WEAR to "WORK WEAR"
        slug: item.dailyWear,
        count: item._count.id,
      }));

      const result = {
        jewelleryType,
        style,
        shape: shapeGroups,
        metalVariant,
        diamondColor: colorGroups,
        diamondGemstone,
        collection,
        occasion: occasionsWithTotalVariants,
        color,
        caratWeightRanges: formattedCaratRanges,
        dailyWear: formattedDailyWear,
      };
      await RedisService.setCache(cacheKey, result, 10 * 60, MODEL_NAME_THREE);

      return result;
    } catch (error) {
      throw new Error("Error fetching filter data: " + error.message);
    }
  },

  async fetchProductStylesByJewelryType(jewelryTypeSlug) {
    try {
      const cacheKey = `${MODEL_NAME_TWO}:slug:${jewelryTypeSlug}`;
      const cachedResult = await RedisService.getCache(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }
      const productStyles = await prisma.productStyle.findMany({
        where: {
          jewelryType: {
            jewelryTypeSlug: jewelryTypeSlug,
          },
        },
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
        orderBy: {
          createdAt: "asc",
        },
      });

      await RedisService.setCache(
        cacheKey,
        productStyles,
        10 * 60,
        MODEL_NAME_TWO
      );
      return productStyles;
    } catch (error) {
      throw new Error(
        "Error fetching product styles by jewelry type: " + error.message
      );
    }
  },

  async bulkCreateDeliveryServiceAreas(serviceAreas) {
    try {
      return await prisma.$transaction(
        async (tx) => {
          const createdAreas = [];
          const skippedAreas = [];

          for (const area of serviceAreas) {
            const {
              deliveryPincode,
              pickupService,
              deliveryService,
              codDeliveryService,
              reversePickupService,
              deliveryCity,
              state,
              region,
              bvcDeliveryLoc,
              deliveryAreaName,
              serviceDays,
              isActive,
            } = area;

            // Validate required fields
            if (!deliveryPincode || !deliveryCity || !state || !region) {
              console.log(
                `Skipping area with missing required fields: ${deliveryPincode}`
              );
              skippedAreas.push({
                pincode: deliveryPincode,
                reason: "Missing required fields",
              });
              continue;
            }

            try {
              // Check if area already exists
              const existingArea = await tx.deliveryServiceArea.findUnique({
                where: { deliveryPincode },
              });

              let createdArea;

              if (existingArea) {
                // Update existing area
                createdArea = await tx.deliveryServiceArea.update({
                  where: { deliveryPincode },
                  data: {
                    pickupService,
                    deliveryService,
                    codDeliveryService,
                    reversePickupService,
                    deliveryCity,
                    state,
                    region,
                    bvcDeliveryLoc,
                    deliveryAreaName,
                    serviceDays,
                    isActive,
                  },
                });
                console.log(
                  `Updated delivery service area: ${deliveryPincode}`
                );
              } else {
                // Create new area
                createdArea = await tx.deliveryServiceArea.create({
                  data: {
                    deliveryPincode,
                    pickupService,
                    deliveryService,
                    codDeliveryService,
                    reversePickupService,
                    deliveryCity,
                    state,
                    region,
                    bvcDeliveryLoc,
                    deliveryAreaName,
                    serviceDays,
                    isActive,
                  },
                });
                console.log(
                  `Created delivery service area: ${deliveryPincode}`
                );
              }

              createdAreas.push(createdArea);
            } catch (error) {
              console.error(`Error processing area ${deliveryPincode}:`, error);
              skippedAreas.push({
                pincode: deliveryPincode,
                reason: error.message,
              });
            }
          }

          return {
            created: createdAreas,
            skipped: skippedAreas,
            summary: {
              totalProcessed: serviceAreas.length,
              successfullyCreated: createdAreas.length,
              skipped: skippedAreas.length,
            },
          };
        },
        {
          maxWait: 900000,
          timeout: 900000,
        }
      );
    } catch (error) {
      console.error("Bulk delivery service area creation failed:", error);
      throw new Error(
        "Bulk delivery service area creation failed: " + error.message
      );
    }
  },

  async getDeliveryServiceAreas(filters = {}) {
    const { pincode, city, state, region, page = 1, limit = 50 } = filters;

    const skip = (page - 1) * limit;

    const where = {};

    if (pincode) {
      where.deliveryPincode = {
        contains: pincode,
        mode: "insensitive",
      };
    }

    if (city) {
      where.deliveryCity = {
        contains: city,
        mode: "insensitive",
      };
    }

    if (state) {
      where.state = {
        contains: state,
        mode: "insensitive",
      };
    }

    if (region) {
      where.region = {
        contains: region,
        mode: "insensitive",
      };
    }

    const [areas, totalCount] = await Promise.all([
      prisma.deliveryServiceArea.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          deliveryPincode: "asc",
        },
      }),
      prisma.deliveryServiceArea.count({ where }),
    ]);

    return {
      data: areas,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit),
        totalItems: totalCount,
        itemsPerPage: limit,
      },
    };
  },
};

export default publicService;
