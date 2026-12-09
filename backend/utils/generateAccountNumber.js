const crypto = require('crypto');

/**
 * Generates a unique 12-digit BankEase account number starting with "4010".
 */
function generateAccountNumber() {
  const randomDigits = crypto.randomInt(10000000, 99999999).toString();
  return `4010${randomDigits}`;
}

/**
 * Generates a unique transaction reference ID prefix.
 */
function generateReferenceId() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TXN-${datePart}-${randomPart}`;
}

module.exports = {
  generateAccountNumber,
  generateReferenceId,
};
