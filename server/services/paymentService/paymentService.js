import prisma from "../../config/prismaClient.js";
import { sendEmail } from "../../helper/sendEmail.js";
import { getOrderConfirmationTemplate } from "../../template/orderConfirmation.js";

const paymentService = {
  //razorpay payment verify...............................
  async verifyRazorPayPayment(data) {
    try {
      const {
        status,
        razorpayPaymentId,
        razorpayOrderId,
        razorpaySignatureId,
        orderId,
      } = data;

      const findOrder = await prisma.order.findFirst({
        where: {
          id: orderId,
        },
        select: {
          customer: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              id: true
            },
          },
          address: true,
          orderItems: true,
          finalAmount: true,
          baseAmount:true,
          createdAt: true,
          orderNumber: true,
          discountAmount: true,
          gstAmount: true,
        },
      });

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
          paymentStatus: status === "SUCCESS" ? status : "FAILED",
          razorpayOrderId: razorpayOrderId,
          paidAt: status === "SUCCESS" ? new Date() : null,
        },
      });


      // add to cart remove
      await prisma.cart.delete({
        where: {
          customerId: findOrder.customer.id
        },
      });

      
   
      console.log("find order is",findOrder);
      
      

      const emailHtml = getOrderConfirmationTemplate({
        customerName: `${findOrder?.customer?.firstName} ${findOrder?.customer?.lastName}`,
        orderId: findOrder.orderNumber,
        items: findOrder.orderItems,
        totalAmount: findOrder?.finalAmount || 0,
        subtotal:findOrder?.baseAmount || 0,
        discountAmount: findOrder?.discountAmount || 0,
        gstAmount: findOrder?.gstAmount || 0,
        orderDate: findOrder.createdAt,
        orderNumber: findOrder?.orderNumber
      });

      sendEmail({
        to:  findOrder?.customer?.email,
        subject: `Your Order ${findOrder.orderNumber} Confirmation`,
        html: emailHtml,
      });


    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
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


  //paypal payment verify...................................
  async verifyPayPalPayment(data) {
    try {
      const { paypalOrderId, orderId } = data;

      // Step 1: Get PayPal access token
      const auth = Buffer.from(
        `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
      ).toString("base64");

      const tokenResponse = await fetch(
        `${process.env.PAYPAL_API_BASE}/v1/oauth2/token`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: "grant_type=client_credentials",
        }
      );

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      // Step 2: Verify payment by fetching PayPal order details
      const verifyResponse = await fetch(
        `${process.env.PAYPAL_API_BASE}/v2/checkout/orders/${paypalOrderId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      const orderDetails = await verifyResponse.json();

      if (orderDetails.status !== "COMPLETED") {
        throw new Error("Payment not completed");
      }

      const findOrder = await prisma.order.findFirst({
        where: { id: orderId },
        select: {
          customer: { select: { firstName: true, lastName: true, email: true, id: true } },
          address: true,
          orderItems: true,
          finalAmount: true,
          createdAt: true,
          orderNumber: true,
          discountAmount: true,
          gstAmount: true,
        },
      });

      // Save payment info
      await prisma.paymentHistory.update({
        where: { orderId },
        data: {
          paypalOrderId,
          paymentMethod: "PAYPAL",
          status: "SUCCESS",
          paidAt: new Date(),
        },
      });

      await prisma.order.update({
        where: { id: orderId },
        data: {
          isPaid: true,
          paymentStatus: "SUCCESS",
          paidAt: new Date(),
          paymentId: paypalOrderId,
        },
      });


      // add to cart remove
      await prisma.cart.delete({
        where: {
          customerId: findOrder.customer.id
        },
      });

      // Send email
      const emailHtml = getOrderConfirmationTemplate({
        customerName: `${findOrder?.customer?.firstName} ${findOrder?.customer?.lastName}`,
        orderId: findOrder.orderNumber,
        items: findOrder.orderItems,
        totalAmount: findOrder.finalAmount,
        discountAmount: findOrder.discountAmount,
        gstAmount: findOrder.gstAmount,
        orderDate: findOrder.createdAt,
        orderNumber: findOrder?.orderNumber
      });

      sendEmail({
        to: findOrder?.customer?.email,
        subject: `Your Order ${findOrder.orderNumber} Confirmation`,
        html: emailHtml,
      });

    } catch (error) {
      throw new Error("Something went wrong " + error.message);
    }
  }





};
export default paymentService;
