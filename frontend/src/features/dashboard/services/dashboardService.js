// Datos del dashboard (Integrante 5): resumen del mes, presupuestos y últimos movimientos.
import { api } from '../../../shared/services/apiClient.js';

export const dashboardService = {
  getSummary: ({ year, month }) => api.get('/transactions/summary', { year, month }),
  getBudgets: ({ year, month }) => api.get('/budgets', { year, month }),
  getRecentTransactions: ({ from, to }) => api.get('/transactions', { from, to, limit: 5, sortBy: 'date', order: 'desc' }),
};
