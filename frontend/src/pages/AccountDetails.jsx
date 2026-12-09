import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, SendHorizontal, ShieldCheck } from 'lucide-react';
import { accountService } from '../services/accountService';
import { formatCurrency } from '../components/TransactionTable';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AccountDetails() {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await accountService.getMyAccount();
        if (active) setAccount(res.account);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load account details.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="alert alert-error">
        <AlertCircle size={18} />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="page-fade">
      <div className="panel-card corner-pattern-tr">
        <div className="panel-header" style={{ position: 'relative', zIndex: 1 }}>
          <div>
            <h2 className="panel-title" style={{ fontSize: 18 }}>
              Bank Account Details
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Verified simulated account summary for {account.customerName}
            </p>
          </div>
          <span className={`badge ${account.status === 'ACTIVE' ? 'badge-mint' : 'badge-peach'}`}>
            <ShieldCheck size={13} />
            {account.status}
          </span>
        </div>

        <div className="details-grid" style={{ position: 'relative', zIndex: 1 }}>
          <div className="detail-item">
            <div className="detail-item-label">Customer Name</div>
            <div className="detail-item-value">{account.customerName}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Account Number</div>
            <div className="detail-item-value mono-text">{account.accountNumber}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Account Type</div>
            <div className="detail-item-value">{account.accountType}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Account Status</div>
            <div className="detail-item-value">{account.status}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Available Balance</div>
            <div className="detail-item-value" style={{ color: 'var(--muted-green)' }}>
              {formatCurrency(account.balance)}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Demo Bank / IFSC Code</div>
            <div className="detail-item-value mono-text">{account.bankCode}</div>
          </div>

          <div className="detail-item">
            <div className="detail-item-label">Account Opening Date</div>
            <div className="detail-item-value">
              {new Date(account.openingDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 22, display: 'flex', gap: 12, position: 'relative', zIndex: 1 }}>
          <Link to="/transfer" className="btn btn-primary">
            <SendHorizontal size={16} />
            Initiate Fund Transfer
          </Link>
          <Link to="/transactions" className="btn btn-secondary">
            View Statement
          </Link>
        </div>
      </div>
    </div>
  );
}
