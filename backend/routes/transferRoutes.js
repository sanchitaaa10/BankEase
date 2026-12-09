const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const { createTransfer, getTransferByReference } = require('../controllers/transferController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

const transferLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: Number(process.env.TRANSFER_RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many transfer requests. Please wait a moment and try again.',
  },
});

router.use(authenticate);

router.post(
  '/',
  transferLimiter,
  [
    body('receiverAccountNumber')
      .trim()
      .notEmpty()
      .withMessage('Receiver account number is required.')
      .isLength({ min: 8, max: 20 })
      .withMessage('Please enter a valid receiver account number.'),
    body('amount')
      .notEmpty()
      .withMessage('Transfer amount is required.')
      .isFloat({ gt: 0 })
      .withMessage('Transfer amount must be greater than zero.'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 255 })
      .withMessage('Description must be 255 characters or less.'),
  ],
  validateRequest,
  createTransfer
);

router.get('/:referenceId', getTransferByReference);

module.exports = router;
