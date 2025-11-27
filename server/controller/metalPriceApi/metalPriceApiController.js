import axios from "axios";
import dayjs from "dayjs";
import prisma from "../../config/prismaClient.js";
import { generateSlug } from "../../utils/autogenerateSlug.js";
import { calculateFinalProductCost } from "../../helper/productPriceCalculation.js";

const API_KEY = process.env.METALPRICE_API_KEY;
const BASE = "INR";

const metalPriceApiController = {
  async UpdateMetalPrice(req, res) {
    console.log(
      `[${new Date().toISOString()}] [API] Metal price update started...`
    );

    try {
      if (!API_KEY) {
        return res.status(400).json({
          success: false,
          error: "MetalPrice API key is not configured",
        });
      }

      // STEP 1: Fetch latest metal prices in USD base with gram units
      const latest = await axios.get(
        "https://api.metalpriceapi.com/v1/latest",
        {
          params: {
            api_key: API_KEY,
            base: "USD",
            currencies: "XAU,XAG,XPT,INR",
            unit: "gram",
          },
          timeout: 10000,
        }
      );

      if (!latest.data?.success) {
        return res.status(502).json({
          success: false,
          error: "Failed to fetch latest metal prices from external API",
        });
      }

      const rates = latest.data.rates;
      const usdToInrRate = rates.INR;

      if (!usdToInrRate) {
        return res.status(502).json({
          success: false,
          error: "USD to INR rate not available",
        });
      }

      // STEP 2: Convert metal prices from USD per gram to INR per gram
      const metalsInINRPerGram = {
        gold: (1 / rates.XAU) * usdToInrRate,
        silver: (1 / rates.XAG) * usdToInrRate,
        platinum: (1 / rates.XPT) * usdToInrRate,
      };

      console.log("Raw metal prices in INR per gram:", metalsInINRPerGram);

      // STEP 3: Fetch carat data
      const carat = await axios.get("https://api.metalpriceapi.com/v1/carat", {
        params: {
          api_key: API_KEY,
          base: "USD",
          currency: "XAU",
        },
      });

      console.log("Carat data (USD per carat):", carat.data);

      // STEP 4: Convert carat prices from USD per carat to INR per gram
      const caratRatesInINR = {};
      if (carat.data?.success) {
        Object.entries(carat.data.data).forEach(
          ([caratType, pricePerCaratInUSD]) => {
            const pricePerCaratInINR = pricePerCaratInUSD * usdToInrRate;
            const pricePerGramInINR = pricePerCaratInINR / 0.2;
            caratRatesInINR[caratType] = pricePerGramInINR;
          }
        );
      }

      console.log("Carat prices converted to INR per gram:", caratRatesInINR);

      const combinedData = {
        success: latest.data.success,
        date: dayjs().format("YYYY-MM-DD"),
        baseCurrency: "INR",
        unit: "gram",
        metals: metalsInINRPerGram,
        goldCaratRates: caratRatesInINR,
        timestamp: latest.data.timestamp,
        conversionRate: usdToInrRate,
      };

      console.log("Combined Metal Data:", combinedData);

      // STEP 5: Build metal price map for database
      const metalPrices = {
        gold: {
          "24kt": caratRatesInINR["24k"] || metalsInINRPerGram.gold,
          "22kt": caratRatesInINR["22k"],
          "18kt": caratRatesInINR["18k"],
          "14kt": caratRatesInINR["14k"],
          "10kt": caratRatesInINR["10k"],
          "9kt": caratRatesInINR["9k"],
          "21kt": caratRatesInINR["21k"],
          "21.6kt": caratRatesInINR["21.6k"],
        },
        silver: {
          "925Sterling": metalsInINRPerGram.silver,
        },
        platinum: {
          "100Percent": metalsInINRPerGram.platinum,
        },
      };

      console.log("Final Metal Prices in INR per gram:");
      console.log("=== GOLD ===");
      Object.entries(metalPrices.gold).forEach(([purity, price]) => {
        console.log(`${purity}: ₹${price?.toFixed(2)}/gram`);
      });
      console.log("=== SILVER ===");
      Object.entries(metalPrices.silver).forEach(([purity, price]) => {
        console.log(`${purity}: ₹${price?.toFixed(2)}/gram`);
      });
      console.log("=== PLATINUM ===");
      Object.entries(metalPrices.platinum).forEach(([purity, price]) => {
        console.log(`${purity}: ₹${price?.toFixed(2)}/gram`);
      });

      // STEP 6: Fetch metal variants from database
      const metalVariants = await prisma.metalVariant.findMany({
        include: {
          metalType: true,
        },
      });

      console.log(`Found ${metalVariants.length} metal variants`);

      // Better mapping function with fallbacks
      const getPriceForVariant = (variant) => {
        const purity = variant.purityLabel.toUpperCase().trim();

        switch (variant.metalType.name) {
          case "GOLD":
            const goldMapping = {
              "24K": metalPrices.gold["24kt"],
              "22K": metalPrices.gold["22kt"],
              "18K": metalPrices.gold["18kt"],
              "14K": metalPrices.gold["14kt"],
              "10K": metalPrices.gold["10kt"],
              "9K": metalPrices.gold["9kt"],
              "21K": metalPrices.gold["21kt"],
              "21.6K": metalPrices.gold["21.6kt"],
            };

            return (
              goldMapping[purity] ||
              Object.entries(goldMapping).find(
                ([key]) => purity.includes(key) || key.includes(purity)
              )?.[1]
            );

          case "SILVER":
            if (purity === "925") {
              return metalPrices.silver["925Sterling"];
            }
            break;

          case "PLATINUM":
            if (purity === "100") {
              return metalPrices.platinum["100Percent"];
            }
            break;
        }

        return null;
      };

      // Process each variant
      const updateOperations = [];
      let updatedCount = 0;

      for (const variant of metalVariants) {
        try {
          const newPrice = getPriceForVariant(variant);

          if (!newPrice) {
            console.log(
              `❌ No matching price found for ${variant.metalType.name} ${variant.purityLabel}`
            );
            continue;
          }
          // Add 9% to the price
          const priceWith9Percent = newPrice * 1.09;

          // Round to 2 decimal places for consistency
          const roundedNewPrice = Math.round(priceWith9Percent * 100) / 100;

          // Round to 2 decimal places for consistency
          // const roundedNewPrice = Math.round(newPrice * 100) / 100;
          const currentPrice = variant.metalPriceInGram;

          // Check if price actually changed (with small threshold to avoid floating point issues)
          const priceChanged = Math.abs(roundedNewPrice - currentPrice) > 0.01;

          if (priceChanged) {
            console.log(
              `🔄 Updating ${variant.metalType.name} ${variant.purityLabel}: ${currentPrice} → ${roundedNewPrice}`
            );

            // Generate new slug with updated price
            const updatedSlug = generateSlug(
              `${variant.metalType.name}-${variant.purityLabel}-${roundedNewPrice}`
            );

            // Update metal variant with new slug
            updateOperations.push(
              prisma.metalVariant.update({
                where: { id: variant.id },
                data: {
                  metalPriceInGram: roundedNewPrice,
                  metalVariantSlug: updatedSlug,
                  updatedAt: new Date(),
                },
              })
            );

            // Create history record
            updateOperations.push(
              prisma.metalVariantHistory.create({
                data: {
                  metalVariantId: variant.id,
                  metalTypeId: variant.metalTypeId,
                  purityLabel: variant.purityLabel,
                  metalPriceInGram: roundedNewPrice,
                  byBackPrice: variant.byBackPrice || 0,
                  updatedAt: new Date(),
                },
              })
            );

            // Update all affected product variants
            const relatedVariants = await prisma.productVariant.findMany({
              where: { metalVariantId: variant.id },
              include: {
                gemstoneVariant: true,
                MakingChargeWeightRange: true,
                GlobalDiscount: true,
                GemstoneDiscount: true,
              },
            });

            console.log(
              `Found ${relatedVariants.length} related product variants for ${variant.metalType.name} ${variant.purityLabel}`
            );

            // Update each related product variant
            for (const productVariant of relatedVariants) {
              const metalVariant = { metalPriceInGram: roundedNewPrice };
              const { final, finalWithGst, metalCost } =
                calculateFinalProductCost(
                  productVariant,
                  metalVariant,
                  productVariant.gemstoneVariant,
                  productVariant.MakingChargeWeightRange,
                  productVariant.GemstoneDiscount,
                  productVariant.GlobalDiscount
                );

              updateOperations.push(
                prisma.productVariant.update({
                  where: { id: productVariant.id },
                  data: {
                    sellingPrice: final,
                    finalPrice: finalWithGst,
                    metalPrice: metalCost,
                    updatedAt: new Date(),
                  },
                })
              );
            }

            updatedCount++;
          } else {
            console.log(
              `✅ No change for ${variant.metalType.name} ${variant.purityLabel}: ${currentPrice}`
            );
          }
        } catch (error) {
          console.error(`💥 Error processing variant ${variant.id}:`, error);
        }
      }

      // Execute all update operations
      if (updateOperations.length > 0) {
        try {
          console.log(
            `📊 Executing ${updateOperations.length} database operations...`
          );
          await prisma.$transaction(updateOperations);
          console.log(
            `✅ Successfully updated ${updatedCount} metal variants and their related product variants`
          );
        } catch (error) {
          console.error("❌ Database transaction failed:", error);
          return res.status(500).json({
            success: false,
            error: "Database update failed",
            details: error.message,
          });
        }
      } else {
        console.log("ℹ️ No metal variants needed updates");
      }

      console.log(
        `[${dayjs().format("HH:mm:ss")}] ✅ Metal prices update completed!`
      );

      return res.status(200).json({
        ...combinedData,
        variantsUpdated: updatedCount,
        totalVariants: metalVariants.length,
        message: "Metal prices updated successfully",
      });
    } catch (err) {
      console.error(`[${new Date().toISOString()}] [ERROR]`, err.message);

      let statusCode = 500;
      let errorMessage = err.message;

      if (err.response) {
        statusCode = 502;
        errorMessage = "External API error";
        console.error("Response error:", err.response.data);
      } else if (err.request) {
        statusCode = 504;
        errorMessage = "External API request timeout";
        console.error("Request error:", err.request);
      } else {
        console.error("General error:", err.stack);
      }

      return res.status(statusCode).json({
        success: false,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }
  },
};

export default metalPriceApiController;
