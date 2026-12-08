import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoriesPage from '../pages/CategoriesPage.jsx';
import { AuthProvider } from '../../auth/index.js';
import { mockFetch, renderWithProviders, reply } from '../../../test/utils.jsx';
import { budgets, categories } from '../../../test/fixtures.js';

const renderPage = () => renderWithProviders(<CategoriesPage />, { wrapper: AuthProvider });

describe('CategoriesPage', () => {
  it('lista las categorías separadas en gastos e ingresos', async () => {
    mockFetch({ 'GET /categories': categories, 'GET /budgets': budgets });
    renderPage();
    expect(await screen.findByText('Comida')).toBeInTheDocument();
    expect(screen.getByText('Salario')).toBeInTheDocument();
    expect(screen.getByText('Transporte')).toBeInTheDocument();
  });

  it('crea una categoría y recarga la lista', async () => {
    let list = [...categories];
    const fetchMock = mockFetch({
      'GET /categories': () => list,
      'GET /budgets': budgets,
      'POST /categories': ({ body }) => {
        const created = { id: 4, transactionCount: 0, ...body };
        list = [...list, created];
        return reply(201, created);
      },
    });
    renderPage();
    await screen.findByText('Comida');
    await userEvent.click(screen.getByRole('button', { name: 'Nueva categoría' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText(/nombre/i), 'Mascotas');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Mascotas')).toBeInTheDocument();
    const post = fetchMock.mock.calls.find(([, options]) => options?.method === 'POST');
    expect(JSON.parse(post[1].body)).toMatchObject({ name: 'Mascotas', type: 'EXPENSE' });
  });

  it('muestra el error 409 si la categoría tiene movimientos', async () => {
    mockFetch({
      'GET /categories': categories,
      'GET /budgets': budgets,
      'DELETE /categories/2': reply(409, { status: 'error', message: 'La categoría tiene movimientos asociados' }),
    });
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar Comida' }));
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByText('La categoría tiene movimientos asociados')).toBeInTheDocument();
  });

  it('muestra los presupuestos del mes con sus alertas', async () => {
    mockFetch({ 'GET /categories': categories, 'GET /budgets': budgets });
    renderPage();
    await userEvent.click(screen.getByRole('tab', { name: 'Presupuestos' }));
    expect(await screen.findByText('Superaste 1 presupuesto este mes.')).toBeInTheDocument();
    const comida = screen.getByTestId('budget-100');
    expect(within(comida).getByText('Superado')).toBeInTheDocument();
    expect(within(comida).getByText(/Excedido por/)).toBeInTheDocument();
    expect(within(screen.getByTestId('budget-101')).getByText('Cerca del límite')).toBeInTheDocument();
  });

  it('pide los presupuestos del mes elegido', async () => {
    const fetchMock = mockFetch({ 'GET /categories': categories, 'GET /budgets': budgets });
    renderPage();
    await userEvent.click(screen.getByRole('tab', { name: 'Presupuestos' }));
    await screen.findByTestId('budget-100');
    await userEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));
    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([url]) => url).filter((url) => url.includes('/budgets'));
      expect(urls.length).toBeGreaterThanOrEqual(2);
      expect(urls.at(-1)).not.toBe(urls[0]);
    });
  });
});
