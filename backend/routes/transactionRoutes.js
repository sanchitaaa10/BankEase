const express = require('express');
const { getTransactions, getTransactionById } = require('../controllers/transactionController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', getTransactions);
router.get('/:id', getTransactionById);

module.exports = router;
