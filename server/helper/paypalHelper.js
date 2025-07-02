import paypal from "@paypal/checkout-server-sdk";
import paypalClient from "../utils/paypal.js";

export const createPaypalOrder = async (order) => {
  const request = new paypal.orders.OrdersCreateRequest();
  request.prefer("return=representation");
  request.requestBody({
    intent: "CAPTURE",
    purchase_units: [
      {
        amount: {
          currency_code: "USD",
          value: order.finalAmount.toFixed(2),
        },
      },
    ],
  });

  const response = await paypalClient.client().execute(request);
  return { orderID: response.result.id };
};
