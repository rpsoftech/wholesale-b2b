import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";

const couponService = {
  async createCoupon({
    code,
    discountValue,
    validFrom,
    validTo,
    discountType,
  }) {
    if (!code || !discountValue || !discountType) {
      throw new Error("Missing fildes are required");
    }

    const slug = generateSlug(code);

    const existing = await prisma.coupon.findUnique({
      where: {
        couponSlug: slug,
      },
    });

    if (existing) {
      throw new Error("Coupon already exist");
    }

    const newCoupon = await prisma.coupon.create({
      data: {
        code,
        discountValue,
        validFrom: validFrom ? new Date(validFrom) : null,
        validTo: validTo ? new Date(validTo) : null,
        discountType,
        couponSlug: slug,
      },
    });
    console.log(newCoupon);
    return newCoupon;
  },

  async getCoupon() {
    const coupons = await prisma.coupon.findMany();
    if (!coupons) {
      throw new Error("No coupons found");
    }
    return coupons;
  },

  async getCouponById(id) {
    if (!id) {
      throw new Error("missing coupon id");
    }

    const existing = await prisma.coupon.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      throw new Error("Coupon Not found");
    }
    return existing;
  },

  async deleteCoupon(id) {
    if (!id) {
      throw new Error("missing coupon id");
    }

    const existing = await prisma.coupon.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      throw new Error("Coupon Not found");
    }
    const result = await prisma.coupon.delete({
      where: { id },
    });
    return result;
  },

  async updateCoupon({
    id,
    code,
    discountValue,
    discountType,
    validFrom,
    validTo,
  }) {
    if (!id || !code || !discountValue || !discountType) {
      throw new Error("Missing fildes are required");
    }

    const slug = generateSlug(code);

    const existing = await prisma.coupon.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error("Coupon Not found");
    }

    const updatedCoupon = await prisma.coupon.update({
      where: { id },
      data: {
        code,
        discountType,
        discountValue,
        validFrom: validFrom ? new Date(validFrom) : null,
        validTo: validTo ? new Date(validTo) : null,
        couponSlug: slug,
      },
    });

    return updatedCoupon;
  },
};

export default couponService;
