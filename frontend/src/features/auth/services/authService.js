// Llamadas a la API de autenticación y perfil (Integrante 2).
import { api, apiClient } from '../../../shared/services/apiClient.js';

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  // Se pasa el token explícito porque al arrancar se valida el guardado
  getProfile: (token) => apiClient('/users/me', { token }),
  updateProfile: (data) => api.patch('/users/me', data),
  changePassword: (data) => api.patch('/users/me/password', data),
  deleteAccount: () => api.delete('/users/me'),
};
