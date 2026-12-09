const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { generateAccountNumber, generateReferenceId } = require('../utils/generateAccountNumber');

async function getDashboardStats(req, res, next) {
  try {
    const [[customerCount]] = await pool.execute(
      "SELECT COUNT(*) AS totalCustomers FROM users WHERE role = 'CUSTOMER'"
    );
    const [[accountStats]] = await pool.execute(
      `SELECT
         SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS activeAccounts,
         SUM(CASE WHEN status = 'INACTIVE' THEN 1 ELSE 0 END) AS inactiveAccounts,
         COALESCE(SUM(balance), 0) AS totalDeposits
       FROM accounts`
    );
    const [[txStats]] = await pool.execute(
      `SELECT
         COUNT(*) AS totalTransactions,
         COALESCE(SUM(CASE WHEN transaction_type = 'DEBIT' AND status = 'SUCCESS' THEN amount ELSE 0 END), 0) AS totalTransferVolume
       FROM transactions`
    );

    const [overTimeRows] = await pool.execute(
      `SELECT
         DATE_FORMAT(created_at, '%Y-%m-%d') AS date,
         COUNT(*) AS count,
         COALESCE(SUM(amount), 0) AS volume
       FROM transactions
       GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
       ORDER BY date ASC
       LIMIT 30`
    );

    const [typeRows] = await pool.execute(
      `SELECT
         transaction_type AS type,
         COUNT(*) AS count,
         COALESCE(SUM(amount), 0) AS totalAmount
       FROM transactions
       GROUP BY transaction_type`
    );

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers: Number(customerCount.totalCustomers),
        activeAccounts: Number(accountStats.activeAccounts || 0),
        inactiveAccounts: Number(accountStats.inactiveAccounts || 0),
        totalDeposits: Number(accountStats.totalDeposits || 0),
        totalTransactions: Number(txStats.totalTransactions || 0),
        totalTransferVolume: Number(txStats.totalTransferVolume || 0),
      },
      charts: {
        transactionsOverTime: overTimeRows.map((r) => ({
          date: r.date,
          count: Number(r.count),
          volume: Number(r.volume),
        })),
        typeDistribution: typeRows.map((r) => ({
          type: r.type,
          count: Number(r.count),
          totalAmount: Number(r.totalAmount),
        })),
        accountStatusDistribution: [
          { status: 'ACTIVE', count: Number(accountStats.activeAccounts || 0) },
          { status: 'INACTIVE', count: Number(accountStats.inactiveAccounts || 0) },
        ],
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getCustomers(req, res, next) {
  try {
    const { search = '', status = '', page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const offset = (pageNum - 1) * limitNum;

    const conditions = ["u.role = 'CUSTOMER'"];
    const params = [];

    if (search.trim()) {
      conditions.push('(u.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ? OR a.account_number LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    if (status && ['ACTIVE', 'INACTIVE'].includes(status.toUpperCase())) {
      conditions.push('a.status = ?');
      params.push(status.toUpperCase());
    }

    const whereClause = conditions.join(' AND ');

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM users u
       LEFT JOIN accounts a ON a.user_id = u.id
       WHERE ${whereClause}`,
      params
    );
    const total = Number(countRows[0].total);

    const [rows] = await pool.query(
      `SELECT
         u.id,
         u.full_name,
         u.email,
         u.phone,
         u.created_at,
         a.account_number,
         a.account_type,
         a.balance,
         a.status
       FROM users u
       LEFT JOIN accounts a ON a.user_id = u.id
       WHERE ${whereClause}
       ORDER BY u.created_at DESC, u.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    return res.status(200).json({
      success: true,
      customers: rows.map((c) => ({
        id: c.id,
        fullName: c.full_name,
        email: c.email,
        phone: c.phone,
        accountNumber: c.account_number,
        accountType: c.account_type,
        balance: Number(c.balance || 0),
        status: c.status,
        createdAt: c.created_at,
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

async function createCustomer(req, res, next) {
  const {
    fullName,
    email,
    phone,
    password,
    accountType = 'SAVINGS',
    initialBalance = 1000,
    status = 'ACTIVE',
  } = req.body;

  const normalizedEmail = email.trim().toLowerCase();
  const numericBalance = Math.max(0, Number(Number(initialBalance).toFixed(2)) || 0);
  const connection = await pool.getConnection();
  let txStarted = false;

  try {
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'A customer with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await connection.beginTransaction();
    txStarted = true;

    const [userResult] = await connection.execute(
      'INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [fullName.trim(), normalizedEmail, phone.trim(), passwordHash, 'CUSTOMER']
    );
    const userId = userResult.insertId;

    let accountNumber = generateAccountNumber();
    for (let i = 0; i < 5; i++) {
      const [dup] = await connection.execute(
        'SELECT id FROM accounts WHERE account_number = ? LIMIT 1',
        [accountNumber]
      );
      if (dup.length === 0) break;
      accountNumber = generateAccountNumber();
    }

    const [accountResult] = await connection.execute(
      'INSERT INTO accounts (user_id, account_number, account_type, balance, status) VALUES (?, ?, ?, ?, ?)',
      [userId, accountNumber, accountType, numericBalance, status]
    );

    if (numericBalance > 0) {
      const refId = `${generateReferenceId()}-CR`;
      await connection.execute(
        `INSERT INTO transactions
          (reference_id, sender_account_id, receiver_account_id, amount, transaction_type, description, status)
         VALUES (?, NULL, ?, ?, 'CREDIT', ?, 'SUCCESS')`,
        [refId, accountResult.insertId, numericBalance, 'Admin Initial Account Opening Deposit']
      );
    }

    await connection.commit();
    txStarted = false;

    return res.status(201).json({
      success: true,
      message: 'Customer account created successfully.',
      customer: {
        id: userId,
        fullName: fullName.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        accountNumber,
        accountType,
        balance: numericBalance,
        status,
      },
    });
  } catch (err) {
    if (txStarted) await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

async function updateCustomer(req, res, next) {
  const { id } = req.params;
  const { fullName, email, phone, accountType } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const connection = await pool.getConnection();
  let txStarted = false;

  try {
    const [users] = await connection.execute(
      "SELECT id FROM users WHERE id = ? AND role = 'CUSTOMER' LIMIT 1",
      [id]
    );
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    const [dupEmail] = await connection.execute(
      'SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1',
      [normalizedEmail, id]
    );
    if (dupEmail.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email address is already in use by another user.',
      });
    }

    await connection.beginTransaction();
    txStarted = true;

    await connection.execute(
      'UPDATE users SET full_name = ?, email = ?, phone = ? WHERE id = ?',
      [fullName.trim(), normalizedEmail, phone.trim(), id]
    );

    if (accountType && ['SAVINGS', 'CHECKING'].includes(accountType)) {
      await connection.execute(
        'UPDATE accounts SET account_type = ? WHERE user_id = ?',
        [accountType, id]
      );
    }

    await connection.commit();
    txStarted = false;

    return res.status(200).json({
      success: true,
      message: 'Customer details updated successfully.',
    });
  } catch (err) {
    if (txStarted) await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

async function updateCustomerStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['ACTIVE', 'INACTIVE'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be ACTIVE or INACTIVE.',
      });
    }

    const [result] = await pool.execute(
      'UPDATE accounts SET status = ? WHERE user_id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer account not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Customer account ${status === 'ACTIVE' ? 'activated' : 'deactivated'} successfully.`,
      status,
    });
  } catch (err) {
    next(err);
  }
}

async function getAllTransactions(req, res, next) {
  try {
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

    const conditions = ['1 = 1'];
    const params = [];

    if (search.trim()) {
      conditions.push(
        '(t.reference_id LIKE ? OR t.description LIKE ? OR sa.account_number LIKE ? OR ra.account_number LIKE ?)'
      );
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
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
      `SELECT COUNT(*) AS total
       FROM transactions t
       LEFT JOIN accounts sa ON t.sender_account_id = sa.id
       LEFT JOIN accounts ra ON t.receiver_account_id = ra.id
       WHERE ${whereClause}`,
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

module.exports = {
  getDashboardStats,
  getCustomers,
  createCustomer,
  updateCustomer,
  updateCustomerStatus,
  getAllTransactions,
};
