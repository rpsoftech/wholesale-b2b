import twilio from "twilio";
import { configDotenv } from "dotenv";
configDotenv();

const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

// message enum
const SmsTypes = {
  OTP: "OTP",
  WELCOME: "WELCOME",
  ORDER_CONFIRM: "ORDER_CONFIRM",
  PAYMENT_SUCCESS: "PAYMENT_SUCCESS",
  APPOINTMENT: "APPOINTMENT",
  PROMOTIONAL: "PROMOTIONAL",
  CUSTOM: "CUSTOM",
};

// standard message templates
const smsTemplates = {
  OTP: ({ code, validity = 10 }) =>
    `Your one-time password (OTP) is ${code}. This code will expire in ${validity} minutes. For security reasons, please do not share this code with anyone. – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

  WELCOME: ({ name }) =>
    `Dear ${name}, welcome to our community! Your account has been successfully registered. To complete your registration, please verify your account through the confirmation email we've sent. Thank you for choosing us. – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

  ORDER_CONFIRM: ({ orderId, trackingUrl }) =>
    `Thank you for your order! Your order #${orderId} has been confirmed and is being processed. Track your shipment here: ${trackingUrl}. For any assistance, please contact our support team. – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

  PAYMENT_SUCCESS: ({ amount, orderId }) =>
    `Payment of ₹${amount} received successfully for Order #${orderId}. Thank you! – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

  APPOINTMENT: ({ date, time, contact }) =>
    `Reminder: You have an appointment on ${date} at ${time}. Call ${contact} to reschedule. – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

  PROMOTIONAL: ({ offer, link }) =>
    `${offer}. Shop now: ${link}. T&C apply. To opt out, reply STOP. – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

  CUSTOM: ({ message }) => message,
};

// SMS Worker using Messaging Service SID
const sendTwilioSMS = async (to, type = SmsTypes.CUSTOM, data = {}) => {
  try {
    if (!smsTemplates[type]) {
      throw new Error(`Unsupported SMS type: ${type}`);
    }

    const body = smsTemplates[type](data);

    const message = await client.messages.create({
      body,
      messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID,
      to,
    });

    console.log(`✅ SMS sent to ${to}: SID = ${message.sid}`);
    return message;
  } catch (error) {
    console.error(`❌ SMS failed: ${error.message}`);
    throw error;
  }
};

export { sendTwilioSMS, SmsTypes };
