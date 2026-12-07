import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppRoutes } from './App.jsx';
import { AuthProvider } from '../features/auth/index.js';
import { tokenStorage } from '../shared/services/tokenStorage.js';
import { mockFetch, renderWithProviders } from '../test/utils.jsx';
import { budgets, categories, demoUser, pageOf, summary, transactions } from '../test/fixtures.js';

const api = {
  'GET /users/me': demoUser,
  'POST /auth/login': { user: demoUser, token: 'jwt' },
  'GET /transactions/summary': summary,
  'GET /budgets': budgets,
  'GET /transactions': pageOf(transactions),
  'GET /categories': categories,
};

const renderApp = (route) => renderWithProviders(<AppRoutes />, { route, wrapper: AuthProvider });

describe('Rutas de la aplicación', () => {
  it('sin sesión, cualquier ruta privada lleva al login', async () => {
    mockFetch(api);
    renderApp('/transactions');
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    // La navegación pública no muestra los módulos privados
    expect(screen.getAllByRole('link', { name: /registrarse/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: /movimientos/i })).not.toBeInTheDocument();
  });

  it('después de iniciar sesión vuelve a la página que se pidió', async () => {
    mockFetch(api);
    renderApp('/transactions');
    await userEvent.type(await screen.findByLabelText(/correo/i), demoUser.email);
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'Demo12345');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('heading', { name: 'Transacciones' })).toBeInTheDocument();
  });

  it('con sesión, el login redirige al dashboard', async () => {
    tokenStorage.set('jwt');
    mockFetch(api);
    renderApp('/login');
    expect(await screen.findByText('Hola, Usuario', {}, { timeout: 3000 })).toBeInTheDocument();
  });

  it('una ruta desconocida lleva al dashboard', async () => {
    tokenStorage.set('jwt');
    mockFetch(api);
    renderApp('/no-existe');
    expect(await screen.findByText('Resumen de tus finanzas del mes', {}, { timeout: 3000 })).toBeInTheDocument();
  });

  it('el menú de usuario cierra la sesión', async () => {
    tokenStorage.set('jwt');
    mockFetch(api);
    renderApp('/categories');
    await userEvent.click(await screen.findByRole('button', { name: 'Menú de usuario' }));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByText(demoUser.email)).toBeInTheDocument();
    await userEvent.click(within(menu).getByRole('menuitem', { name: /cerrar sesión/i }));
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    await waitFor(() => expect(tokenStorage.get()).toBeNull());
  });
});
