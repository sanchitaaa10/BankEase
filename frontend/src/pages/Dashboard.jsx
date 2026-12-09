import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  CreditCard,
  ArrowLeftRight,
  ShieldCheck,
  SendHorizontal,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { accountService } from '../services/accountService';
import DashboardCard from '../components/DashboardCard';
import TransactionTable, { formatCurrency } from '../components/TransactionTable';
import { SkeletonCards } from '../components/LoadingSpinner';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await accountService.getMyAccount();
        if (active) setData(res);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load dashboard data.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div>
        <div className="skeleton" style={{ height: 92, marginBottom: 24, borderRadius: 12 }} />
        <SkeletonCards count={4} />
        <div className="skeleton" style={{ height: 240, borderRadius: 12 }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <AlertCircle size={18} />
        <span>{error}</span>
      </div>
    );
  }

  const { account, recentTransactions } = data;

  return (
    <div className="page-fade">
      <div className="welcome-banner corner-pattern-tr">
        <div className="welcome-banner-text">
          <h2 data-testid="welcome-heading">Good morning, {account.customerName}</h2>
          <p>
            Here is your live account overview and recent simulated activity.
          </p>
        </div>
        <span
          className={`badge ${account.status === 'ACTIVE' ? 'badge-mint' : 'badge-peach'}`}
          style={{ position: 'relative', zIndex: 1 }}
        >
          Account {account.status}
        </span>
      </div>

      <div className="cards-grid">
        <DashboardCard
          label="Total Balance"
          value={formatCurrency(account.balance)}
          subtitle="Available simulated funds"
          icon={Wallet}
          tone="mint"
        />
        <DashboardCard
          label="Account Number"
          value={<span className="mono-text">{account.accountNumber}</span>}
          subtitle={`${account.accountType} Account`}
          icon={CreditCard}
          tone="blue"
        />
        <DashboardCard
          label="Total Transactions"
          value={account.totalTransactions}
          subtitle="Completed & recorded"
          icon={ArrowLeftRight}
          tone="lavender"
        />
        <DashboardCard
          label="Account Status"
          value={account.status}
          subtitle={`Bank Code: ${account.bankCode}`}
          icon={ShieldCheck}
          tone={account.status === 'ACTIVE' ? 'yellow' : 'peach'}
        />
      </div>

      <div className="quick-actions">
        <Link to="/transfer" className="btn btn-primary">
          <SendHorizontal size={16} />
          Transfer Money
        </Link>
        <Link to="/transactions" className="btn btn-secondary">
          <ArrowLeftRight size={16} />
          View Transactions
        </Link>
        <Link to="/account" className="btn btn-secondary">
          <FileText size={16} />
          Account Details
        </Link>
      </div>

      <div className="panel-card">
        <div className="panel-header">
          <h3 className="panel-title">Recent Transactions</h3>
          <Link to="/transactions" className="btn btn-secondary btn-sm">
            View All
          </Link>
        </div>
        <TransactionTable transactions={recentTransactions} />
      </div>
    </div>
  );
}
