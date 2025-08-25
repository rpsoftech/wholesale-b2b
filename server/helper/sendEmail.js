import transporter from "../utils/nodeMailer.js";

export const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
     from: process.env.SENDING_EMAIL,
    to,
    subject,
    html,
  });
};
