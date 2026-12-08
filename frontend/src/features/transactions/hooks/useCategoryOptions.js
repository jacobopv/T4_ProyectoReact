import { useMemo } from 'react';
import { useApi } from '../../../shared/hooks/useApi.js';
import { transactionsService } from '../services/transactionsService.js';

// Custom Hook: categorías del usuario para los selects (filtradas por tipo con useMemo).
export function useCategoryOptions(type) {
  const { data, loading, error } = useApi(() => transactionsService.categoryOptions(), []);
  const options = useMemo(() => (data ?? []).filter((c) => !type || c.type === type), [data, type]);
  return { options, all: data ?? [], loading, error };
}
