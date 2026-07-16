const nodemailer = require('nodemailer');

/**
 * Creates a reusable Nodemailer transporter from SMTP env vars.
 * Works with any SMTP provider (Mailtrap for dev, Gmail App Password,
 * SendGrid, etc.) - just swap the .env values.
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

/**
 * Sends an email. Throws if sending fails so the caller can decide
 * how to handle it (e.g. still let registration succeed but log the issue).
 */
const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'UniEvent <no-reply@unievent.app>',
    to,
    subject,
    html,
  });
};

/**
 * Sends the email verification link to a newly registered user.
 */
const sendVerificationEmail = async ({ to, fullName, verificationCode }) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <h2 style="color:#0F172A;">Welcome to UniEvent, ${fullName}!</h2>
      <p style="color:#334155; font-size: 15px; line-height: 1.6;">
        Use the code below to verify your email address and activate your account.
      </p>
      <div style="margin-top: 24px; padding: 18px 22px; background-color:#f8fafc; border-radius:12px; text-align:center;">
        <p style="margin:0; color:#0f172a; font-size:28px; letter-spacing:4px; font-weight:700;">
          ${verificationCode}
        </p>
      </div>
      <p style="color:#94A3B8; font-size: 13px; margin-top: 24px;">
        This code expires in 24 hours. If you didn't create this account, you can ignore this email.
      </p>
    </div>
  `;

  await sendEmail({ to, subject: 'Your UniEvent verification code', html });
};

module.exports = { sendEmail, sendVerificationEmail };
