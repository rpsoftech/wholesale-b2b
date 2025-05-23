import prisma from "../../config/prismaClient.js";
import { calculateCartSummery } from "../../utils/calculateCartSummery.js";

const cartService = {


  async getCartByRole(id, role) {
    console.log("getCartByRole", id);

    if (!id || !role) {
      throw new Error("Missing fields");
    }

    let user;

    if (role === "CUSTOMER") {
      user = await prisma.customer.findUnique({
        where: { id },
      });
    } else if (role === "RETAILER") {
      user = await prisma.retailer.findUnique({
        where: { id },
      });
    }

    console.log("user", user);

    if (!user) {
      throw new Error("User not found");
    }

    let whereFilter = {};
    if (user.role === "CUSTOMER") {
      whereFilter = { customerId: user.id };
    } else if (user.role === "RETAILER") {
      whereFilter = { retailerId: user.id };
    }

    const cart = await prisma.cart.findUnique({
      where: whereFilter,

      include: {
        cartItems: {
          include: {
            productVariant: {
              select: {
                id: true,
                finalPrice: true,
              },
            },
          },
        },
      },
    });

    if (!cart) {
      throw new Error("Cart not found or belongs to a different user");
    }

    console.log("cart", cart);
    const summeryOfCart = calculateCartSummery(cart.cartItems);
    console.log("summeryOfCart", summeryOfCart);

    return {
      cart,
      summeryOfCart,
    };
  },
};
export default cartService;
