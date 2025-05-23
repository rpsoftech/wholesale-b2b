import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";

const makingWeightServices = {
  async createMakingChargeWeightRange(data) {
    try {
      const {
        makingChargeCategorySetId,
        metalVariantId,
        gemstoneVariantId,
        minWeight,
        maxWeight,
        chargeValue,
        chargeCategory,
        chargeType,
        discountType = null,
        discountValue = null,
      } = data;
      if (
        !makingChargeCategorySetId ||
        !chargeType ||
        !metalVariantId ||
        !chargeValue
      ) {
        throw {
          message: "Please provide all the fields",
        };
      }

      const metalVariant = await prisma.metalVariant.findUnique({
        where: { id: metalVariantId },
      });
      if (!metalVariant) {
        throw new Error("Invalid metalVariantId");
      }

      if (gemstoneVariantId) {
        const gemstoneVariant = await prisma.gemstoneVariant.findUnique({
          where: { id: gemstoneVariantId },
        });
        if (!gemstoneVariant) {
          throw new Error("Invalid gemstoneVariantId");
        }
      }

      const slug = generateSlug(
        `${metalVariant.metalVariantSlug}-${chargeCategory}-${chargeType}`
      );

      const existing = await prisma.makingChargeWeightRange.findUnique({
        where: { globalMakingChargeSlug: slug, minWeight, maxWeight },
      });

      if (existing) {
        throw new Error("Similar making charge already exists.");
      }

      const makingCharge = await prisma.makingChargeWeightRange.create({
        data: {
          makingChargeCategorySetId,
          globalMakingChargeSlug: slug,
          chargeCategory,
          chargeType,
          metalVariantId,
          gemstoneVariantId,
          minWeight,
          maxWeight,
          chargeValue,
          discountType,
          discountValue,
        },
      });

      return makingCharge;
    } catch (error) {
      console.log(error);
      throw new Error(
        error.message || "Error creating making charge weight range"
      );
    }
  },

  async getAllMakingChargeWeightRanges() {
    try {
      const makingCharges = await prisma.makingChargeWeightRange.findMany({
        include: {
          metalVariant: true,
          gemstoneVariant: true,
          MakingChargeCategorySet: true,
        },
      });

      if (!makingCharges || makingCharges.length === 0) {
        throw new Error("No making charge weight ranges found");
      }

      return makingCharges;
    } catch (error) {
      console.log(error);
      throw new Error(
        error.message || "Error fetching making charge weight ranges"
      );
    }
  },

  async getSingleMakingChargeWeightRange(id) {
    if (!id) {
      throw new Error("Please provide a valid ID");
    }

    const makingCharge = await prisma.makingChargeWeightRange.findUnique({
      where: { id },
      include: {
        metalVariant: true,
        gemstoneVariant: true,
        MakingChargeCategorySet: true,
      },
    });

    if (!makingCharge) {
      throw new Error("Making charge weight range not found");
    }

    return makingCharge;
  },

  async updateMakingChargeWeightRange(id, data) {
    const {
      makingChargeCategorySetId,
      metalVariantId,
      globalMakingChargeSlug,
      gemstoneVariantId,
      minWeight,
      maxWeight,
      chargeValue,
      chargeCategory,
      chargeType,
      discountType = null,
      discountValue = null,
    } = data;

    if (
      !id ||
      !chargeCategory ||
      !chargeType ||
      !metalVariantId ||
      !chargeValue
    ) {
      throw {
        message: "Please provide all the fields",
      };
    }

    const metalVariant = await prisma.metalVariant.findUnique({
      where: { id: metalVariantId },
    });
    if (!metalVariant) {
      throw new Error("Invalid metalVariantId");
    }

    if (gemstoneVariantId) {
      const gemstoneVariant = await prisma.gemstoneVariant.findUnique({
        where: { id: gemstoneVariantId },
      });
      if (!gemstoneVariant) {
        throw new Error("Invalid gemstoneVariantId");
      }
    }

    const existingCharge = await prisma.makingChargeWeightRange.findFirst({
      where: { id },
    });

    if (!existingCharge) {
      throw new Error("Making charge not exists");
    }

    const updateCharge = await prisma.makingChargeWeightRange.update({
      where: { id },
      data: {
        makingChargeCategorySetId,
        metalVariantId,
        globalMakingChargeSlug,
        gemstoneVariantId,
        minWeight,
        maxWeight,
        chargeValue,
        chargeCategory,
        chargeType,
        discountType,
        discountValue,
      },
    });

    return updateCharge;
  },

  async deleteMakingChargeWeightRange(id) {
    if (!id) {
      throw new Error("Please provide a valid ID");
    }

    const existingCharge = await prisma.makingChargeWeightRange.findUnique({
      where: { id },
    });

    if (!existingCharge) {
      throw new Error("Making charge weight range not found");
    }

    return await prisma.makingChargeWeightRange.delete({
      where: { id },
    });
  },
};

export default makingWeightServices;
