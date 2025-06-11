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
              discountValue: Number.parseInt(item.discountValue),
              gst: Number.parseInt(item.gst) || 0,
              total: Number.parseFloat(item.total),
            })),
          },
        },
        include: {
          orderItems: {
            select: {
              id: true,
              productVariantId: true,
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
    const {
      paymentMethod,
      transactionId,
      amountPaid,
      status,
      gatewayResponse = null,
      paidAt = new Date(),
      currency = "INR",
      attemptNumber = 1,
      refunded = false,
    } = payment;

    if (!orderId || !amountPaid || !paymentMethod || !status) {
      throw new Error("Missing required payment fields.");
    }

    const createdPayment = await prisma.paymentHistory.create({
      data: {
        orderId,
        paymentMethod,
        transactionId,
        amountPaid,
        currency,
        status,
        gatewayResponse,
        attemptNumber,
        refunded,
        paidAt,
      },
    });

    if (status === "SUCCESS") {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          isPaid: true,
          paymentStatus: "SUCCESS",
          paidAt,
          transactionId,
        },
      });
    }

    return createdPayment;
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
