import { describe, expect, it, vi } from 'vitest';
import { api, ApiError, toQueryString } from './apiClient.js';
import { tokenStorage, UNAUTHORIZED_EVENT } from './tokenStorage.js';
import { jsonResponse } from '../../test/utils.jsx';

describe('apiClient', () => {
  it('arma la query string omitiendo valores vacíos', () => {
    expect(toQueryString({ q: 'café', type: '', page: 2, categoryId: undefined })).toBe('?q=caf%C3%A9&page=2');
    expect(toQueryString({})).toBe('');
  });

  it('envía el token JWT y el cuerpo en JSON', async () => {
    tokenStorage.set('abc123');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(() => jsonResponse({ id: 1 }, 201));
    const data = await api.post('/categories', { name: 'Comida' });

    expect(data).toEqual({ id: 1 });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/categories$/);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer abc123');
    expect(JSON.parse(options.body)).toEqual({ name: 'Comida' });
  });

  it('devuelve null en respuestas 204', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => jsonResponse(null, 204));
    await expect(api.delete('/categories/1')).resolves.toBeNull();
  });

  it('lanza ApiError con el mensaje y los detalles de la API', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      jsonResponse({ status: 'error', message: 'Datos inválidos', details: [{ field: 'body.amount', message: 'x' }] }, 400)
    );
    const error = await api.post('/transactions', {}).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.message).toBe('Datos inválidos');
    expect(error.details).toHaveLength(1);
  });

  it('avisa a la app cuando el token ya no es válido (401)', async () => {
    tokenStorage.set('vencido');
    const listener = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, listener);
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => jsonResponse({ message: 'Token inválido' }, 401));
    await expect(api.get('/users/me')).rejects.toThrow('Token inválido');
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(UNAUTHORIZED_EVENT, listener);
  });

  it('informa cuando no hay conexión con el servidor', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const error = await api.get('/health').catch((e) => e);
    expect(error.status).toBe(0);
  });
});
