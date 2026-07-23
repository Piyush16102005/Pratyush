const crypto = require('crypto');

/**
 * Generates a cryptographically secure 6-digit numeric OTP code.
 * @returns {string} The generated OTP code.
 */
const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

module.exports = {
  generateOTP
};
