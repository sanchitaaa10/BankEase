const express = require('express');
const { body } = require('express-validator');
const { getProfile, updateProfile } = require('../controllers/profileController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', getProfile);

router.put(
  '/',
  [
    body('fullName')
      .trim()
      .notEmpty()
      .withMessage('Full name is required.')
      .isLength({ min: 2, max: 120 })
      .withMessage('Full name must be between 2 and 120 characters.'),
    body('phone')
      .trim()
      .notEmpty()
      .withMessage('Phone number is required.')
      .matches(/^[0-9+\-\s()]{7,20}$/)
      .withMessage('Please enter a valid phone number.'),
  ],
  validateRequest,
  updateProfile
);

module.exports = router;
