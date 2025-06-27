import prisma from "../../config/prismaClient.js";
import { calculateCartSummery } from "../../utils/calculateCartSummery.js";

const cartService = {
  async getOrCreateCart({ customerId, sessionId }) {
    try {
      const query = customerId
        ? { customerId }
        : sessionId
          ? { sessionId }
          : null;

      if (!query)
        throw { statusCode: 400, message: "No user or session provided" };

      let cart = await prisma.cart.findUnique({ where: query });

      if (!cart) {
        cart = await prisma.cart.create({
          data: {
            customerId,
            sessionId,
            cartSlug: `cart-${Date.now()}`,
          },
        });
      }

      return cart;
    } catch (error) {
      console.log("error=", error);
      throw new Error("Something went wrong " + error.message);
    }
  },
  async getProductVariant(productVariantId) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: productVariantId },
      select: { finalPrice: true, stock: true },
    });

    if (!variant)
      throw { statusCode: 404, message: "Product variant not found" };
    if (variant.finalPrice == null)
      throw { statusCode: 400, message: "Product has no price set" };

    return variant;
  },
};
export default cartService;
