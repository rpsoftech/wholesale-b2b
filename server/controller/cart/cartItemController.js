import cartItemService from "../../services/cart/cartItemService.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const cartItemController = {
  async addItemToCart(request, response) {
    const { productVariantId, quantity } = request.body;

    const userId = request?.session?.user?.id;
    const role = request?.session?.user?.role;
    const sessionId = request?.session?.sessionId;

    let customerId = null;
    let retailerId = null;

    if (role === "CUSTOMER") {
      customerId = userId;
    } else if (role === "RETAILER") {
      retailerId = userId;
    }

    try {
      let cart;
      if (customerId) {
        cart = await cartItemService.createCart(customerId, null, null);
      } else if (retailerId) {
        cart = await cartItemService.createCart(null, retailerId, null);
      } else if (sessionId) {
        cart = await cartItemService.createCart(null, null, sessionId);
      }

      // Add item to the cart
      const result = await cartItemService.addItemInCart(
        cart.id,
        productVariantId,
        quantity
      );

      return response.status(200).json({
        message: "Item added to cart successfully",
        success: true,
        data: result,
      });
    } catch (error) {
      console.error(`Error in AddToCart ProductVariant ${error}`);

      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        code: prismaError.code,
      });
    }
  },

  async updateCartItem(request, response) {
    const { cartId, cartItemId } = request.params;
    const { quantity, action } = request.body;

    const parsedQuantity = Number(quantity);
    if (isNaN(parsedQuantity)) {
      return response
        .status(400)
        .json({ message: "Quantity must be a number" });
    }

    try {
      const result = await cartItemService.updateCartItem({
        cartId,
        cartItemId,
        parsedQuantity,
        action,
      });
      return response.status(200).json({
        message: "Cart item updated successfully",
        success: true,
        data: result,
      });
    } catch (error) {
      console.error(`Error in Updating ProductVariant from cart ${error}`);

      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },

  async deleteItemFromCart(request, response) {
    const { cartItemId } = request.params;

    try {
      const result = await cartItemService.deleteItemFromCart(cartItemId);

      return response.status(200).json({
        message: "Item deleted from cart successfully",
        success: true,
        data: result,
      });
    } catch (error) {
      console.error(`Error in Deleteing ProductVariant from cart ${error}`);
      const prismaError = handlePrismaError(error);
      return response.json({
        statusCode: prismaError.statusCode,
        message: prismaError.message,
        success: false,
        code: prismaError.code,
      });
    }
  },
};
export default cartItemController;
