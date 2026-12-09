const express = require('express');
const { body } = require('express-validator');
const {
  getDashboardStats,
  getCustomers,
  createCustomer,
  updateCustomer,
  updateCustomerStatus,
  getAllTransactions,
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/customers', getCustomers);

router.post(
  '/customers',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s()]{7,20}$/)
      .withMessage('Valid phone number is required.'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters.'),
    body('accountType')
      .optional()
      .isIn(['SAVINGS', 'CHECKING'])
      .withMessage('Account type must be SAVINGS or CHECKING.'),
    body('initialBalance')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Initial balance cannot be negative.'),
    body('status')
      .optional()
      .isIn(['ACTIVE', 'INACTIVE'])
      .withMessage('Status must be ACTIVE or INACTIVE.'),
  ],
  validateRequest,
  createCustomer
);

router.put(
  '/customers/:id',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s()]{7,20}$/)
      .withMessage('Valid phone number is required.'),
    body('accountType')
      .optional()
      .isIn(['SAVINGS', 'CHECKING'])
      .withMessage('Account type must be SAVINGS or CHECKING.'),
  ],
  validateRequest,
  updateCustomer
);

router.patch(
  '/customers/:id/status',
  [
    body('status')
      .isIn(['ACTIVE', 'INACTIVE'])
      .withMessage('Status must be ACTIVE or INACTIVE.'),
  ],
  validateRequest,
  updateCustomerStatus
);

router.get('/transactions', getAllTransactions);

module.exports = router;
