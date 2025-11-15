import gemstoneDiscountService from "../../services/gemstoneDiscount/gemstoneDiscountServices.js";

const gemstoneDiscountController = {
  async createGemstoneDiscountController(req, res, next) {
    try {
      const result = await gemstoneDiscountService.createGemstoneDiscountService(
        req.body
      );
      res.status(201).json({ message: "Created", data: result });
    } catch (err) {
      next(err);
    }
  },

  async getAllGemstoneDiscountsController(req, res, next) {
    try {
      const result = await gemstoneDiscountService.getAllGemstoneDiscountsService(
        req.query
      );
      res.status(200).json({ message: "All Discounts", data: result });
    } catch (err) {
      next(err);
    }
  },

  async getGemstoneDiscountByIdController(req, res, next) {
    try {
      const result = await gemstoneDiscountService.getGemstoneDiscountByIdService(
        req.params.id
      );
      res.status(200).json({ message: "Fetched", data: result });
    } catch (err) {
      next(err);
    }
  },

  async updateGemstoneDiscountController(req, res, next) {
    try {
      const result = await gemstoneDiscountService.updateGemstoneDiscountService(
        req.params.id,
        req.body
      );
      res.status(200).json({ message: "Updated", data: result });
    } catch (err) {
      next(err);
    }
  },

  async deleteGemstoneDiscountController(req, res, next) {
    try {
      const result = await gemstoneDiscountService.deleteGemstoneDiscountService(
        req.params.id
      );
      res.status(200).json({ message: "Deleted", data: result });
    } catch (err) {
      next(err);
    }
  },

  async applyDiscountToMultiple(req, res) {
    const { discountId } = req.params;
    const { variantIds } = req.body;

    try {
      const result =
        await gemstoneDiscountService.applyDiscountToMultipleVariants(
          discountId,
          variantIds
        );
      return res.status(200).json({
        success: true,
        message: "Discount applied to eligible variants",
        data: result,
      });
    } catch (error) {
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Internal Server Error",
      });
    }
  },

  async removeDiscountHandler(req, res) {
    const { variantIds } = req.body;
    try {
      const result =
        await gemstoneDiscountService.removeDiscountFromVariants(variantIds);
      return res.status(200).json({
        success: true,
        message: "Discounts removed from variants",
        data: result,
      });
    } catch (error) {
      return res.status(error.statusCode || 500).json({
        success: false,
        message: error.message || "Failed to remove discounts",
      });
    }
  },
};

export default gemstoneDiscountController;