// Ayuda para las pruebas: renderiza con tema MUI y router (Integrante 1).
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { createAppTheme } from '../shared/theme/theme.js';

export function renderWithProviders(ui, { route = '/', wrapper: Extra } = {}) {
  const Wrapper = ({ children }) => (
    <ThemeProvider theme={createAppTheme('light')}>
      <CssBaseline />
      <MemoryRouter initialEntries={[route]}>{Extra ? <Extra>{children}</Extra> : children}</MemoryRouter>
    </ThemeProvider>
  );
  return render(ui, { wrapper: Wrapper });
}

// Respuesta falsa de fetch
export const jsonResponse = (body, status = 200) =>
  Promise.resolve(
    new Response(status === 204 ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  );

// Simula la API: routes = { 'GET /categories': cuerpo | ({ params, body }) => cuerpo | reply(status, cuerpo) }
export const reply = (status, body) => ({ __reply: true, status, body });

export function mockFetch(routes) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, options = {}) => {
    const { pathname, searchParams } = new URL(url);
    const key = `${options.method || 'GET'} ${pathname.replace(/^\/api/, '')}`;
    const route = routes[key];
    if (route === undefined) return jsonResponse({ status: 'error', message: `Sin mock para ${key}` }, 500);
    const result =
      typeof route === 'function'
        ? await route({ params: searchParams, body: options.body ? JSON.parse(options.body) : undefined })
        : route;
    return result?.__reply ? jsonResponse(result.body, result.status) : jsonResponse(result);
  });
}