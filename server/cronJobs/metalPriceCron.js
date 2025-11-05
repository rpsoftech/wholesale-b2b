import cron from "node-cron";
import dayjs from "dayjs";
import axios from "axios";
import prisma from "../config/prismaClient.js";
import dotenv from "dotenv";

dotenv.config();

const API_KEY = process.env.METALPRICE_API_KEY;
const BASE = "INR";

async function updateLatestCombinedMetalPrices() {
  console.log(
    `[${new Date().toISOString()}] [CRON] Metal price update started...`
  );

  try {
    if (!API_KEY) {
      throw new Error("MetalPrice API key is not configured");
    }

    // STEP 1: Fetch latest metal prices in USD base
    const latest = await axios.get("https://api.metalpriceapi.com/v1/latest", {
      params: {
        api_key: API_KEY,
        base: "USD",
        currencies: "XAU,XAG,XPT,INR",
        unit: "gram",
      },
      timeout: 10000,
    });

    console.log("latest", latest);
    

    if (!latest.data?.success) {
      throw new Error("Failed to fetch latest metal prices");
    }

    const rates = latest.data.rates;
    const usdToInrRate = rates.INR;

    if (!usdToInrRate) {
      throw new Error("USD to INR rate not available");
    }

    // STEP 2: Convert metal prices from USD to INR
    const metalsInINR = {
      gold: (1 / rates.XAU) * usdToInrRate,
      silver: (1 / rates.XAG) * usdToInrRate,
      platinum: (1 / rates.XPT) * usdToInrRate,
    };

    // STEP 3: Fetch carat data and convert per carat → per gram → INR
    const carat = await axios.get("https://api.metalpriceapi.com/v1/carat", {
      params: {
        api_key: API_KEY,
        base: "USD",
        currency: "XAU",
      },
    });

    console.log("carat==>", carat);

    const caratRatesInINR = {};
    if (carat.data?.success) {
      Object.entries(carat.data.data).forEach(
        ([caratType, pricePerCaratInUSD]) => {
          const pricePerGramInUSD = pricePerCaratInUSD * 5; // 1g = 5 carats
          caratRatesInINR[caratType] = pricePerGramInUSD * usdToInrRate;
        }
      );
    }

    // Verification log
    console.log("Verification:", {
      pureGold: metalsInINR.gold,
      gold24k: caratRatesInINR["24k"],
      difference: Math.abs(metalsInINR.gold - caratRatesInINR["24k"]),
    });

    const combinedData = {
      success: latest.data.success,
      date: dayjs().format("YYYY-MM-DD"),
      baseCurrency: "INR",
      metals: metalsInINR,
      goldCaratRates: caratRatesInINR,
      timestamp: latest.data.timestamp,
      conversionRate: usdToInrRate,
    };

    console.log("combinedData", combinedData);

    if (!metalsInINR.gold || !metalsInINR.silver || !metalsInINR.platinum) {
      throw new Error("Incomplete metal data received");
    }

    // STEP 4: Build metal price map
    const metalPrices = {
      gold: {
        "9kt": caratRatesInINR["9k"],
        "14kt": caratRatesInINR["14k"],
        "18kt": caratRatesInINR["18k"],
        "22kt": caratRatesInINR["22k"],
        "24kt": caratRatesInINR["24k"],
      },
      silver: { "925Sterling": metalsInINR.silver },
      platinum: { "100Percent": metalsInINR.platinum },
    };

    console.log("metalPrices", metalPrices);

    const apiTimestamp = new Date(combinedData.timestamp * 1000);
    const upsertOps = [];

    // for (const [purityLabel, price] of Object.entries(metalPrices.gold)) {
    //   if (!price) continue;
    //   upsertOps.push(
    //     prisma.metalPriceApi.upsert({
    //       where: {
    //         metalType_purityLabel: { metalType: "GOLD", purityLabel },
    //       },
    //       update: {
    //         pricePerGram: price,
    //         currency: BASE,
    //         updatedAt: apiTimestamp,
    //       },
    //       create: {
    //         metalType: "GOLD",
    //         purityLabel,
    //         pricePerGram: price,
    //         currency: BASE,
    //         updatedAt: apiTimestamp,
    //       },
    //     })
    //   );
    // }

    // for (const [purityLabel, price] of Object.entries(metalPrices.silver)) {
    //   if (!price) continue;
    //   upsertOps.push(
    //     prisma.metalPriceApi.upsert({
    //       where: {
    //         metalType_purityLabel: { metalType: "SILVER", purityLabel },
    //       },
    //       update: {
    //         pricePerGram: price,
    //         currency: BASE,
    //         updatedAt: apiTimestamp,
    //       },
    //       create: {
    //         metalType: "SILVER",
    //         purityLabel,
    //         pricePerGram: price,
    //         currency: BASE,
    //         updatedAt: apiTimestamp,
    //       },
    //     })
    //   );
    // }

    // for (const [purityLabel, price] of Object.entries(metalPrices.platinum)) {
    //   if (!price) continue;
    //   upsertOps.push(
    //     prisma.metalPriceApi.upsert({
    //       where: {
    //         metalType_purityLabel: { metalType: "PLATINUM", purityLabel },
    //       },
    //       update: {
    //         pricePerGram: price,
    //         currency: BASE,
    //         updatedAt: apiTimestamp,
    //       },
    //       create: {
    //         metalType: "PLATINUM",
    //         purityLabel,
    //         pricePerGram: price,
    //         currency: BASE,
    //         updatedAt: apiTimestamp,
    //       },
    //     })
    //   );
    // }

    await Promise.all(upsertOps);
    // ✅ Step 2: Update all products using full logic
    // await autoUpdateAllProducts();
    console.log(
      `[${dayjs().format("HH:mm:ss")}] ✅ Metal prices updated successfully!`
    );
  } catch (err) {
    console.error(
      `[${new Date().toISOString()}] [NODE-CRON] [ERROR]`,
      err.message
    );

    if (err.response) {
      console.error("Response error:", err.response.data);
    } else if (err.request) {
      console.error("Request error:", err.request);
    } else {
      console.error("General error:", err.stack);
    }
  }
}

 // Schedule every 1 minute (or adjust as needed)
// cron.schedule("0 6 * * *", updateLatestCombinedMetalPrices, {
//   scheduled: true,
//   timezone: "Asia/Kolkata",
// });
// cron.schedule("*/1 * * * *", updateLatestCombinedMetalPrices, {
//   scheduled: true,
//   timezone: "Asia/Kolkata",
// });