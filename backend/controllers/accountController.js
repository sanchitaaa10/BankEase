const { pool } = require('../config/db');

const DEMO_BANK_CODE = 'BNKE0004010';

async function getMyAccount(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
         u.full_name,
         u.email,
         u.phone,
         a.id AS account_internal_id,
         a.account_number,
         a.account_type,
         a.balance,
         a.status,
         a.created_at
       FROM accounts a
       INNER JOIN users u ON a.user_id = u.id
       WHERE a.user_id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No bank account found for this user.',
      });
    }

    const account = rows[0];

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS totalTransactions
       FROM transactions
       WHERE (transaction_type = 'DEBIT' AND sender_account_id = ?)
          OR (transaction_type = 'CREDIT' AND receiver_account_id = ?)`,
      [account.account_internal_id, account.account_internal_id]
    );

    const [recentRows] = await pool.execute(
      `SELECT
         t.reference_id,
         t.amount,
         t.transaction_type,
         t.description,
         t.status,
         t.created_at,
         sa.account_number AS sender_account_number,
         ra.account_number AS receiver_account_number
       FROM transactions t
       LEFT JOIN accounts sa ON t.sender_account_id = sa.id
       LEFT JOIN accounts ra ON t.receiver_account_id = ra.id
       WHERE (t.transaction_type = 'DEBIT' AND t.sender_account_id = ?)
          OR (t.transaction_type = 'CREDIT' AND t.receiver_account_id = ?)
       ORDER BY t.created_at DESC, t.id DESC
       LIMIT 5`,
      [account.account_internal_id, account.account_internal_id]
    );

    return res.status(200).json({
      success: true,
      account: {
        customerName: account.full_name,
        accountNumber: account.account_number,
        accountType: account.account_type,
        status: account.status,
        openingDate: account.created_at,
        balance: Number(account.balance),
        bankCode: DEMO_BANK_CODE,
        totalTransactions: Number(countRows[0].totalTransactions),
      },
      recentTransactions: recentRows.map((tx) => ({
        referenceId: tx.reference_id,
        amount: Number(tx.amount),
        transactionType: tx.transaction_type,
        description: tx.description,
        status: tx.status,
        createdAt: tx.created_at,
        senderAccountNumber: tx.sender_account_number,
        receiverAccountNumber: tx.receiver_account_number,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function getBalance(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT account_number, balance, status FROM accounts WHERE user_id = ? LIMIT 1',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No bank account found for this user.',
      });
    }

    return res.status(200).json({
      success: true,
      accountNumber: rows[0].account_number,
      balance: Number(rows[0].balance),
      status: rows[0].status,
      currency: 'USD',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMyAccount, getBalance };
