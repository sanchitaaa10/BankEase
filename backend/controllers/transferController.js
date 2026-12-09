const { pool } = require('../config/db');
const { executeTransfer } = require('../services/transferService');

async function createTransfer(req, res, next) {
  try {
    const { receiverAccountNumber, amount, description } = req.body;
    const idempotencyKey =
      req.headers['idempotency-key'] || req.body.idempotencyKey || null;

    const result = await executeTransfer({
      userId: req.user.id,
      receiverAccountNumber,
      amount,
      description,
      idempotencyKey,
    });

    return res.status(201).json({
      success: true,
      message: 'Fund transfer completed successfully.',
      transfer: result,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({
        success: false,
        code: err.code,
        message: err.message,
      });
    }
    next(err);
  }
}

async function getTransferByReference(req, res, next) {
  try {
    const { referenceId } = req.params;

    const [accounts] = await pool.execute(
      'SELECT id FROM accounts WHERE user_id = ? LIMIT 1',
      [req.user.id]
    );
    const myAccountId = accounts.length > 0 ? accounts[0].id : null;

    const [rows] = await pool.execute(
      `SELECT
         t.reference_id,
         t.amount,
         t.transaction_type,
         t.description,
         t.status,
         t.created_at,
         sa.account_number AS sender_account_number,
         ra.account_number AS receiver_account_number,
         t.sender_account_id,
         t.receiver_account_id
       FROM transactions t
       LEFT JOIN accounts sa ON t.sender_account_id = sa.id
       LEFT JOIN accounts ra ON t.receiver_account_id = ra.id
       WHERE t.reference_id = ? OR t.reference_id LIKE ?
       ORDER BY t.id ASC`,
      [referenceId, `${referenceId}-%`]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transfer record not found.',
      });
    }

    const authorizedRows =
      req.user.role === 'ADMIN'
        ? rows
        : rows.filter(
            (r) =>
              (r.transaction_type === 'DEBIT' && r.sender_account_id === myAccountId) ||
              (r.transaction_type === 'CREDIT' && r.receiver_account_id === myAccountId)
          );

    if (authorizedRows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this transfer.',
      });
    }

    const tx = authorizedRows[0];
    return res.status(200).json({
      success: true,
      transfer: {
        referenceId: tx.reference_id,
        amount: Number(tx.amount),
        transactionType: tx.transaction_type,
        description: tx.description,
        status: tx.status,
        senderAccountNumber: tx.sender_account_number,
        receiverAccountNumber: tx.receiver_account_number,
        createdAt: tx.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { createTransfer, getTransferByReference };
