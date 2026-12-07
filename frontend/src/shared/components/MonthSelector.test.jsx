import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MonthSelector from './MonthSelector.jsx';
import { renderWithProviders } from '../../test/utils.jsx';

describe('MonthSelector', () => {
  it('muestra el mes y avanza/retrocede', async () => {
    const onChange = vi.fn();
    renderWithProviders(<MonthSelector value={{ year: 2026, month: 12 }} onChange={onChange} />);
    expect(screen.getByText('Diciembre 2026')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }));
    expect(onChange).toHaveBeenLastCalledWith({ year: 2027, month: 1 });
    await userEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));
    expect(onChange).toHaveBeenLastCalledWith({ year: 2026, month: 11 });
  });
});
