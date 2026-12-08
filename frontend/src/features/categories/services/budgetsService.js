// Llamadas a /api/budgets (Integrante 3).
import { api } from '../../../shared/services/apiClient.js';

export const budgetsService = {
  list: ({ year, month }) => api.get('/budgets', { year, month }),
  create: (data) => api.post('/budgets', data),
  update: (id, amount) => api.put(`/budgets/${id}`, { amount }),
  remove: (id) => api.delete(`/budgets/${id}`),
};
