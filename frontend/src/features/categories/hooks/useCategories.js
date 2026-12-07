import { useMemo } from 'react';
import { useApi } from '../../../shared/hooks/useApi.js';
import { categoriesService } from '../services/categoriesService.js';

// Custom Hook: lista de categorías + acciones CRUD que recargan la lista al terminar.
export function useCategories() {
  const { data, loading, error, reload } = useApi(() => categoriesService.list(), []);
  const categories = useMemo(() => data ?? [], [data]);

  // Separadas por tipo para mostrarlas en dos grupos
  const grouped = useMemo(
    () => ({
      INCOME: categories.filter((c) => c.type === 'INCOME'),
      EXPENSE: categories.filter((c) => c.type === 'EXPENSE'),
    }),
    [categories]
  );

  const run = async (action) => {
    const result = await action();
    reload();
    return result;
  };

  return {
    categories,
    grouped,
    loading,
    error,
    reload,
    createCategory: (values) => run(() => categoriesService.create(values)),
    updateCategory: (id, values) => run(() => categoriesService.update(id, values)),
    deleteCategory: (id) => run(() => categoriesService.remove(id)),
  };
}
