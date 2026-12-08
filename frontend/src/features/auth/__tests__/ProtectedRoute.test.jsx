import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import { AuthProvider } from '../context/AuthProvider.jsx';
import { tokenStorage } from '../../../shared/services/tokenStorage.js';
import { mockFetch, renderWithProviders } from '../../../test/utils.jsx';
import { demoUser } from '../../../test/fixtures.js';

function LoginStub() {
  const location = useLocation();
  return <p>Login (venía de {location.state?.from})</p>;
}

const renderAt = (route) =>
  renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginStub />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/transactions" element={<p>Zona privada</p>} />
      </Route>
    </Routes>,
    { route, wrapper: AuthProvider }
  );

describe('ProtectedRoute', () => {
  it('manda al login a quien no tiene sesión y recuerda la ruta', () => {
    renderAt('/transactions');
    expect(screen.getByText('Login (venía de /transactions)')).toBeInTheDocument();
  });

  it('deja pasar cuando el token es válido', async () => {
    tokenStorage.set('jwt');
    mockFetch({ 'GET /users/me': demoUser });
    renderAt('/transactions');
    expect(screen.getByText('Verificando sesión...')).toBeInTheDocument();
    expect(await screen.findByText('Zona privada')).toBeInTheDocument();
  });
});
