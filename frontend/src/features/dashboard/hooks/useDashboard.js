import { useMemo, useState } from 'react';
import { useApi } from '../../../shared/hooks/useApi.js';
import { currentPeriod } from '../../../shared/utils/format.js';
import { dashboardService } from '../services/dashboardService.js';

const pad = (n) => String(n).padStart(2, '0');

// Primer y último día del mes en formato AAAA-MM-DD
export const monthBounds = ({ year, month }) => {
  const lastDay = new Date(year, month, 0).getDate();
  return { from: `${year}-${pad(month)}-01`, to: `${year}-${pad(month)}-${pad(lastDay)}` };
};

// Custom Hook del dashboard: junta 3 peticiones y calcula los datos de KPIs y gráficos con useMemo.
export function useDashboard(initialPeriod = currentPeriod()) {
  const [period, setPeriod] = useState(initialPeriod);
  const deps = [period.year, period.month];

  const summary = useApi(() => dashboardService.getSummary(period), deps);
  const budgets = useApi(() => dashboardService.getBudgets(period), deps);
  const recent = useApi(() => dashboardService.getRecentTransactions(monthBounds(period)), deps);

  const derived = useMemo(() => {
    const s = summary.data;
    if (!s) return null;
    const expenses = s.byCategory.filter((c) => c.type === 'EXPENSE');
    const budgetByCategory = Object.fromEntries((budgets.data?.items ?? []).map((b) => [b.categoryId, b.amount]));
    return {
      // Porcentaje del ingreso que queda como ahorro
      savingsRate: s.income > 0 ? Math.round((s.balance / s.income) * 1000) / 10 : null,
      // Dona: distribución de gastos
      pieData: expenses.map((c) => ({ id: c.categoryId, value: c.total, label: c.name, color: c.color })),
      // Barras: gasto vs presupuesto por categoría
      barData: expenses.map((c) => ({ name: c.name, spent: c.total, budget: budgetByCategory[c.categoryId] ?? 0 })),
      alerts: (budgets.data?.items ?? []).filter((b) => b.status !== 'OK'),
    };
  }, [summary.data, budgets.data]);

  return {
    period,
    setPeriod,
    summary: summary.data,
    recent: recent.data?.data ?? [],
    derived,
    loading: summary.loading || budgets.loading || recent.loading,
    error: summary.error || budgets.error || recent.error,
    reload: () => {
      summary.reload();
      budgets.reload();
      recent.reload();
    },
  };
}
