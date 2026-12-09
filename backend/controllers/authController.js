const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const { generateAccountNumber, generateReferenceId } = require('../utils/generateAccountNumber');

const DEMO_WELCOME_BALANCE = 1000.0;

function signToken(user, rememberMe = false) {
  const expiresIn = rememberMe ? '7d' : process.env.JWT_EXPIRES_IN || '24h';
  return jwt.sign(
    { userId: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn }
  );
}

function setAuthCookie(res, token, rememberMe = false) {
  const maxAge = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  res.cookie('bankease_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge,
  });
}

async function register(req, res, next) {
  const { fullName, email, phone, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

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
        message: 'An account with this email address already exists.',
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

    // Generate a unique account number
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
      [userId, accountNumber, 'SAVINGS', DEMO_WELCOME_BALANCE, 'ACTIVE']
    );

    const accountId = accountResult.insertId;
    const welcomeRef = `${generateReferenceId()}-CR`;

    await connection.execute(
      `INSERT INTO transactions
        (reference_id, sender_account_id, receiver_account_id, amount, transaction_type, description, status)
       VALUES (?, NULL, ?, ?, 'CREDIT', ?, 'SUCCESS')`,
      [welcomeRef, accountId, DEMO_WELCOME_BALANCE, 'Simulated Account Opening Welcome Credit']
    );

    await connection.commit();
    txStarted = false;

    const user = {
      id: userId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      role: 'CUSTOMER',
      accountNumber,
    };

    const token = signToken({ id: userId, role: 'CUSTOMER' }, false);
    setAuthCookie(res, token, false);

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Your BankEase account has been created.',
      token,
      user,
    });
  } catch (err) {
    if (txStarted) {
      await connection.rollback();
    }
    next(err);
  } finally {
    connection.release();
  }
}

async function login(req, res, next) {
  try {
    const { email, password, rememberMe } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const [rows] = await pool.execute(
      'SELECT id, full_name, email, phone, password_hash, role FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const userRow = rows[0];
    const isMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    let accountNumber = null;
    if (userRow.role === 'CUSTOMER') {
      const [accounts] = await pool.execute(
        'SELECT account_number FROM accounts WHERE user_id = ? LIMIT 1',
        [userRow.id]
      );
      if (accounts.length > 0) {
        accountNumber = accounts[0].account_number;
      }
    }

    const token = signToken(userRow, Boolean(rememberMe));
    setAuthCookie(res, token, Boolean(rememberMe));

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        fullName: userRow.full_name,
        email: userRow.email,
        phone: userRow.phone,
        role: userRow.role,
        accountNumber,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  res.clearCookie('bankease_token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

async function me(req, res, next) {
  try {
    let account = null;
    if (req.user.role === 'CUSTOMER') {
      const [accounts] = await pool.execute(
        'SELECT account_number, account_type, balance, status, created_at FROM accounts WHERE user_id = ? LIMIT 1',
        [req.user.id]
      );
      if (accounts.length > 0) {
        account = {
          accountNumber: accounts[0].account_number,
          accountType: accounts[0].account_type,
          balance: Number(accounts[0].balance),
          status: accounts[0].status,
          openedAt: accounts[0].created_at,
        };
      }
    }

    return res.status(200).json({
      success: true,
      user: {
        fullName: req.user.full_name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        createdAt: req.user.created_at,
        account,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, logout, me };
