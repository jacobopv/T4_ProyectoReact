// Dónde se guarda la sesión: localStorage (persiste al cerrar el navegador).
const TOKEN_KEY = 'finanzas.token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Evento global que avisa "el token ya no sirve" (lo escucha el AuthProvider)
export const UNAUTHORIZED_EVENT = 'auth:unauthorized';
