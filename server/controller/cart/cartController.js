import cartService from "../../services/cart/cartService.js";
import { handlePrismaError } from "../../utils/handlePrismaError.js";

const cartController = {
  // async getCartByRole(request, response) {
  //   const { id, role } = request.session.user || {};
  //   try {
  //     const result = await cartService.getCartByRole(id, role);
  //     return response.status(200).json({
  //       message: "Cart fetched successfully",
  //       success: true,
  //       data: result,
  //     });
  //   } catch (error) {
  //     console.error(`Error in Finding CartBy User Role ${error}`);
  //     const prismaError = handlePrismaError(error);
  //     return response.json({
  //       statusCode: prismaError.statusCode,
  //       message: prismaError.message,
  //       code: prismaError.code,
  //     });
  //   }
  // },
};
export default cartController;
