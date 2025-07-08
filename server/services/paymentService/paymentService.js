import prisma from "../../config/prismaClient.js";

const paymentService = {
  async verifyRazorPayPayment(orderId, data) {
    const {
      razorpayPaymentId,
      status,
      amountPaid = 0,
      currency = "INR",
      gatewayResponse = {},
    } = data;

    await prisma.paymentHistory.create({
      data: {
        orderId,
        transactionId: razorpayPaymentId,
        paymentMethod: "RAZORPAY",
        status,
        amountPaid,
        currency,
        gatewayResponse,
        paidAt: status === "SUCCESS" ? new Date() : null,
      },
    });

    await prisma.order.update({
      where: { id: orderId },
      data: {
        isPaid: status === "SUCCESS",
        paymentStatus: status,
        transactionId: razorpayPaymentId,
        paidAt: status === "SUCCESS" ? new Date() : null,
      },
    });
  },
};
export default paymentService;
