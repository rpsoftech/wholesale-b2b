import prisma from "../../config/prismaClient.js";

const productReviewService = {
  // Create a new product review (1 per order item)
  async createReview(data) {
    try {
      const {
        orderItemId,
        customerId,
        productVariantId,
        rating,
        reviewTitle,
        reviewBody,
        imageUrl,
      } = data;
      console.log("data==", data);
      // Step 1: Prevent duplicate review per order item
      const existing = await prisma.productReview.findUnique({
        where: { orderItemId },
      });
      if (existing) {
        throw new Error("You have already reviewed this order item.");
      }

      // Step 2: Validate that the order item is owned, paid, and matches productVariant
      const orderItem = await prisma.orderItem.findFirst({
        where: {
          id: orderItemId,
          productVariantId,
          order: {
            isPaid: true,
            customerId,
          },
        },
      });
      if (!orderItem) {
        throw new Error("You are not eligible to review this product.");
      }

      // Step 3: Create review
      return await prisma.productReview.create({
        data: {
          orderItemId,
          customerId,
          productVariantId,
          rating: Number.parseInt(rating),
          reviewTitle,
          reviewBody,
          images: imageUrl,
          isVerifiedBuyer: true,
        },
      });
    } catch (error) {
      throw new Error(
        "Something went wrong while creating review: " + error.message
      );
    }
  },

  // Get all approved reviews for a specific product variant
  async getReviewsByVariant(productVariantId) {
    return await prisma.productReview.findMany({
      where: {
        productVariantId,
        isApproved: true,
      },
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { firstName: true, lastName: true } },
      },
    });
  },
  // Admin: List all reviews (optionally filtered)
  async getAllReviews({ isApproved = undefined }) {
    return await prisma.productReview.findMany({
      where: {
        ...(typeof isApproved === "boolean" && { isApproved }),
      },
      orderBy: { createdAt: "desc" },
      include: {
        productVariant: { select: { productVariantTitle: true } },
        customer: { select: { firstName: true, lastName: true } },
      },
    });
  },

  // Admin: Approve/reject a review
  async approveRejectReview(data) {
    const { id, status } = data;
    console.log("data=", data);
    try {
      return await prisma.productReview.update({
        where: { id: id },
        data: { isApproved: status === "true" ? true : false },
      });
    } catch (error) {
      throw new Error(
        "Something went wrong while approving review: " + error.message
      );
    }
  },

  // Admin: Delete a review
  async deleteReview(reviewId) {
    try {
      // Validate reviewId exists
      if (!reviewId) {
        throw new Error("Review ID is required");
      }

      // Check if review exists before deleting
      const review = await prisma.productReview.findUnique({
        where: { id: reviewId },
      });

      if (!review) {
        throw new Error("Review not found");
      }

      return await prisma.productReview.delete({
        where: { id: reviewId },
      });
    } catch (error) {
      throw new Error("Error deleting review: " + error.message);
    }
  },
};

export default productReviewService;
