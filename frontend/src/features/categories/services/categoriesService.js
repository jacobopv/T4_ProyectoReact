// Llamadas a /api/categories (Integrante 3).
import { api } from '../../../shared/services/apiClient.js';

export const categoriesService = {
  list: (type) => api.get('/categories', { type }),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: (id) => api.delete(`/categories/${id}`),
};
