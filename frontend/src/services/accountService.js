import api from './api';

export const accountService = {
  async getMyAccount() {
    const { data } = await api.get('/accounts/my-account');
    return data;
  },

  async getBalance() {
    const { data } = await api.get('/accounts/balance');
    return data;
  },

  async getAdminDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  async getAdminCustomers(params) {
    const { data } = await api.get('/admin/customers', { params });
    return data;
  },

  async createAdminCustomer(payload) {
    const { data } = await api.post('/admin/customers', payload);
    return data;
  },

  async updateAdminCustomer(id, payload) {
    const { data } = await api.put(`/admin/customers/${id}`, payload);
    return data;
  },

  async updateCustomerStatus(id, status) {
    const { data } = await api.patch(`/admin/customers/${id}/status`, { status });
    return data;
  },
};
