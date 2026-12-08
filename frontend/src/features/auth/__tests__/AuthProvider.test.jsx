import { describe, expect, it } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AuthProvider } from '../context/AuthProvider.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { tokenStorage, UNAUTHORIZED_EVENT } from '../../../shared/services/tokenStorage.js';
import { mockFetch, reply } from '../../../test/utils.jsx';
import { demoUser } from '../../../test/fixtures.js';

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

describe('AuthProvider / useAuth', () => {
  it('inicia sesión, guarda el token y lo borra al cerrar sesión', async () => {
    const fetchMock = mockFetch({ 'POST /auth/login': { user: demoUser, token: 'jwt-1' } });
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.status).toBe('anonymous');

    await act(() => result.current.login({ email: demoUser.email, password: 'Demo12345' }));
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user.name).toBe('Usuario Demo');
    expect(tokenStorage.get()).toBe('jwt-1');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ email: demoUser.email, password: 'Demo12345' });

    act(() => result.current.logout());
    expect(result.current.status).toBe('anonymous');
    expect(tokenStorage.get()).toBeNull();
  });

  it('recupera la sesión desde un token guardado', async () => {
    tokenStorage.set('jwt-guardado');
    const fetchMock = mockFetch({ 'GET /users/me': demoUser });
    const { result } = renderHook(() => useAuth(), { wrapper });
    expect(result.current.status).toBe('checking');
    await waitFor(() => expect(result.current.status).toBe('authenticated'));
    expect(result.current.currency).toBe('COP');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer jwt-guardado');
  });

  it('descarta un token vencido', async () => {
    tokenStorage.set('jwt-vencido');
    mockFetch({ 'GET /users/me': reply(401, { status: 'error', message: 'Token inválido o expirado' }) });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.status).toBe('anonymous'));
    expect(tokenStorage.get()).toBeNull();
  });

  it('cierra la sesión si alguna petición responde 401', async () => {
    tokenStorage.set('jwt');
    mockFetch({ 'GET /users/me': demoUser });
    const { result } = renderHook(() => useAuth(), { wrapper });
    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    act(() => window.dispatchEvent(new Event(UNAUTHORIZED_EVENT)));
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('useAuth falla fuera del provider', () => {
    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/);
  });
});
