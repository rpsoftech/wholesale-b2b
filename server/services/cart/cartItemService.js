import prisma from "../../config/prismaClient.js";
const cartItemService = {
  // This function adds an item to the cart
  async addItemInCart(cartId, productVariantId, quantity) {
    if (!cartId || !productVariantId || quantity === undefined) {
      throw new Error("Missing fields are required");
    }

    console.log("cartId", cartId);
    console.log("productVariantId", productVariantId);
    console.log("quantity", quantity);

    const productVariant = await prisma.productVariant.findUnique({
      where: { id: productVariantId },
      select: { finalPrice: true },
    });

    if (!productVariant || productVariant.stock < quantity) {
      throw new Error(`Product variant is out of stock`);
    }

    if (productVariant.finalPrice === null) {
      throw new Error(`Product variant ${productVariantId} has no price set`);
    }

    const existingCartItem = await prisma.cartItem.findFirst({
      where: {
        cartId,
        productVariantId,
      },
    });

    // If item already exists in cart, update it
    if (existingCartItem) {
      const newQuantity = existingCartItem.quantity + quantity;
      if (newQuantity < 1) {
        await prisma.cartItem.delete({
          where: { id: existingCartItem.id },
        });
        return { message: "Item removed from cart" };
      }

      const updatedCartItem = await prisma.cartItem.update({
        where: { id: existingCartItem.id },
        data: {
          quantity: newQuantity,
          priceAtAddition: productVariant.finalPrice * newQuantity,
        },
      });
      return updatedCartItem;
    }

    // Create new cart item
    const cartItem = await prisma.cartItem.create({
      data: {
        cartId,
        productVariantId,
        quantity,
        priceAtAddition: productVariant.finalPrice * quantity,
      },
    });
    return cartItem;
  },
  // This function checks if a cart exists for the user, and creates one if not
  async createCart(customerId = null, retailerId = null, sessionId = null) {
    if (!customerId && !retailerId && !sessionId) {
      throw new Error(
        "Either customerId or retailerId or sessionId is required"
      );
    }

    // If cart exists for customer or retailer, return it
    if (customerId) {
      const existingCart = await prisma.cart.findUnique({
        where: { customerId },
      });
      if (existingCart) {
        return existingCart;
      }

      // If no cart exists, create a new one for the customer
      return await prisma.cart.create({
        data: { customerId },
      });
    }

    if (retailerId) {
      const existingCart = await prisma.cart.findUnique({
        where: { retailerId },
      });
      if (existingCart) {
        return existingCart;
      }

      // If no cart exists, create a new one for the retailer
      return await prisma.cart.create({
        data: { retailerId },
      });
    }

    // If sessionId exists, create a cart for guest user
    if (sessionId) {
      const existingCart = await prisma.cart.findUnique({
        where: { sessionId },
      });
      if (existingCart) {
        return existingCart;
      }

      return await prisma.cart.create({
        data: { sessionId },
      });
    }
  },

  async updateCartItem({ cartId, cartItemId, quantity, action }) {
    console.log("updateCartItem");

    // Ensure all required fields are provided and quantity is valid
    if (!cartId || !cartItemId || quantity <= 0) {
      throw new Error("Missing fields or invalid quantity");
    }

    // Ensure action is valid
    if (action !== "increment" && action !== "decrement") {
      throw new Error("Invalid action. Use 'increment' or 'decrement'");
    }

    try {
      // Fetch the cart item to be updated
      const existingCartItem = await prisma.cartItem.findUnique({
        where: { id: cartItemId },
      });

      console.log("existingCartItem:", existingCartItem); // Log the existing cart item

      if (!existingCartItem) {
        throw new Error("Cart Item not found");
      }

      // Ensure the cart item belongs to the provided cartId
      if (existingCartItem.cartId !== cartId) {
        throw new Error("Cart Item does not belong to this cart");
      }

      const productVariant = await prisma.productVariant.findUnique({
        where: { id: existingCartItem.productVariantId },
        select: { finalPrice: true }, // Get the price of the product variant
      });

      if (!productVariant) {
        throw new Error(
          `Product variant with ID ${existingCartItem.productVariantId} not found`
        );
      }

      // Increment or decrement the quantity based on the action
      let newQuantity = existingCartItem.quantity;
      if (action === "increment") {
        newQuantity += 1; // Increase by 1
      } else if (action === "decrement") {
        newQuantity -= 1; // Decrease by 1
      }

      if (newQuantity < 1) {
        newQuantity = 1; // Prevent quantity from going below 1
      }

      if (productVariant.stock < newQuantity) {
        throw new Error("Out of stock");
      }

      const priceAtAddition = productVariant.finalPrice * newQuantity;

      // Update the cart item with the new quantity and price
      const updatedCartItem = await prisma.cartItem.update({
        where: { id: cartItemId },
        data: {
          quantity: newQuantity,
          priceAtAddition,
        },
      });
      return updatedCartItem;
    } catch (error) {
      console.error("Error updating cart item:", error.message);
      throw error; // Propagate the error to the caller
    }
  },

  async deleteItemFromCart(cartItemId) {
    if (!cartItemId) {
      throw new Error("Missing fields");
    }

    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });
    if (!cartItem) {
      throw new Error("Cart Item not found");
    }

    const deletedItem = await prisma.cartItem.delete({
      where: { id: cartItemId },
    });
    return deletedItem;
  },
};

export default cartItemService;
