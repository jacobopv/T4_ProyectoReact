import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import { AuthProvider } from '../context/AuthProvider.jsx';
import { mockFetch, renderWithProviders, reply } from '../../../test/utils.jsx';
import { demoUser } from '../../../test/fixtures.js';

const renderAt = (route) =>
  renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<p>Panel principal</p>} />
    </Routes>,
    { route, wrapper: AuthProvider }
  );

describe('LoginPage', () => {
  it('entra al dashboard con credenciales correctas', async () => {
    mockFetch({ 'POST /auth/login': { user: demoUser, token: 'jwt' } });
    renderAt('/login');
    await userEvent.type(screen.getByLabelText(/correo/i), demoUser.email);
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'Demo12345');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Panel principal')).toBeInTheDocument();
  });

  it('muestra el error de la API', async () => {
    mockFetch({ 'POST /auth/login': reply(401, { status: 'error', message: 'Credenciales inválidas' }) });
    renderAt('/login');
    await userEvent.type(screen.getByLabelText(/correo/i), 'otro@correo.com');
    await userEvent.type(screen.getByLabelText(/contraseña/i), 'mala');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText('Credenciales inválidas')).toBeInTheDocument();
  });
});

describe('RegisterPage', () => {
  it('valida que las contraseñas coincidan antes de llamar a la API', async () => {
    const fetchMock = mockFetch({});
    renderAt('/register');
    await userEvent.type(screen.getByLabelText(/^contraseña/i), 'Clave12345');
    await userEvent.type(screen.getByLabelText(/confirmar/i), 'Otra12345');
    await userEvent.click(screen.getByRole('button', { name: /crear cuenta/i }));
    expect(await screen.findByText('Las contraseñas no coinciden')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('registra al usuario y envía solo los campos de la API', async () => {
    const fetchMock = mockFetch({ 'POST /auth/register': reply(201, { user: demoUser, token: 'jwt' }) });
    renderAt('/register');
    await userEvent.type(screen.getByLabelText(/nombre/i), 'Ana Pérez');
    await userEvent.type(screen.getByLabelText(/correo/i), 'ana@correo.com');
    await userEvent.type(screen.getByLabelText(/^contraseña/i), 'Clave12345');
    await userEvent.type(screen.getByLabelText(/confirmar/i), 'Clave12345');
    await userEvent.click(screen.getByRole('button', { name: /crear cuenta/i }));
    expect(await screen.findByText('Panel principal')).toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      name: 'Ana Pérez',
      email: 'ana@correo.com',
      password: 'Clave12345',
      currency: 'COP',
    });
  });
});
