import React, { useEffect, useState, useCallback } from 'react';
import { Search, AlertCircle } from 'lucide-react';
import { transactionService } from '../services/transactionService';
import TransactionTable from '../components/TransactionTable';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Transactions() {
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

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await transactionService.getTransactions({
        ...filters,
        page,
        limit: 8,
      });
      setTransactions(res.transactions);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load transaction history.');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({ search: '', type: '', status: '', startDate: '', endDate: '' });
    setPage(1);
  };

  return (
    <div className="page-fade">
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ fontSize: 18 }}>
              Transaction History
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Search, filter, and inspect your account ledger.
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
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
              placeholder="Search Transaction ID or note..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              data-testid="tx-search-input"
            />
          </div>

          <select
            className="form-select"
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            data-testid="tx-type-filter"
          >
            <option value="">All Types</option>
            <option value="CREDIT">Credit</option>
            <option value="DEBIT">Debit</option>
          </select>

          <select
            className="form-select"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            data-testid="tx-status-filter"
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
            aria-label="Start date"
          />

          <input
            type="date"
            className="form-input"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            aria-label="End date"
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
            <TransactionTable transactions={transactions} showAccounts />
            <div className="pagination-bar">
              <span>
                Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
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
    </div>
  );
}
