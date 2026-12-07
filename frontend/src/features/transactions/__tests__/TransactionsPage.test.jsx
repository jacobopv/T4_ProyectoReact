import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransactionsPage from '../pages/TransactionsPage.jsx';
import { AuthProvider } from '../../auth/index.js';
import { mockFetch, renderWithProviders, reply } from '../../../test/utils.jsx';
import { categories, pageOf, transactions } from '../../../test/fixtures.js';

const renderPage = () => renderWithProviders(<TransactionsPage />, { wrapper: AuthProvider });
const listCalls = (fetchMock) =>
  fetchMock.mock.calls.filter(([url, options]) => url.includes('/transactions?') && (options?.method ?? 'GET') === 'GET').map(([url]) => new URL(url).searchParams);

describe('TransactionsPage', () => {
  it('lista los movimientos con su total', async () => {
    mockFetch({ 'GET /transactions': pageOf(transactions), 'GET /categories': categories });
    renderPage();
    expect((await screen.findAllByText('Pago de nómina')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Mercado').length).toBeGreaterThan(0);
    expect(screen.getByText('2 movimiento(s)')).toBeInTheDocument();
  });

  it('pide la primera página ordenada por fecha descendente', async () => {
    const fetchMock = mockFetch({ 'GET /transactions': pageOf(transactions), 'GET /categories': categories });
    renderPage();
    await screen.findAllByText('Mercado');
    const params = listCalls(fetchMock)[0];
    expect(params.get('page')).toBe('1');
    expect(params.get('limit')).toBe('10');
    expect(params.get('sortBy')).toBe('date');
    expect(params.get('order')).toBe('desc');
  });

  it('busca por texto (con debounce) y muestra "Sin resultados"', async () => {
    const fetchMock = mockFetch({
      'GET /transactions': ({ params }) => pageOf(params.get('q') ? [] : transactions),
      'GET /categories': categories,
    });
    renderPage();
    await screen.findAllByText('Mercado');
    await userEvent.type(screen.getByLabelText('Buscar'), 'xyz');
    expect(await screen.findByText('Sin resultados')).toBeInTheDocument();
    const withQ = listCalls(fetchMock).filter((p) => p.get('q'));
    expect(withQ).toHaveLength(1); // una sola petición gracias al debounce
    expect(withQ[0].get('q')).toBe('xyz');
  });

  it('valida y registra un gasto nuevo', async () => {
    let list = [...transactions];
    const fetchMock = mockFetch({
      'GET /transactions': () => pageOf(list),
      'GET /categories': ({ params }) => categories.filter((c) => !params.get('type') || c.type === params.get('type')),
      'POST /transactions': ({ body }) => {
        const created = { id: 12, ...body, category: categories.find((c) => c.id === body.categoryId) };
        list = [created, ...list];
        return reply(201, created);
      },
    });
    renderPage();
    await screen.findAllByText('Mercado');
    await userEvent.click(screen.getByRole('button', { name: 'Nuevo movimiento' }));
    const dialog = await screen.findByRole('dialog');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }));
    expect(within(dialog).getByText('Elige una categoría')).toBeInTheDocument();
    expect(within(dialog).getByText('El monto debe ser mayor que 0')).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('combobox', { name: /categoría/i }));
    await userEvent.click(await screen.findByRole('option', { name: /Transporte/ }));
    await userEvent.type(within(dialog).getByLabelText(/monto/i), '12000');
    await userEvent.type(within(dialog).getByLabelText(/descripción/i), 'Bus');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect((await screen.findAllByText('Bus')).length).toBeGreaterThan(0);
    const post = fetchMock.mock.calls.find(([, options]) => options?.method === 'POST');
    expect(JSON.parse(post[1].body)).toMatchObject({ type: 'EXPENSE', categoryId: 3, amount: 12000, description: 'Bus' });
  });

  it('elimina un movimiento después de confirmar', async () => {
    let list = [...transactions];
    const fetchMock = mockFetch({
      'GET /transactions': () => pageOf(list),
      'GET /categories': categories,
      'DELETE /transactions/11': () => {
        list = list.filter((t) => t.id !== 11);
        return reply(204, null);
      },
    });
    renderPage();
    await screen.findAllByText('Mercado');
    await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar movimiento' })[1]);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/Mercado/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }));
    await waitFor(() => expect(screen.queryAllByText('Mercado')).toHaveLength(0));
    expect(fetchMock.mock.calls.some(([, o]) => o?.method === 'DELETE')).toBe(true);
  });

  it('muestra un estado vacío para usuarios nuevos', async () => {
    mockFetch({ 'GET /transactions': pageOf([]), 'GET /categories': categories });
    renderPage();
    expect(await screen.findByText('Aún no tienes movimientos')).toBeInTheDocument();
  });
});
