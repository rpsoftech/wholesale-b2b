// utils/paypal.js
import paypal from "@paypal/checkout-server-sdk";

function environment() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  return new paypal.core.SandboxEnvironment(clientId, clientSecret); // or LiveEnvironment for production
}

function client() {
  return new paypal.core.PayPalHttpClient(environment());
}

export default { client };
