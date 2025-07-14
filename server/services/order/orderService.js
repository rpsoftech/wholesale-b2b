import prisma from "../../config/prismaClient.js";
import convertCurrency from "../../utils/currency.js";
import { getEndOfDayUTCDate, getTodayUTCDate } from "../../utils/dateUtil.js";
import { generateReadableOrderNumber } from "../../utils/generateOrder.js";
import { calculateOrderPricing } from "../../utils/orderPaymentVerify.js";
import { paginate } from "../../utils/pagination.js";
import { createPaypalOrder } from "../../utils/paypalOrderCreate.js";
import { createRazorpayOrder } from "../../utils/razorPay.js";
import { sendStockLowAlert } from "../../utils/sendStockAlert.js";

const orderService = {
  async createOrder(data) {
    try {
      const {
        customerId,
        addressId,
        paymentMethod,
        totalAmount,
        finalAmount,
        currency,
        orderItems = [],
        gstAmount = 0,
        discountAmount = 0,
        couponId = null,
      } = data;

      const enrichedOrderItems = await Promise.all(
        orderItems.map(async (item) => {
          const variant = await prisma.productVariant.findUnique({
            where: { id: item.productVariantId },
            include: {
              products: true,
              metalVariant: { include: { metalType: true } },
              metalColor: true,
              gemstoneVariant: { include: { gemstoneType: true } },
              productVariantImage: {
                take: 1,
                orderBy: { displayOrder: "asc" },
              },
              productSize: {
                take: 1,
              },
              GlobalDiscount: true,
            },
          });

          // ✅ Stock Validation
          if (!variant) {
            throw new Error(
              `Product variant not found: ${item.productVariantId}`
            );
          }

          if (variant.stock < item.quantity) {
            throw new Error(
              `Product ${variant.productVariantTitle} is out of stock or does not have enough quantity.`
            );
          }

          if (variant.stock <= 5) {
            await sendStockLowAlert(item.productVariantId);
          }

          return {
            productVariantId: variant.id,
            quantity: Number(item.quantity),
            priceAtPurchase: Number(item.priceAtPurchase),
            discountValue: Number(item.discountValue) || 0,
            gst: Number(item.gst),
            total: Number(item.total),

            // Snapshot fields
            productName: variant?.productVariantTitle || null,
            metalType: variant.metalVariant?.metalType?.name || null,
            purityLabel: variant.metalVariant?.purityLabel || null,
            metalColorName: variant.metalColor?.name || null,
            metalPrice: variant.metalVariant?.metalPriceInGram || null,
            metalWeight: variant.metalWeightInGram || null,

            origin: variant.gemstoneVariant?.origin || null,
            gemstoneShape: variant.gemstoneVariant?.shape || null,
            gemstoneType: variant.gemstoneVariant?.gemstoneType?.name || null,
            gemstoneClarity: variant.gemstoneVariant?.clarity || null,
            gemstoneCut: variant.gemstoneVariant?.cut || null,
            gemstoneColor: variant.gemstoneVariant?.color || null,
            gemstoneCenterCaratWeight: variant.gemstoneWeightInCarat || null,
            gemstoneSideCaratWeight: variant.sideDiamondWeight || null,
            sideStonePrice: variant.sideDiamondPriceCarat || null,
            gemstonePrice: variant.gemstoneVariant?.gemstonePrice || null,
            certification: variant.gemstoneVariant?.certification || null,

            imageUrl: variant.productVariantImage[0]?.imageUrl || null,
            size: variant.productSize[0]?.label?.toString() || null,

            discountName: variant.GlobalDiscount?.title || null,
            grossWeight: variant.grossWeight || null,
            gstValue: variant.gst || null,

            // Coupon (optional): inject from outer scope
            couponName: item.couponName || null,
            couponDiscountValue: item.couponDiscountValue || null,
          };
        })
      );

      const {
        itemDetails,
        totalAmountPrice,
        gstAmountPrice,
        discountAmountPrice,
      } = await calculateOrderPricing(orderItems, couponId);
      let frontendAmountToMatch = finalAmount;
      // if (currency !== "INR") {
      //   frontendAmountToMatch = await convertCurrency(
      //     finalAmount,
      //     currency,
      //     "INR"
      //   );
      // }

      // if (Number(frontendAmountToMatch) !== Number(totalAmountPrice)) {
      //   throw new Error("Total amount mismatch. Please verify your cart.");
      // }

      const payment = { totalAmountPrice, currency, paymentMethod };

      const order = await prisma.order.create({
        data: {
          orderNumber: generateReadableOrderNumber(),
          customer: {
            connect: { id: customerId },
          },
          address: {
            connect: { id: addressId },
          },
          paymentMethod,
          totalAmount: Number.parseFloat(totalAmount),
          finalAmount: Number.parseFloat(finalAmount),
          gstAmount: Number.parseFloat(gstAmountPrice),
          discountAmount: Number.parseFloat(discountAmountPrice),
          couponId,
          orderItems: {
            create: enrichedOrderItems,
          },
        },
        include: {
          orderItems: {
            select: {
              id: true,
              // productVariant: true,
              quantity: true,
              gst: true,
              total: true,
            },
          },
        },
      });
      //cart delete from customer.......................
      // await prisma.cart.delete({
      //   where: {
      //     customerId,
      //   },
      // });

      let orderDetail;
      if (paymentMethod === "RAZORPAY") {
        orderDetail = await createRazorpayOrder(order.id, currency);
        orderService.addPayment(order.id, payment);
      } else {
        orderDetail = await createPaypalOrder(order.id, currency);
        orderService.addPayment(order.id, payment);
      }
      return { ...order, orderDetail };
    } catch (error) {
      console.log("error=", error);
      throw new Error(
        "Something went wrong while creating the order, " + error.message
      );
    }
  },
  //fetch admin all Order...........................................................
  async fetchAdminAllOrder(query) {
    const {
      search,
      status,
      paymentStatus,
      paymentMethod,
      minAmount,
      maxAmount,
      transactionId,
      startDate,
      endDate,
    } = query;
    try {
      let whereFilter = {};

      //searching..........................
      if (search !== null && search !== undefined && search !== "") {
        whereFilter = {
          ...whereFilter,
          OR: [
            { orderNumber: { contains: search, mode: "insensitive" } },
            { transactionId: { contains: search, mode: "insensitive" } },
            {
              customer: {
                OR: [
                  { firstName: { contains: search, mode: "insensitive" } },
                  { lastName: { contains: search, mode: "insensitive" } },
                ],
              },
            },
          ],
        };
      }

      //status filter..................................
      if (
        paymentStatus !== null &&
        paymentStatus !== undefined &&
        paymentStatus !== "" &&
        ["PENDING", "SUCCESS", "FAILED", "REFUNDED"].includes(paymentStatus)
      ) {
        whereFilter = {
          ...whereFilter,
          paymentStatus: paymentStatus,
        };
      }
      //paymentMethod filter..................................
      if (
        paymentMethod !== null &&
        paymentMethod !== undefined &&
        paymentMethod !== "" &&
        ["RAZORPAY", "PAYPAL", "COD"].includes(paymentMethod)
      ) {
        whereFilter = {
          ...whereFilter,
          paymentMethod: paymentMethod,
        };
      }
      //minAmount & maxAmount filter..................................
      if (
        minAmount !== null &&
        minAmount !== undefined &&
        minAmount !== "" &&
        maxAmount !== null &&
        maxAmount !== undefined &&
        maxAmount !== ""
      ) {
        whereFilter = {
          ...whereFilter,
          finalAmount: {
            gte: Number.parseFloat(minAmount),
            lte: Number.parseFloat(maxAmount),
          },
        };
      } else if (
        minAmount !== null &&
        minAmount !== undefined &&
        minAmount !== ""
      ) {
        whereFilter = {
          ...whereFilter,
          finalAmount: { gte: Number.parseFloat(minAmount) },
        };
      } else if (
        maxAmount !== null &&
        maxAmount !== undefined &&
        maxAmount !== ""
      ) {
        whereFilter = {
          ...whereFilter,
          finalAmount: { lte: Number.parseFloat(maxAmount) },
        };
      }

      //date filter..................................
      if (
        startDate !== null &&
        startDate !== undefined &&
        startDate !== "" &&
        endDate !== null &&
        endDate !== undefined &&
        endDate !== ""
      ) {
        whereFilter = {
          ...whereFilter,
          createdAt: {
            gte: getTodayUTCDate(startDate),
            lte: getEndOfDayUTCDate(endDate),
          },
        };
      } else if (
        startDate !== null &&
        startDate !== undefined &&
        startDate !== ""
      ) {
        whereFilter = {
          ...whereFilter,
          createdAt: {
            gte: new Date(startDate),
          },
        };
      } else if (endDate !== null && endDate !== undefined && endDate !== "") {
        whereFilter = {
          ...whereFilter,
          createdAt: {
            lte: new Date(endDate),
          },
        };
      }

      if (status !== null && status !== undefined && status !== "") {
        whereFilter = {
          ...whereFilter,
          status: status,
        };
      }

      const totalCount = await prisma.order.count({
        where: { ...whereFilter },
      });

      const { page, limit, skip, totalPages, currentPage } = paginate(
        query,
        totalCount
      );

      const order = await prisma.order.findMany({
        where: whereFilter,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          customer: {
            select: { id: true, firstName: true, lastName: true, phone: true },
          },
          address: true,
          orderItems: {
            select: {
              id: true,
              quantity: true,
              total: true,
              productVariant: {
                select: {
                  id: true,
                  productVariantTitle: true,
                  metalVariant: {
                    select: {
                      metalType: true,
                      purityLabel: true,
                    },
                  },
                  gemstoneVariant: {
                    select: {
                      gemstoneType: true,
                      clarity: true,
                    },
                  },
                },
              },
            },
          },
          paymentHistory: true,
        },
      });
      return {
        order,
        pagination: {
          totalPages,
          currentPage,
          totalCount,
          limit,
        },
      };
    } catch (error) {
      console.log("error=", error);
      throw new Error(
        "Something went wrong while fetching the order. Please try again later."
      );
    }
  },
  async getOrderById(orderId) {
    try {
      if (!orderId) throw new Error("Order ID is required.");
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          customer: {
            select: { id: true, firstName: true, lastName: true, phone: true },
          },
          address: true,
          orderItems: {
            select: {
              id: true,
              quantity: true,
              total: true,
              productVariant: {
                select: {
                  id: true,
                  productVariantTitle: true,
                  metalVariant: {
                    select: {
                      metalType: true,
                      purityLabel: true,
                    },
                  },
                  gemstoneVariant: {
                    select: {
                      gemstoneType: true,
                      clarity: true,
                    },
                  },
                },
              },
            },
          },
          paymentHistory: true,
        },
      });
      if (!order) throw new Error("Order not found.");
      return order;
    } catch (error) {
      console.log("error=", error);
      throw new Error(
        "Something went wrong while fetching the order. Please try again later."
      );
    }
  },

  async getOrdersByCustomer(customerId) {
    if (!customerId) throw new Error("Customer ID is required.");
    return await prisma.order.findMany({
      where: { customerId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        finalAmount: true,
        paymentStatus: true,
        createdAt: true,
        orderItems: {
          include: {
            productVariant: {
              select: {
                id: true,
                productVariantTitle: true,
                productVariantSlug: true,
                productVariantImage: true,
                ProductReview: {
                  where: { customerId },
                },
              },
            },
          },
        },
      },
    });
  },

  async updateOrderStatus(orderId, status) {
    if (!orderId || !status)
      throw new Error("Order ID and new status are required.");
    return await prisma.order.update({
      where: { id: orderId },
      data: { status },
      select: { id: true, status: true },
    });
  },

  async addPayment(orderId, payment) {
    try {
      const {
        paymentMethod,
        totalAmountPrice,
        gatewayResponse = null,
        paidAt = new Date(),
        currency = "INR",
        refunded = false,
      } = payment;
      const transactionId = `TXN-${new Date().toISOString().replace(/[-:]/g, "").slice(0, 14)}-${Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase()}`;

      if (!orderId) throw new Error("Order ID is required");
      if (!paymentMethod) throw new Error("Payment method is required");
      // if (!status) throw new Error("Payment status is required");

      const previousAttempts = await prisma.paymentHistory.count({
        where: { orderId },
      });

      const attemptNumber = previousAttempts + 1;

      const createdPayment = await prisma.paymentHistory.create({
        data: {
          orderId,
          paymentMethod,
          transactionId: transactionId,
          amountPaid: Number.parseFloat(totalAmountPrice),
          currency,
          // status,
          gatewayResponse,
          attemptNumber,
          refunded,
          paidAt,
        },
      });

      // if (status.toUpperCase() === "SUCCESS") {
      //   await prisma.order.update({
      //     where: { id: orderId },
      //     data: {
      //       isPaid: true,
      //       paymentStatus: "SUCCESS",
      //       paidAt,
      //       transactionId: transactionId || null,
      //     },
      //   });
      // }

      return createdPayment;
    } catch (error) {
      console.error("Payment error:", error);
      throw new Error(
        error.message || "Something went wrong while processing the payment."
      );
    }
  },

  async getPayments(orderId) {
    if (!orderId) throw new Error("Order ID is required.");
    return await prisma.paymentHistory.findMany({
      where: { orderId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        amountPaid: true,
        status: true,
        paidAt: true,
        refunded: true,
        attemptNumber: true,
        paymentMethod: true,
      },
    });
  },
};

export default orderService;
