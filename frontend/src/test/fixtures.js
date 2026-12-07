// Datos de ejemplo que imitan las respuestas reales de la API (Integrante 1).
export const demoUser = {
  id: 1,
  name: 'Usuario Demo',
  email: 'demo@finanzas.app',
  currency: 'COP',
  monthlyBudget: 3000000,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

export const categories = [
  { id: 1, name: 'Salario', type: 'INCOME', color: '#2e7d32', icon: 'Work', transactionCount: 1 },
  { id: 2, name: 'Comida', type: 'EXPENSE', color: '#ef6c00', icon: 'Restaurant', transactionCount: 2 },
  { id: 3, name: 'Transporte', type: 'EXPENSE', color: '#1565c0', icon: 'DirectionsBus', transactionCount: 0 },
];

export const transactions = [
  { id: 10, type: 'INCOME', amount: 4500000, date: '2026-12-01', description: 'Pago de nómina', categoryId: 1, category: categories[0] },
  { id: 11, type: 'EXPENSE', amount: 85000, date: '2026-12-02', description: 'Mercado', categoryId: 2, category: categories[1] },
];

export const pageOf = (data, { page = 1, limit = 10 } = {}) => ({
  data,
  pagination: { page, limit, total: data.length, totalPages: Math.max(1, Math.ceil(data.length / limit)) },
});

export const summary = {
  year: 2026,
  month: 12,
  currency: 'COP',
  income: 4500000,
  expense: 1250000,
  balance: 3250000,
  transactionCount: 6,
  monthlyBudget: 3000000,
  budgetUsedPercentage: 41.7,
  byCategory: [
    { categoryId: 1, name: 'Salario', color: '#2e7d32', icon: 'Work', type: 'INCOME', total: 4500000, percentage: 100 },
    { categoryId: 2, name: 'Comida', color: '#ef6c00', icon: 'Restaurant', type: 'EXPENSE', total: 950000, percentage: 76 },
    { categoryId: 3, name: 'Transporte', color: '#1565c0', icon: 'DirectionsBus', type: 'EXPENSE', total: 300000, percentage: 24 },
  ],
};

export const budgets = {
  year: 2026,
  month: 12,
  totalBudgeted: 1100000,
  totalSpent: 1250000,
  exceededCount: 1,
  items: [
    { id: 100, categoryId: 2, category: { id: 2, name: 'Comida', color: '#ef6c00', icon: 'Restaurant' }, year: 2026, month: 12, amount: 800000, spent: 950000, remaining: -150000, percentage: 118.8, status: 'EXCEEDED' },
    { id: 101, categoryId: 3, category: { id: 3, name: 'Transporte', color: '#1565c0', icon: 'DirectionsBus' }, year: 2026, month: 12, amount: 300000, spent: 300000, remaining: 0, percentage: 100, status: 'WARNING' },
  ],
};
