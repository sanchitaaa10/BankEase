const { pool } = require('../config/db');
const { generateReferenceId } = require('../utils/generateAccountNumber');

class TransferError extends Error {
  constructor(message, statusCode = 400, code = 'TRANSFER_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Executes an atomic, row-locked fund transfer between two BankEase accounts.
 * Prevents race conditions, negative balances, self-transfers, and duplicate submissions.
 */
async function executeTransfer({ userId, receiverAccountNumber, amount, description, idempotencyKey }) {
  const numericAmount = Number(Number(amount).toFixed(2));
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new TransferError('Transfer amount must be greater than zero.', 400, 'INVALID_AMOUNT');
  }

  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // 1. Idempotency check
    if (idempotencyKey) {
      const [existingReq] = await connection.execute(
        'SELECT id, reference_id, request_status FROM transfer_requests WHERE idempotency_key = ? FOR UPDATE',
        [idempotencyKey]
      );
      if (existingReq.length > 0) {
        await connection.rollback();
        transactionStarted = false;
        throw new TransferError(
          `Duplicate transfer submission detected (Reference: ${existingReq[0].reference_id}).`,
          409,
          'DUPLICATE_TRANSFER'
        );
      }
    }

    // 2. Look up sender account (derived strictly from authenticated userId) and receiver account
    const [senderLookup] = await connection.execute(
      'SELECT id, account_number FROM accounts WHERE user_id = ? LIMIT 1',
      [userId]
    );
    if (senderLookup.length === 0) {
      throw new TransferError('Sender bank account not found.', 404, 'SENDER_NOT_FOUND');
    }

    const [receiverLookup] = await connection.execute(
      'SELECT id, account_number FROM accounts WHERE account_number = ? LIMIT 1',
      [receiverAccountNumber.trim()]
    );
    if (receiverLookup.length === 0) {
      throw new TransferError('Receiver account number does not exist.', 404, 'RECEIVER_NOT_FOUND');
    }

    const senderId = senderLookup[0].id;
    const receiverId = receiverLookup[0].id;

    if (senderId === receiverId) {
      throw new TransferError('Cannot transfer funds to your own account.', 400, 'SELF_TRANSFER');
    }

    // 3. Lock both account rows in deterministic ascending ID order to prevent deadlocks
    const firstId = Math.min(senderId, receiverId);
    const secondId = Math.max(senderId, receiverId);

    const [lockedAccounts] = await connection.execute(
      'SELECT id, user_id, account_number, balance, status FROM accounts WHERE id IN (?, ?) ORDER BY id ASC FOR UPDATE',
      [firstId, secondId]
    );

    const senderAccount = lockedAccounts.find((a) => a.id === senderId);
    const receiverAccount = lockedAccounts.find((a) => a.id === receiverId);

    if (!senderAccount || !receiverAccount) {
      throw new TransferError('Unable to lock accounts for transfer.', 500, 'ACCOUNT_LOCK_ERROR');
    }

    // 4. Validate account statuses
    if (senderAccount.status !== 'ACTIVE') {
      throw new TransferError('Your account is currently inactive. Transfers are disabled.', 403, 'SENDER_INACTIVE');
    }
    if (receiverAccount.status !== 'ACTIVE') {
      throw new TransferError('Receiver account is inactive and cannot receive funds.', 400, 'RECEIVER_INACTIVE');
    }

    // 5. Validate sufficient balance
    const currentSenderBalance = Number(senderAccount.balance);
    if (currentSenderBalance < numericAmount) {
      throw new TransferError(
        `Insufficient balance. Available balance is $${currentSenderBalance.toFixed(2)}.`,
        400,
        'INSUFFICIENT_BALANCE'
      );
    }

    // 6. Generate unique reference ID and record idempotency lock
    const baseReferenceId = generateReferenceId();
    const effectiveKey = idempotencyKey || `AUTO-${baseReferenceId}`;

    await connection.execute(
      'INSERT INTO transfer_requests (idempotency_key, user_id, reference_id, request_status) VALUES (?, ?, ?, ?)',
      [effectiveKey, userId, baseReferenceId, 'PROCESSING']
    );

    // 7. Update balances atomically
    await connection.execute(
      'UPDATE accounts SET balance = balance - ? WHERE id = ?',
      [numericAmount, senderAccount.id]
    );
    await connection.execute(
      'UPDATE accounts SET balance = balance + ? WHERE id = ?',
      [numericAmount, receiverAccount.id]
    );

    const cleanDescription = (description || '').trim() || `Fund transfer to ${receiverAccount.account_number}`;

    // 8. Insert DEBIT transaction for sender and CREDIT transaction for receiver
    await connection.execute(
      `INSERT INTO transactions
        (reference_id, sender_account_id, receiver_account_id, amount, transaction_type, description, status)
       VALUES (?, ?, ?, ?, 'DEBIT', ?, 'SUCCESS')`,
      [`${baseReferenceId}-DR`, senderAccount.id, receiverAccount.id, numericAmount, cleanDescription]
    );

    await connection.execute(
      `INSERT INTO transactions
        (reference_id, sender_account_id, receiver_account_id, amount, transaction_type, description, status)
       VALUES (?, ?, ?, ?, 'CREDIT', ?, 'SUCCESS')`,
      [`${baseReferenceId}-CR`, senderAccount.id, receiverAccount.id, numericAmount, cleanDescription]
    );

    // 9. Mark transfer request completed
    await connection.execute(
      'UPDATE transfer_requests SET request_status = ? WHERE idempotency_key = ?',
      ['COMPLETED', effectiveKey]
    );

    await connection.commit();
    transactionStarted = false;

    const newSenderBalance = Number((currentSenderBalance - numericAmount).toFixed(2));

    return {
      referenceId: baseReferenceId,
      senderAccountNumber: senderAccount.account_number,
      receiverAccountNumber: receiverAccount.account_number,
      amount: numericAmount,
      description: cleanDescription,
      status: 'SUCCESS',
      newBalance: newSenderBalance,
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error('[BankEase] Rollback failed:', rollbackErr);
      }
    }
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = { executeTransfer, TransferError };
