import { describe, expect, it } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { monthBounds, useDashboard } from '../hooks/useDashboard.js';
import { mockFetch } from '../../../test/utils.jsx';
import { budgets, pageOf, summary, transactions } from '../../../test/fixtures.js';

describe('useDashboard', () => {
  it('calcula el primer y último día del mes', () => {
    expect(monthBounds({ year: 2026, month: 12 })).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(monthBounds({ year: 2028, month: 2 })).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });

  it('combina resumen y presupuestos en datos para los gráficos', async () => {
    const fetchMock = mockFetch({
      'GET /transactions/summary': summary,
      'GET /budgets': budgets,
      'GET /transactions': pageOf(transactions),
    });
    const { result } = renderHook(() => useDashboard({ year: 2026, month: 12 }));
    await waitFor(() => expect(result.current.loading).toBe(false));

    const { derived } = result.current;
    expect(derived.savingsRate).toBe(72.2);
    expect(derived.pieData.map((d) => d.label)).toEqual(['Comida', 'Transporte']); // solo gastos
    expect(derived.barData).toEqual([
      { name: 'Comida', spent: 950000, budget: 800000 },
      { name: 'Transporte', spent: 300000, budget: 300000 },
    ]);
    expect(derived.alerts).toHaveLength(2);
    expect(result.current.recent).toHaveLength(2);

    const recentUrl = fetchMock.mock.calls.map(([url]) => url).find((url) => url.includes('/transactions?'));
    expect(recentUrl).toContain('from=2026-12-01');
    expect(recentUrl).toContain('to=2026-12-31');
    expect(recentUrl).toContain('limit=5');
  });
});
