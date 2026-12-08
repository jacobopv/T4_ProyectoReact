// Llamadas a /api/transactions (Integrante 4).
import { api } from '../../../shared/services/apiClient.js';

export const transactionsService = {
  // filters: { from, to, type, categoryId, q, page, limit, sortBy, order } (los vacíos se omiten)
  list: (filters) => api.get('/transactions', filters),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  remove: (id) => api.delete(`/transactions/${id}`),
  // Categorías para el formulario y el filtro
  categoryOptions: () => api.get('/categories'),
};
