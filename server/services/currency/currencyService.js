import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const currencyService = {
  async createCurrency(data) {
    const { code, symbol, exchangeRate } = data;
    try {
      if (!code) {
        throw new Error("Code is required");
      }
      if (!symbol) {
        throw new Error("Symbol is required");
      }
      if (!exchangeRate) {
        throw new Error("Exchange rate is required");
      }

      return await prisma.currency.create({ data });
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  async getAllCurrencies() {
    try {
      const currency = await prisma.currency.findMany({
        orderBy: { createdAt: "desc" },
      });
      if (!currency) {
        throw new Error("Currency not found");
      }
      return currency;
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  async getCurrencyById(id) {
    try {
      if (!id) {
        throw new Error("Id is required");
      }
      const currency = await prisma.currency.findUnique({ where: { id } });
      if (!currency) {
        throw new Error("Currency not found!");
      }
      return currency;
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  async updateCurrency(id, data) {
    return await prisma.currency.update({
      where: { id },
      data,
    });
  },

  async deleteCurrency(id) {
    return await prisma.currency.delete({ where: { id } });
  },
};

export default currencyService;
