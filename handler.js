require("dotenv").config();
const nodemailer = require("nodemailer");

module.exports.sendEmail = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { receiver_email, subject, body_text } = body;

    if (!receiver_email || !subject || !body_text) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "Missing required fields" }),
      };
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // send mail and capture info
    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: receiver_email,
      subject,
      text: body_text,
    });

    // Get Ethereal preview URL (works for Ethereal SMTP)
    const previewUrl = nodemailer.getTestMessageUrl(info) || null;

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Email sent successfully!",
        messageId: info.messageId,
        previewUrl, // open this in browser to view the message
      }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Internal server error",
        error: error.message,
      }),
    };
  }
};
