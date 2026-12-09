const { pool } = require('../config/db');

async function getTransactions(req, res, next) {
  try {
    const [accounts] = await pool.execute(
      'SELECT id, account_number FROM accounts WHERE user_id = ? LIMIT 1',
      [req.user.id]
    );

    if (accounts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Bank account not found.',
      });
    }

    const myAccountId = accounts[0].id;
    const {
      search = '',
      type = '',
      status = '',
      startDate = '',
      endDate = '',
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [
      `((t.transaction_type = 'DEBIT' AND t.sender_account_id = ?) OR (t.transaction_type = 'CREDIT' AND t.receiver_account_id = ?))`,
    ];
    const params = [myAccountId, myAccountId];

    if (search.trim()) {
      conditions.push('(t.reference_id LIKE ? OR t.description LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term);
    }

    if (type && ['DEBIT', 'CREDIT'].includes(type.toUpperCase())) {
      conditions.push('t.transaction_type = ?');
      params.push(type.toUpperCase());
    }

    if (status && ['SUCCESS', 'FAILED', 'PENDING'].includes(status.toUpperCase())) {
      conditions.push('t.status = ?');
      params.push(status.toUpperCase());
    }

    if (startDate) {
      conditions.push('DATE(t.created_at) >= ?');
      params.push(startDate);
    }

    if (endDate) {
      conditions.push('DATE(t.created_at) <= ?');
      params.push(endDate);
    }

    const whereClause = conditions.join(' AND ');

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM transactions t WHERE ${whereClause}`,
      params
    );
    const total = Number(countRows[0].total);

    const [rows] = await pool.query(
      `SELECT
         t.reference_id,
         t.amount,
         t.transaction_type,
         t.description,
         t.status,
         t.created_at,
         sa.account_number AS sender_account_number,
         su.full_name AS sender_name,
         ra.account_number AS receiver_account_number,
         ru.full_name AS receiver_name
       FROM transactions t
       LEFT JOIN accounts sa ON t.sender_account_id = sa.id
       LEFT JOIN users su ON sa.user_id = su.id
       LEFT JOIN accounts ra ON t.receiver_account_id = ra.id
       LEFT JOIN users ru ON ra.user_id = ru.id
       WHERE ${whereClause}
       ORDER BY t.created_at DESC, t.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    return res.status(200).json({
      success: true,
      transactions: rows.map((tx) => ({
        referenceId: tx.reference_id,
        amount: Number(tx.amount),
        transactionType: tx.transaction_type,
        description: tx.description,
        status: tx.status,
        createdAt: tx.created_at,
        senderAccountNumber: tx.sender_account_number,
        senderName: tx.sender_name,
        receiverAccountNumber: tx.receiver_account_number,
        receiverName: tx.receiver_name,
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getTransactionById(req, res, next) {
  try {
    const { id } = req.params;

    const [accounts] = await pool.execute(
      'SELECT id FROM accounts WHERE user_id = ? LIMIT 1',
      [req.user.id]
    );
    if (accounts.length === 0) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }
    const myAccountId = accounts[0].id;

    const [rows] = await pool.execute(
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
       WHERE t.reference_id = ?
         AND ((t.transaction_type = 'DEBIT' AND t.sender_account_id = ?)
           OR (t.transaction_type = 'CREDIT' AND t.receiver_account_id = ?))
       LIMIT 1`,
      [id, myAccountId, myAccountId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found.',
      });
    }

    const tx = rows[0];
    return res.status(200).json({
      success: true,
      transaction: {
        referenceId: tx.reference_id,
        amount: Number(tx.amount),
        transactionType: tx.transaction_type,
        description: tx.description,
        status: tx.status,
        createdAt: tx.created_at,
        senderAccountNumber: tx.sender_account_number,
        receiverAccountNumber: tx.receiver_account_number,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getTransactions, getTransactionById };
