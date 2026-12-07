import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext.js';
import { authService } from '../services/authService.js';
import { tokenStorage, UNAUTHORIZED_EVENT } from '../../../shared/services/tokenStorage.js';

// Estado global de la sesión (Integrante 2). Persiste el token en localStorage y,
// al recargar la página, lo valida contra GET /users/me.
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStorage.get());
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (tokenStorage.get() ? 'checking' : 'anonymous'));

  const logout = useCallback(() => {
    tokenStorage.clear();
    setToken(null);
    setUser(null);
    setStatus('anonymous');
  }, []);

  const startSession = useCallback(({ user: newUser, token: newToken }) => {
    tokenStorage.set(newToken);
    setToken(newToken);
    setUser(newUser);
    setStatus('authenticated');
    return newUser;
  }, []);

  // Al abrir la app con un token guardado: comprobar que sigue siendo válido
  useEffect(() => {
    if (status !== 'checking') return;
    let active = true;
    authService
      .getProfile(token)
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        setStatus('authenticated');
      })
      .catch(() => active && logout());
    return () => {
      active = false;
    };
  }, [status, token, logout]);

  // Si cualquier petición responde 401 (token vencido), se cierra la sesión
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  const value = useMemo(
    () => ({
      user,
      token,
      status,
      isAuthenticated: status === 'authenticated',
      currency: user?.currency || 'COP',
      login: async (credentials) => startSession(await authService.login(credentials)),
      register: async (data) => startSession(await authService.register(data)),
      logout,
      updateProfile: async (data) => {
        const updated = await authService.updateProfile(data);
        setUser(updated);
        return updated;
      },
      changePassword: (data) => authService.changePassword(data),
      deleteAccount: async () => {
        await authService.deleteAccount();
        logout();
      },
    }),
    [user, token, status, startSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
