import nodemailer from "nodemailer";

// const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: {
//     // eslint-disable-next-line no-undef
//     user: process.env.SENDING_EMAIL,
//     // eslint-disable-next-line no-undef
//     pass: process.env.SENDING_PASSWORD,
//   },
// });

const transporter = nodemailer.createTransport({
  host: "smtpout.secureserver.net",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SENDING_EMAIL,
    pass: process.env.SENDING_PASSWORD,
  },
});

export default transporter;
