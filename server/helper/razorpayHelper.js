import Razorpay from "razorpay";

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

export const createRazorpayOrder = async (order) => {
  const razorpayOrder = await razorpayInstance.orders.create({
    amount: Math.round(order.finalAmount * 100),
    currency: "INR",
    receipt: order.orderNumber,
    payment_capture: 1,
  });

  return {
    razorpayOrderId: razorpayOrder.id,
    currency: razorpayOrder.currency,
    amount: razorpayOrder.amount,
  };
};
