import prisma from "../../config/prismaClient.js";
import { generateReadableOrderNumber } from "../../utils/generateOrder.js";

const orderService = {
  async createOrder(data) {
    try {
      const {
        customerId,
        addressId,
        paymentMethod,
        totalAmount,
        finalAmount,
        orderItems = [],
        gstAmount = 0,
        discountAmount = 0,
        couponId = null,
      } = data;

      console.log("data=", data);

      if (
        !customerId ||
        !paymentMethod ||
        !totalAmount ||
        !finalAmount ||
        orderItems.length === 0
      ) {
        throw new Error("Missing required fields for order creation.");
      }

      return await prisma.order.create({
        data: {
          orderNumber: generateReadableOrderNumber(),
          customerId,
          addressId,
          paymentMethod,
          totalAmount: Number.parseFloat(totalAmount),
          finalAmount: Number.parseFloat(finalAmount),
          gstAmount: Number.parseFloat(gstAmount),
          discountAmount: Number.parseFloat(discountAmount),
          couponId,
          orderItems: {
            create: orderItems.map((item) => ({
              productVariantId: item.productVariantId,
              quantity: Number.parseInt(item.quantity) || 1,
              priceAtPurchase: Number.parseFloat(item.priceAtPurchase),
              discountValue: Number.parseFloat(item.discountValue) || 0,
              gst: Number.parseFloat(item.gst) || 0,
              total: Number.parseFloat(item.total),
            })),
          },
        },
        include: {
          orderItems: {
            select: {
              id: true,
              productVariant: true,
              quantity: true,
              gst: true,
              total: true,
            },
          },
        },
      });
    } catch (error) {
      console.log("error=", error);
      throw new Error("Something went wrong while creating the order.");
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
        transactionId,
        amountPaid,
        status,
        gatewayResponse = null,
        paidAt = new Date(),
        currency = "INR",
        refunded = false,
      } = payment;

      if (!orderId) throw new Error("Order ID is required");
      if (!paymentMethod) throw new Error("Payment method is required");
      if (!status) throw new Error("Payment status is required");

      const previousAttempts = await prisma.paymentHistory.count({
        where: { orderId },
      });

      const attemptNumber = previousAttempts + 1;

      const createdPayment = await prisma.paymentHistory.create({
        data: {
          orderId,
          paymentMethod,
          transactionId:
            transactionId ||
            `TXN-${new Date().toISOString().replace(/[-:]/g, "").slice(0, 14)}-${Math.random()
              .toString(36)
              .substring(2, 8)
              .toUpperCase()}`,
          amountPaid: Number.parseFloat(amountPaid),
          currency,
          status,
          gatewayResponse,
          attemptNumber,
          refunded,
          paidAt,
        },
      });

      if (status.toUpperCase() === "SUCCESS") {
        await prisma.order.update({
          where: { id: orderId },
          data: {
            isPaid: true,
            paymentStatus: "SUCCESS",
            paidAt,
            transactionId: transactionId || null,
          },
        });
      }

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
