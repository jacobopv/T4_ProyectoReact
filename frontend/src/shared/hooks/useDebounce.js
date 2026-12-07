import { useEffect, useState } from 'react';

// Custom Hook: devuelve el valor solo cuando el usuario deja de escribir (evita una petición por tecla).
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}