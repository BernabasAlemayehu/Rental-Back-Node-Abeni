import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
  port: parseInt(process.env.EMAIL_PORT || '2525'),
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async (to: string, subject: string, text: string) => {
  try {
    const info = await transporter.sendMail({
      from: '"Commercial ERP" <noreply@propertyerp.com>',
      to,
      subject,
      text,
    });
    console.log("Email sent: %s", info.messageId);
    return true;
  } catch (error) {
    console.error("Email Error: ", error);
    return false;
  }
};

export const sendSMS = async (to: string, message: string) => {
  // Placeholder for SMS integration (e.g., Twilio, Infobip)
  console.log(`[SMS MOCK] To: ${to}, Message: ${message}`);
  return true;
};
