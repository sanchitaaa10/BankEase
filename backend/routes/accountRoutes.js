const express = require('express');
const { getMyAccount, getBalance } = require('../controllers/accountController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/my-account', getMyAccount);
router.get('/balance', getBalance);

module.exports = router;
