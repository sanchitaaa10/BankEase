import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Inbox } from 'lucide-react';

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Number(amount || 0));
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TransactionTable({ transactions = [], showAccounts = false, onRowClick }) {
  if (!transactions.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Inbox size={22} />
        </div>
        <div style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
          No transactions found
        </div>
        <div style={{ fontSize: 13 }}>
          Transactions matching your criteria will appear here.
        </div>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Date</th>
            <th>Description</th>
            {showAccounts && <th>Counterparty / Accounts</th>}
            <th>Type</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isCredit = tx.transactionType === 'CREDIT';
            const isSuccess = tx.status === 'SUCCESS';
            return (
              <tr
                key={tx.referenceId}
                onClick={onRowClick ? () => onRowClick(tx) : undefined}
                style={onRowClick ? { cursor: 'pointer' } : undefined}
              >
                <td className="mono-text">{tx.referenceId}</td>
                <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {formatDateTime(tx.createdAt)}
                </td>
                <td>{tx.description || '—'}</td>
                {showAccounts && (
                  <td className="mono-text" style={{ color: 'var(--text-secondary)' }}>
                    {tx.senderAccountNumber || 'SYSTEM'} → {tx.receiverAccountNumber || 'SYSTEM'}
                  </td>
                )}
                <td>
                  <span className={`badge ${isCredit ? 'badge-mint' : 'badge-lavender'}`}>
                    {isCredit ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                    {tx.transactionType}
                  </span>
                </td>
                <td
                  style={{
                    fontWeight: 600,
                    color: isCredit ? 'var(--muted-green)' : 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isCredit ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </td>
                <td>
                  <span className={`badge ${isSuccess ? 'badge-blue' : 'badge-peach'}`}>
                    {tx.status === 'SUCCESS' ? 'Successful' : tx.status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;
