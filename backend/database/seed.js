require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function seed() {
  const connection = await pool.getConnection();
  let txStarted = false;

  try {
    console.log('Seeding BankEase demo database...');
    await connection.beginTransaction();
    txStarted = true;

    const adminHash = await bcrypt.hash('Admin@1234', 10);
    const customerHash = await bcrypt.hash('Demo@1234', 10);

    // 1. Admin account
    await connection.execute(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES (?, ?, ?, ?, 'ADMIN')
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
      ['Elena Vance (Admin)', 'admin@bankease.demo', '+1-555-0100', adminHash]
    );

    // 2. Three demo customer accounts
    const demoCustomers = [
      {
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@bankease.demo',
        phone: '+1-555-0101',
        accountNumber: '401000001001',
        accountType: 'SAVINGS',
        balance: 12500.0,
        status: 'ACTIVE',
      },
      {
        fullName: 'Maya Lin',
        email: 'maya.lin@bankease.demo',
        phone: '+1-555-0102',
        accountNumber: '401000001002',
        accountType: 'CHECKING',
        balance: 8450.5,
        status: 'ACTIVE',
      },
      {
        fullName: 'Liam OConnor',
        email: 'liam.oconnor@bankease.demo',
        phone: '+1-555-0103',
        accountNumber: '401000001003',
        accountType: 'SAVINGS',
        balance: 3200.0,
        status: 'ACTIVE',
      },
    ];

    const accountIds = {};

    for (const c of demoCustomers) {
      await connection.execute(
        `INSERT INTO users (full_name, email, phone, password_hash, role)
         VALUES (?, ?, ?, ?, 'CUSTOMER')
         ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
        [c.fullName, c.email, c.phone, customerHash]
      );

      const [[userRow]] = await connection.execute(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        [c.email]
      );

      const [existingAcc] = await connection.execute(
        'SELECT id FROM accounts WHERE account_number = ? LIMIT 1',
        [c.accountNumber]
      );

      if (existingAcc.length === 0) {
        const [accRes] = await connection.execute(
          `INSERT INTO accounts (user_id, account_number, account_type, balance, status)
           VALUES (?, ?, ?, ?, ?)`,
          [userRow.id, c.accountNumber, c.accountType, c.balance, c.status]
        );
        accountIds[c.accountNumber] = accRes.insertId;
      } else {
        accountIds[c.accountNumber] = existingAcc[0].id;
      }
    }

    // 3. Sample transaction history (only insert if none exist yet for demo refs)
    const sampleTransactions = [
      {
        ref: 'TXN-DEMO-20261201-01-CR',
        sender: null,
        receiver: accountIds['401000001001'],
        amount: 13000.0,
        type: 'CREDIT',
        desc: 'Opening Demo Deposit',
        status: 'SUCCESS',
        daysAgo: 6,
      },
      {
        ref: 'TXN-DEMO-20261202-02-CR',
        sender: null,
        receiver: accountIds['401000001002'],
        amount: 8000.0,
        type: 'CREDIT',
        desc: 'Opening Demo Deposit',
        status: 'SUCCESS',
        daysAgo: 5,
      },
      {
        ref: 'TXN-DEMO-20261203-03-CR',
        sender: null,
        receiver: accountIds['401000001003'],
        amount: 3200.0,
        type: 'CREDIT',
        desc: 'Opening Demo Deposit',
        status: 'SUCCESS',
        daysAgo: 4,
      },
      {
        ref: 'TXN-DEMO-20261205-04-DR',
        sender: accountIds['401000001001'],
        receiver: accountIds['401000001002'],
        amount: 500.0,
        type: 'DEBIT',
        desc: 'Shared Apartment Utilities',
        status: 'SUCCESS',
        daysAgo: 2,
      },
      {
        ref: 'TXN-DEMO-20261205-04-CR',
        sender: accountIds['401000001001'],
        receiver: accountIds['401000001002'],
        amount: 500.0,
        type: 'CREDIT',
        desc: 'Shared Apartment Utilities',
        status: 'SUCCESS',
        daysAgo: 2,
      },
      {
        ref: 'TXN-DEMO-20261207-05-DR',
        sender: accountIds['401000001002'],
        receiver: accountIds['401000001001'],
        amount: 49.5,
        type: 'DEBIT',
        desc: 'Coffee & Lunch Split',
        status: 'SUCCESS',
        daysAgo: 1,
      },
      {
        ref: 'TXN-DEMO-20261207-05-CR',
        sender: accountIds['401000001002'],
        receiver: accountIds['401000001001'],
        amount: 49.5,
        type: 'CREDIT',
        desc: 'Coffee & Lunch Split',
        status: 'SUCCESS',
        daysAgo: 1,
      },
    ];

    for (const tx of sampleTransactions) {
      await connection.execute(
        `INSERT IGNORE INTO transactions
          (reference_id, sender_account_id, receiver_account_id, amount, transaction_type, description, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, DATE_SUB(NOW(), INTERVAL ? DAY))`,
        [tx.ref, tx.sender, tx.receiver, tx.amount, tx.type, tx.desc, tx.status, tx.daysAgo]
      );
    }

    await connection.commit();
    txStarted = false;
    console.log('BankEase demo data seeded successfully.');
    process.exit(0);
  } catch (err) {
    if (txStarted) await connection.rollback();
    console.error('Seed failed:', err);
    process.exit(1);
  } finally {
    connection.release();
  }
}

seed();
