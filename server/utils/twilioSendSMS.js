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
    `Your OTP is ${code}. It is valid for ${validity} minutes. Do not share it. – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

  WELCOME: ({ name }) =>
    `Welcome ${name}! Your account has been registered. Please verify your account by checking your email. – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

  ORDER_CONFIRM: ({ orderId, trackingUrl }) =>
    `Your order #${orderId} has been confirmed. Track here: ${trackingUrl} – ${process.env.SMS_BRAND_NAME || "YourCompany"}`,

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
