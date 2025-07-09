import prisma from "../../config/prismaClient.js";

const paymentService = {
  async verifyRazorPayPayment(data) {
    const {
      status,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignatureId,
      orderId,
    } = data;

    await prisma.paymentHistory.update({
      where: {
        orderId: orderId,
      },
      data: {
        razorpayPaymentId: razorpayPaymentId,
        razorpaySignature: razorpaySignatureId,
        razorpayOrderId: razorpayOrderId,
        paymentMethod: "RAZORPAY",
        status,
        paidAt: status === "SUCCESS" ? new Date() : null,
      },
    });

    await prisma.order.update({
      where: { id: orderId },
      data: {
        isPaid: status === "SUCCESS",
        paymentStatus: status,
        razorpayOrderId: razorpayOrderId,
        paidAt: status === "SUCCESS" ? new Date() : null,
      },
    });
  },
};
export default paymentService;
