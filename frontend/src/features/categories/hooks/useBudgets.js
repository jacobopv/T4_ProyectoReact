import { useState } from 'react';
import { useApi } from '../../../shared/hooks/useApi.js';
import { currentPeriod } from '../../../shared/utils/format.js';
import { budgetsService } from '../services/budgetsService.js';

// Custom Hook: presupuestos del mes elegido (con gastado, % y estado) + acciones CRUD.
export function useBudgets(initialPeriod = currentPeriod()) {
  const [period, setPeriod] = useState(initialPeriod);
  const { data, loading, error, reload } = useApi(() => budgetsService.list(period), [period.year, period.month]);

  const run = async (action) => {
    const result = await action();
    reload();
    return result;
  };

  return {
    period,
    setPeriod,
    budgets: data?.items ?? [],
    totals: data,
    loading,
    error,
    reload,
    createBudget: (values) => run(() => budgetsService.create({ ...values, year: period.year, month: period.month })),
    updateBudget: (id, amount) => run(() => budgetsService.update(id, amount)),
    deleteBudget: (id) => run(() => budgetsService.remove(id)),
  };
}
