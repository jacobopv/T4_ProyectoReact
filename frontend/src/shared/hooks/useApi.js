import { useCallback, useEffect, useState } from 'react';

/**
 * Custom Hook genérico para leer datos de la API (Integrante 1).
 *   const { data, loading, error, reload } = useApi(() => service.list(filtros), [filtros]);
 * - Vuelve a pedir los datos cuando cambian las dependencias o se llama a reload().
 * - Mientras carga conserva los datos anteriores (las tablas no "parpadean").
 * - Ignora respuestas viejas si el componente cambió de filtros o se desmontó.
 */
export function useApi(fetcher, deps = []) {
  const [reloadCount, setReloadCount] = useState(0);
  const key = JSON.stringify([...deps, reloadCount]);
  const [result, setResult] = useState({ key: null, data: undefined, error: null });

  useEffect(() => {
    let active = true;
    fetcher()
      .then((data) => active && setResult({ key, data, error: null }))
      .catch((error) => active && setResult((prev) => ({ key, data: prev.data, error })));
    return () => {
      active = false;
    };
    // "key" ya resume las dependencias
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setReloadCount((c) => c + 1), []);

  return {
    data: result.data,
    loading: result.key !== key,
    error: result.key === key ? result.error : null,
    reload,
  };
}