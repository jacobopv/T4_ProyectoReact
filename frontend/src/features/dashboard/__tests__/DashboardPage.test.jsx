import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import DashboardPage from '../pages/DashboardPage.jsx';
import { AuthProvider } from '../../auth/index.js';
import { tokenStorage } from '../../../shared/services/tokenStorage.js';
import { mockFetch, renderWithProviders, reply } from '../../../test/utils.jsx';
import { budgets, demoUser, pageOf, summary, transactions } from '../../../test/fixtures.js';

const routes = {
  'GET /users/me': demoUser,
  'GET /transactions/summary': summary,
  'GET /budgets': budgets,
  'GET /transactions': pageOf(transactions),
};

const renderPage = () => {
  tokenStorage.set('jwt');
  return renderWithProviders(<DashboardPage />, { wrapper: AuthProvider });
};

describe('DashboardPage', () => {
  it('muestra los KPIs del mes', async () => {
    mockFetch(routes);
    renderPage();
    const kpi = (title) => screen.getByText(title).closest('.MuiCard-root');
    await screen.findByText('Ingresos');
    expect(kpi('Ingresos')).toHaveTextContent(/4\.500\.000/);
    expect(kpi('Gastos')).toHaveTextContent(/1\.250\.000/);
    expect(kpi('Gastos')).toHaveTextContent('6 movimiento(s) en el mes');
    expect(kpi('Balance')).toHaveTextContent(/3\.250\.000/);
    expect(screen.getByText('41.7%')).toBeInTheDocument();
    expect(screen.getByText('Ahorro: 72.2% de los ingresos')).toBeInTheDocument();
    expect(await screen.findByText('Hola, Usuario')).toBeInTheDocument();
  });

  it('alerta los presupuestos superados o cerca del límite', async () => {
    mockFetch(routes);
    renderPage();
    const exceeded = await screen.findByText(/Presupuesto superado/);
    expect(exceeded).toHaveTextContent('Comida');
    expect(screen.getByText(/Cerca del límite/)).toHaveTextContent('Transporte');
  });

  it('lista los últimos movimientos y los gráficos', async () => {
    mockFetch(routes);
    renderPage();
    const recent = (await screen.findByText('Últimos movimientos')).closest('.MuiCard-root');
    expect(within(recent).getByText('Pago de nómina')).toBeInTheDocument();
    expect(screen.getByText('Gastos por categoría')).toBeInTheDocument();
    expect(screen.getByText('Gasto vs. presupuesto')).toBeInTheDocument();
  });

  it('muestra estados vacíos en un mes sin datos', async () => {
    mockFetch({
      ...routes,
      'GET /transactions/summary': { ...summary, income: 0, expense: 0, balance: 0, transactionCount: 0, budgetUsedPercentage: 0, byCategory: [] },
      'GET /budgets': { ...budgets, items: [], exceededCount: 0 },
      'GET /transactions': pageOf([]),
    });
    renderPage();
    expect(await screen.findByText('Sin gastos este mes')).toBeInTheDocument();
    expect(screen.getByText('Sin ingresos este mes')).toBeInTheDocument();
    expect(screen.getByText('No hay movimientos en este mes.')).toBeInTheDocument();
  });

  it('permite reintentar si la API falla', async () => {
    mockFetch({ ...routes, 'GET /transactions/summary': reply(500, { status: 'error', message: 'Error interno del servidor' }) });
    renderPage();
    expect(await screen.findByText('Error interno del servidor')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reintentar/i })).toBeInTheDocument();
  });
});
