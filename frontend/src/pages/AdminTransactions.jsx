import React, { useEffect, useState, useCallback } from 'react';
import { Search, AlertCircle, X } from 'lucide-react';
import { transactionService } from '../services/transactionService';
import TransactionTable, { formatCurrency, formatDateTime } from '../components/TransactionTable';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    status: '',
    startDate: '',
    endDate: '',
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await transactionService.getAdminTransactions({
        ...filters,
        page,
        limit: 10,
      });
      setTransactions(res.transactions);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className="page-fade">
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ fontSize: 18 }}>
              Transaction Monitoring
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Audit-only view of all platform transactions. Click a row to inspect details.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setFilters({ search: '', type: '', status: '', startDate: '', endDate: '' });
              setPage(1);
            }}
          >
            Reset Filters
          </button>
        </div>

        <div className="filters-bar">
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
              }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: 34 }}
              placeholder="Search ID, account, or note..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          <select
            className="form-select"
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
          >
            <option value="">All Types</option>
            <option value="CREDIT">Credit</option>
            <option value="DEBIT">Debit</option>
          </select>

          <select
            className="form-select"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="SUCCESS">Successful</option>
            <option value="FAILED">Failed</option>
          </select>

          <input
            type="date"
            className="form-input"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
          />

          <input
            type="date"
            className="form-input"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
          />
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            <TransactionTable
              transactions={transactions}
              showAccounts
              onRowClick={(tx) => setSelectedTx(tx)}
            />
            <div className="pagination-bar">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedTx && (
        <div className="modal-backdrop">
          <div className="modal-card page-fade">
            <div className="modal-header">
              <h3 className="modal-title">Transaction Audit Details</h3>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 10, fontSize: 14, marginBottom: 20 }}>
              <div>
                <strong>Reference ID:</strong>{' '}
                <span className="mono-text">{selectedTx.referenceId}</span>
              </div>
              <div><strong>Date:</strong> {formatDateTime(selectedTx.createdAt)}</div>
              <div><strong>Type:</strong> {selectedTx.transactionType}</div>
              <div><strong>Amount:</strong> {formatCurrency(selectedTx.amount)}</div>
              <div><strong>Status:</strong> {selectedTx.status}</div>
              <div>
                <strong>Sender:</strong>{' '}
                {selectedTx.senderAccountNumber
                  ? `${selectedTx.senderName || ''} (${selectedTx.senderAccountNumber})`
                  : 'SYSTEM'}
              </div>
              <div>
                <strong>Receiver:</strong>{' '}
                {selectedTx.receiverAccountNumber
                  ? `${selectedTx.receiverName || ''} (${selectedTx.receiverAccountNumber})`
                  : 'SYSTEM'}
              </div>
              <div><strong>Description:</strong> {selectedTx.description || '—'}</div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSelectedTx(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
