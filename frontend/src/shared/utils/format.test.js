import { describe, expect, it } from 'vitest';
import { fieldErrors, formatCurrency, formatDate, monthLabel, shiftPeriod } from './format.js';

describe('format', () => {
  it('formatea pesos colombianos sin decimales', () => {
    expect(formatCurrency(1234567, 'COP').replace(/\s/g, ' ')).toMatch(/\$ ?1\.234\.567$/);
  });

  it('usa decimales para monedas como USD', () => {
    expect(formatCurrency(10.5, 'USD')).toMatch(/10,50/);
  });

  it('formatea fechas AAAA-MM-DD sin correrse por la zona horaria', () => {
    expect(formatDate('2026-12-01')).toMatch(/^1 (de )?dic/);
    expect(formatDate('2026-12-01')).toMatch(/2026$/);
  });

  it('nombra el mes y se mueve entre años', () => {
    expect(monthLabel(2026, 12)).toBe('Diciembre 2026');
    expect(shiftPeriod({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftPeriod({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  });

  it('convierte los detalles de error de la API en errores por campo', () => {
    const error = { details: [{ field: 'body.amount', message: 'Debe ser positivo' }] };
    expect(fieldErrors(error)).toEqual({ amount: 'Debe ser positivo' });
    expect(fieldErrors(null)).toEqual({});
  });
});
