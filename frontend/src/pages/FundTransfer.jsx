import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SendHorizontal, CheckCircle2, AlertCircle } from 'lucide-react';
import { accountService } from '../services/accountService';
import { transactionService } from '../services/transactionService';
import { formatCurrency } from '../components/TransactionTable';
import { useAuth } from '../context/AuthContext';

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function FundTransfer() {
  const { addToast } = useAuth();
  const [accountInfo, setAccountInfo] = useState(null);
  const [receiverAccountNumber, setReceiverAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadBalance = async () => {
    try {
      const res = await accountService.getBalance();
      setAccountInfo(res);
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    loadBalance();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setReceipt(null);

    const trimmedReceiver = receiverAccountNumber.trim();
    const numericAmount = Number(amount);

    if (!trimmedReceiver) {
      setError('Receiver account number is required.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive transfer amount.');
      return;
    }
    if (accountInfo && trimmedReceiver === accountInfo.accountNumber) {
      setError('Cannot transfer funds to your own account.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await transactionService.transfer({
        receiverAccountNumber: trimmedReceiver,
        amount: numericAmount,
        description: description.trim(),
        idempotencyKey,
      });
      setReceipt(res.transfer);
      setAccountInfo((prev) =>
        prev ? { ...prev, balance: res.transfer.newBalance } : prev
      );
      addToast('Fund transfer completed successfully!', 'success');
      setReceiverAccountNumber('');
      setAmount('');
      setDescription('');
      setIdempotencyKey(createIdempotencyKey());
    } catch (err) {
      const msg = err.response?.data?.message || 'Fund transfer failed. Please try again.';
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-fade" style={{ maxWidth: 680 }}>
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ fontSize: 18 }}>
              Fund Transfer
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Send simulated funds securely with atomic database locking.
            </p>
          </div>
          {accountInfo && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Available Balance ({accountInfo.accountNumber})
              </div>
              <div
                style={{ fontSize: 17, fontWeight: 600, color: 'var(--muted-green)' }}
                data-testid="transfer-available-balance"
              >
                {formatCurrency(accountInfo.balance)}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="alert alert-error" role="alert" data-testid="transfer-error">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {receipt && (
          <div className="alert alert-success" data-testid="transfer-success" style={{ flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <CheckCircle2 size={17} />
              <span>Transfer Completed Successfully</span>
            </div>
            <div style={{ fontSize: 13 }}>
              Reference ID: <strong className="mono-text">{receipt.referenceId}</strong>
            </div>
            <div style={{ fontSize: 13 }}>
              Transferred <strong>{formatCurrency(receipt.amount)}</strong> to{' '}
              <span className="mono-text">{receipt.receiverAccountNumber}</span>. Updated
              balance: <strong>{formatCurrency(receipt.newBalance)}</strong>
            </div>
            <div>
              <Link to="/transactions" className="link-btn" style={{ color: '#284c35' }}>
                View in Transaction History →
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="receiver-account">
              Receiver Account Number
            </label>
            <input
              id="receiver-account"
              type="text"
              className="form-input mono-text"
              placeholder="e.g. 401000001002"
              value={receiverAccountNumber}
              onChange={(e) => {
                setReceiverAccountNumber(e.target.value);
                setIdempotencyKey(createIdempotencyKey());
              }}
              required
            />
            <span className="form-hint">
              Demo recipient accounts: 401000001002 (Maya Lin), 401000001003 (Liam OConnor)
            </span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="transfer-amount">
              Transfer Amount (USD)
            </label>
            <input
              id="transfer-amount"
              type="number"
              step="0.01"
              min="0.01"
              className="form-input"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setIdempotencyKey(createIdempotencyKey());
              }}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="transfer-description">
              Description / Remarks
            </label>
            <input
              id="transfer-description"
              type="text"
              className="form-input"
              placeholder="e.g. Monthly rent share"
              maxLength={255}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || accountInfo?.status === 'INACTIVE'}
            data-testid="transfer-submit"
          >
            <SendHorizontal size={16} />
            {submitting ? 'Processing Transfer...' : 'Transfer Money'}
          </button>
        </form>
      </div>
    </div>
  );
}
