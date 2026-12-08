import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import PublicOnlyRoute from '../components/PublicOnlyRoute.jsx';
import { AuthProvider } from '../context/AuthProvider.jsx';
import { tokenStorage } from '../../../shared/services/tokenStorage.js';
import { mockFetch, renderWithProviders } from '../../../test/utils.jsx';
import { demoUser } from '../../../test/fixtures.js';

const renderAt = (route) =>
  renderWithProviders(
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<p>Formulario de login</p>} />
      </Route>
      <Route path="/dashboard" element={<p>Dashboard</p>} />
    </Routes>,
    { route, wrapper: AuthProvider }
  );

describe('PublicOnlyRoute', () => {
  it('muestra el login a quien no tiene sesión', () => {
    renderAt('/login');
    expect(screen.getByText('Formulario de login')).toBeInTheDocument();
  });

  it('con sesión activa redirige al dashboard', async () => {
    tokenStorage.set('jwt');
    mockFetch({ 'GET /users/me': demoUser });
    renderAt('/login');
    expect(await screen.findByText('Dashboard')).toBeInTheDocument();
  });
});
