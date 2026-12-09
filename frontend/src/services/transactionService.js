import api from './api';

export const transactionService = {
  async transfer({ receiverAccountNumber, amount, description, idempotencyKey }) {
    const { data } = await api.post(
      '/transfers',
      { receiverAccountNumber, amount, description, idempotencyKey },
      {
        headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
      }
    );
    return data;
  },

  async getTransactions(params) {
    const { data } = await api.get('/transactions', { params });
    return data;
  },

  async getTransactionById(id) {
    const { data } = await api.get(`/transactions/${id}`);
    return data;
  },

  async getAdminTransactions(params) {
    const { data } = await api.get('/admin/transactions', { params });
    return data;
  },
};
