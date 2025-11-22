import { PrismaClient } from "@prisma/client";
import { RedisService } from "../../utils/redisService.js";
const prisma = new PrismaClient();

const MODEL_NAME = "currency";

const currencyService = {
  async createCurrency(data) {
    try {
      const findCurrency = await prisma.currency.findFirst({
        where: { code: data.code },
      });
      if (findCurrency) {
        throw new Error("Currency already exists");
      }
      return await prisma.currency.create({ data });
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  async getAllCurrencies() {
    try {
      const currencies = await prisma.currency.findMany({
        orderBy: { createdAt: "asc" },
      });

      if (!currencies || currencies.length === 0) {
        throw new Error("Currency not found");
      }

      const orderPriority = {
        INR: 1,
        USD: 2,
        GBP: 3,
        EUR: 4,
      };

      return currencies.sort((a, b) => {
        const priorityA = orderPriority[a.code] || 999;
        const priorityB = orderPriority[b.code] || 999;
        return priorityA - priorityB;
      });
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  async getAllPublicCurrencies() {
    try {
      const cacheKey = `${MODEL_NAME}:public:currencies`;
      const cachedResult = await RedisService.getCache(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }
      const currencies = await prisma.currency.findMany({
        orderBy: { createdAt: "asc" },
      });
      if (!currencies) {
        throw new Error("Currency not found");
      }
      const orderPriority = {
        INR: 1,
        USD: 2,
        GBP: 3,
        EUR: 4,
      };

      const result = currencies.sort((a, b) => {
        const priorityA = orderPriority[a.code] || 999;
        const priorityB = orderPriority[b.code] || 999;
        return priorityA - priorityB;
      });
      await RedisService.setCache(cacheKey, result, 10 * 60, MODEL_NAME);
      return result;
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  async getCurrencyById(id) {
    try {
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
    try {
      const findCurrency = await prisma.currency.findUnique({ where: { id } });
      if (!findCurrency) {
        throw new Error("Currency not found");
      }

      return await prisma.currency.update({
        where: { id },
        data,
      });

      await RedisService.invalidateModel(MODEL_NAME);
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },

  async deleteCurrency(id) {
    try {
      const findCurrency = await prisma.currency.findUnique({ where: { id } });
      if (!findCurrency) {
        throw new Error("Currency not found");
      }
      return await prisma.currency.delete({ where: { id } });
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },
};

export default currencyService;
