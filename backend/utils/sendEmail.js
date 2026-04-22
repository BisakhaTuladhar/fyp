import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  // Create reusable transporter object using the default SMTP transport
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    // Adding custom header to avoid spam filters in some dev/test environments
    headers: {
      'X-Entity-Ref-ID': 'TreTies-Automation'
    }
  });

  const message = {
    from: `${process.env.FROM_NAME || 'TreTies Platform'} <${process.env.FROM_EMAIL || 'noreply@treties.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || null
  };

  const info = await transporter.sendMail(message);

  console.log('Message sent: %s', info.messageId);
};

export default sendEmail;
