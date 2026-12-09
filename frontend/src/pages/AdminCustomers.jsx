import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Edit2, Eye, Power, X, AlertCircle } from 'lucide-react';
import { accountService } from '../services/accountService';
import { formatCurrency } from '../components/TransactionTable';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

export default function AdminCustomers() {
  const { addToast } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [viewCustomer, setViewCustomer] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  const [createForm, setCreateForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    accountType: 'SAVINGS',
    initialBalance: '1000',
  });

  const [editForm, setEditForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    accountType: 'SAVINGS',
  });

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await accountService.getAdminCustomers({
        search,
        status: statusFilter,
        page,
        limit: 8,
      });
      setCustomers(res.customers);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setActionLoading(true);
    try {
      await accountService.createAdminCustomer({
        ...createForm,
        initialBalance: Number(createForm.initialBalance),
      });
      addToast('Customer account created successfully.', 'success');
      setCreateOpen(false);
      setCreateForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        accountType: 'SAVINGS',
        initialBalance: '1000',
      });
      loadCustomers();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to create customer.');
    } finally {
      setActionLoading(false);
    }
  };

  const openEdit = (customer) => {
    setModalError('');
    setEditCustomer(customer);
    setEditForm({
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      accountType: customer.accountType || 'SAVINGS',
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setActionLoading(true);
    try {
      await accountService.updateAdminCustomer(editCustomer.id, editForm);
      addToast('Customer details updated.', 'success');
      setEditCustomer(null);
      loadCustomers();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to update customer.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusConfirm = async () => {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setActionLoading(true);
    try {
      await accountService.updateCustomerStatus(statusTarget.id, nextStatus);
      addToast(
        `Account ${nextStatus === 'ACTIVE' ? 'activated' : 'deactivated'} successfully.`,
        'success'
      );
      setStatusTarget(null);
      loadCustomers();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update status.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="page-fade">
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h2 className="panel-title" style={{ fontSize: 18 }}>
              Customer Management
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Create, update, inspect, and activate/deactivate customer accounts.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setModalError('');
              setCreateOpen(true);
            }}
            data-testid="admin-create-customer-btn"
          >
            <Plus size={16} />
            Create Customer
          </button>
        </div>

        <div className="filters-bar" style={{ gridTemplateColumns: '2fr 1fr' }}>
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
              placeholder="Search by name, email, phone, or account number..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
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
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Account No.</th>
                    <th>Type</th>
                    <th>Balance</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{c.fullName}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          {c.email}
                        </div>
                      </td>
                      <td className="mono-text">{c.accountNumber || '—'}</td>
                      <td>{c.accountType || '—'}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(c.balance)}</td>
                      <td>
                        <span
                          className={`badge ${
                            c.status === 'ACTIVE' ? 'badge-mint' : 'badge-peach'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setViewCustomer(c)}
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEdit(c)}
                            title="Edit Customer"
                            data-testid={`edit-customer-${c.email}`}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              c.status === 'ACTIVE' ? 'btn-danger-soft' : 'btn-pastel-mint'
                            }`}
                            onClick={() => setStatusTarget(c)}
                            title={c.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                            data-testid={`toggle-status-${c.email}`}
                          >
                            <Power size={14} />
                            {c.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination-bar">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} customers)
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

      {/* Create Customer Modal */}
      {createOpen && (
        <div className="modal-backdrop">
          <div className="modal-card page-fade">
            <div className="modal-header">
              <h3 className="modal-title">Create Customer Account</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            {modalError && <div className="alert alert-error">{modalError}</div>}
            <form onSubmit={handleCreateSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={createForm.fullName}
                  onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  className="form-input"
                  value={createForm.phone}
                  onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Temporary Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Account Type</label>
                  <select
                    className="form-select"
                    value={createForm.accountType}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, accountType: e.target.value })
                    }
                  >
                    <option value="SAVINGS">SAVINGS</option>
                    <option value="CHECKING">CHECKING</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Opening Balance (USD)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-input"
                    value={createForm.initialBalance}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, initialBalance: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={actionLoading}
                  data-testid="submit-create-customer"
                >
                  {actionLoading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Customer Modal */}
      {editCustomer && (
        <div className="modal-backdrop">
          <div className="modal-card page-fade">
            <div className="modal-header">
              <h3 className="modal-title">Update Customer Details</h3>
              <button
                type="button"
                onClick={() => setEditCustomer(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            {modalError && <div className="alert alert-error">{modalError}</div>}
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  className="form-input"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Account Type</label>
                <select
                  className="form-select"
                  value={editForm.accountType}
                  onChange={(e) => setEditForm({ ...editForm, accountType: e.target.value })}
                >
                  <option value="SAVINGS">SAVINGS</option>
                  <option value="CHECKING">CHECKING</option>
                </select>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditCustomer(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={actionLoading}
                  data-testid="submit-edit-customer"
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Customer Details Modal */}
      {viewCustomer && (
        <div className="modal-backdrop">
          <div className="modal-card page-fade">
            <div className="modal-header">
              <h3 className="modal-title">Customer Details</h3>
              <button
                type="button"
                onClick={() => setViewCustomer(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 10, fontSize: 14, marginBottom: 20 }}>
              <div><strong>Name:</strong> {viewCustomer.fullName}</div>
              <div><strong>Email:</strong> {viewCustomer.email}</div>
              <div><strong>Phone:</strong> {viewCustomer.phone}</div>
              <div>
                <strong>Account Number:</strong>{' '}
                <span className="mono-text">{viewCustomer.accountNumber}</span>
              </div>
              <div><strong>Account Type:</strong> {viewCustomer.accountType}</div>
              <div><strong>Balance:</strong> {formatCurrency(viewCustomer.balance)}</div>
              <div><strong>Status:</strong> {viewCustomer.status}</div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setViewCustomer(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Status Toggle */}
      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={
          statusTarget?.status === 'ACTIVE'
            ? 'Deactivate Customer Account'
            : 'Activate Customer Account'
        }
        message={`Are you sure you want to ${
          statusTarget?.status === 'ACTIVE' ? 'deactivate' : 'activate'
        } ${statusTarget?.fullName}'s account (${statusTarget?.accountNumber})?`}
        confirmLabel={statusTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        variant={statusTarget?.status === 'ACTIVE' ? 'danger' : 'primary'}
        loading={actionLoading}
        onConfirm={handleStatusConfirm}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  );
}
