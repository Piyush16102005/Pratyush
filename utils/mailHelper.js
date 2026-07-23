const { transporter } = require('../config/mail');

/**
 * Sends a registration/verification OTP email.
 * @param {string} email - Destination email address
 * @param {string} name - Recipient's name
 * @param {string} otp - The 6-digit OTP code
 */
const sendOtpEmail = async (email, name, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || '"Pratyush Quick Commerce" <no-reply@pratyush.com>',
    to: email,
    subject: 'Verify Your Email - Pratyush Quick Commerce',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #ff3e6c; text-align: center;">Welcome to Pratyush!</h2>
        <p>Hello ${name},</p>
        <p>Thank you for signing up with Pratyush, your fast quick commerce delivery app. Please verify your email address to active your account.</p>
        <div style="background-color: #f7f9fc; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e2229;">${otp}</span>
        </div>
        <p style="font-size: 14px; color: #64748b;">This OTP code is valid for 10 minutes. If you did not request this code, please ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="font-size: 12px; color: #8a8f98; text-align: center;">Pratyush Quick Commerce Inc.</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

/**
 * Sends a password reset email.
 * @param {string} email - Destination email address
 * @param {string} name - Recipient's name
 * @param {string} resetUrl - Direct password reset link URL
 */
const sendPasswordResetEmail = async (email, name, resetUrl) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || '"Pratyush Quick Commerce" <no-reply@pratyush.com>',
    to: email,
    subject: 'Password Reset Request - Pratyush Quick Commerce',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #ff3e6c; text-align: center;">Password Reset Request</h2>
        <p>Hello ${name},</p>
        <p>You requested to reset your password for your Pratyush account. Please click the button below to proceed.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: linear-gradient(135deg, #ff3e6c, #ff7e40); color: #ffffff; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 8px; display: inline-block;">Reset Password</a>
        </div>
        <p>If the button doesn't work, you can copy and paste the following link directly into your browser:</p>
        <p style="word-break: break-all; font-size: 14px; color: #ff3e6c;">${resetUrl}</p>
        <p style="font-size: 14px; color: #64748b;">This link is valid for 1 hour. If you did not request this, please ignore this email and your password will remain secure.</p>
        <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="font-size: 12px; color: #8a8f98; text-align: center;">Pratyush Quick Commerce Inc.</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendOtpEmail,
  sendPasswordResetEmail
};
