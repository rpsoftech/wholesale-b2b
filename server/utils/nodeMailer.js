import nodemailer from "nodemailer";

// SMTP config — defaults to Gmail. Override via .env for other providers.
//   SMTP_HOST=smtp.gmail.com (default)
//   SMTP_PORT=465 (default)
//   SMTP_SECURE=true (default — for port 465)
// Pooling keeps TLS connections warm so every login doesn't pay a fresh handshake.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 465,
  secure: String(process.env.SMTP_SECURE ?? "true") === "true",
  auth: {
    user: process.env.SENDING_EMAIL,
    pass: process.env.SENDING_PASSWORD,
  },
  pool: true,
  maxConnections: 3,
  maxMessages: 100,
  // Gmail's first greeting can take 5–15s on some networks. The win from pooling
  // comes on SUBSEQUENT sends — the warm connection skips TLS+greeting entirely.
  connectionTimeout: 30_000,
  greetingTimeout: 30_000,
  socketTimeout: 60_000,
});

export default transporter;
