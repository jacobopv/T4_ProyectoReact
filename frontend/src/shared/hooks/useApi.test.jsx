import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useApi } from './useApi.js';

describe('useApi', () => {
  it('pasa por cargando → datos', async () => {
    const fetcher = vi.fn().mockResolvedValue([1, 2]);
    const { result } = renderHook(() => useApi(fetcher, []));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual([1, 2]);
    expect(result.current.error).toBeNull();
  });

  it('expone el error y permite reintentar con reload', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('falló')).mockResolvedValueOnce('ok');
    const { result } = renderHook(() => useApi(fetcher, []));
    await waitFor(() => expect(result.current.error?.message).toBe('falló'));
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.data).toBe('ok'));
    expect(result.current.error).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('vuelve a pedir los datos cuando cambian las dependencias', async () => {
    const fetcher = vi.fn((n) => Promise.resolve(n * 10));
    const { result, rerender } = renderHook(({ n }) => useApi(() => fetcher(n), [n]), { initialProps: { n: 1 } });
    await waitFor(() => expect(result.current.data).toBe(10));
    rerender({ n: 2 });
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toBe(20));
  });
});
