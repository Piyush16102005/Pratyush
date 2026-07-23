const nodemailer = require('nodemailer');

let transporter;

const isConfigured = !!(process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS);

if (isConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: parseInt(process.env.EMAIL_PORT) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
} else {
  // Local fallback: Mock logger for development convenience
  transporter = {
    sendMail: async (mailOptions) => {
      console.log('\n==================================================');
      console.log('📬  [MOCK EMAIL SERVICE]  📬');
      console.log(`To      : ${mailOptions.to}`);
      console.log(`Subject : ${mailOptions.subject}`);
      console.log('--------------------------------------------------');
      console.log(mailOptions.text || mailOptions.html);
      console.log('==================================================\n');
      return { messageId: `mock-id-${Date.now()}` };
    }
  };
}

module.exports = {
  transporter,
  isConfigured
};
