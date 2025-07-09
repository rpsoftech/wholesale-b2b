import prisma from "../../config/prismaClient.js";

const paymentService = {
  //razorpay payment verify...............................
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

  //paypal payment verify...................................
  async capturePayment(orderId) {
    try {
      if (!orderId) {
        throw new Error("Order Id is required");
      }

      const request = new paypal.orders.OrdersCaptureRequest(orderId);
      request.requestBody({});
      const response = await client().execute(request);
      return response.result;
    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  },
};
export default paymentService;
