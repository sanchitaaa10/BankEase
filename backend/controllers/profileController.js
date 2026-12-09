const { pool } = require('../config/db');

async function getProfile(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT
         u.full_name,
         u.email,
         u.phone,
         u.role,
         u.created_at,
         a.account_number,
         a.account_type,
         a.status
       FROM users u
       LEFT JOIN accounts a ON a.user_id = u.id
       WHERE u.id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    const p = rows[0];
    return res.status(200).json({
      success: true,
      profile: {
        fullName: p.full_name,
        email: p.email,
        phone: p.phone,
        role: p.role,
        accountNumber: p.account_number || null,
        accountType: p.account_type || null,
        status: p.status || null,
        createdAt: p.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { fullName, phone } = req.body;

    await pool.execute(
      'UPDATE users SET full_name = ?, phone = ? WHERE id = ?',
      [fullName.trim(), phone.trim(), req.user.id]
    );

    const [rows] = await pool.execute(
      `SELECT
         u.full_name,
         u.email,
         u.phone,
         u.role,
         a.account_number
       FROM users u
       LEFT JOIN accounts a ON a.user_id = u.id
       WHERE u.id = ?
       LIMIT 1`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      profile: {
        fullName: rows[0].full_name,
        email: rows[0].email,
        phone: rows[0].phone,
        role: rows[0].role,
        accountNumber: rows[0].account_number || null,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile };
