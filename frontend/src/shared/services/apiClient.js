// Cliente HTTP único de la app (Integrante 1). Todos los servicios de las features lo usan.
import { tokenStorage, UNAUTHORIZED_EVENT } from './tokenStorage.js';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

// Error con el código HTTP y el detalle por campo que devuelve la API (400 de validación)
export class ApiError extends Error {
  constructor(message, status, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

// Convierte { a: 1, b: '', c: undefined } en "?a=1" (omite los vacíos)
export const toQueryString = (params = {}) => {
  const entries = Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined);
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
};

export async function apiClient(path, { method = 'GET', body, params, token = tokenStorage.get() } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}${toQueryString(params)}`, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. ¿Está encendida la API?', 0);
  }

  // 204 No Content: no hay cuerpo
  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    // Sesión vencida o inválida: se avisa para cerrar sesión (no aplica al login fallido)
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(data?.message || 'Error en la petición', response.status, data?.details || []);
  }
  return data;
}

// Atajos
export const api = {
  get: (path, params) => apiClient(path, { params }),
  post: (path, body) => apiClient(path, { method: 'POST', body }),
  put: (path, body) => apiClient(path, { method: 'PUT', body }),
  patch: (path, body) => apiClient(path, { method: 'PATCH', body }),
  delete: (path) => apiClient(path, { method: 'DELETE' }),
};
