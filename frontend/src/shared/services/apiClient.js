// Cliente HTTP base. Los servicios de cada feature lo usarán desde el commit 3.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function apiClient(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Error en la petición');
  }
  return data;
}