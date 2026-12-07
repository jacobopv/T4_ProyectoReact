import { useMemo, useState } from "react";
import { useApi } from "../../../shared/hooks/useApi.js";
import { useDebounce } from "../../../shared/hooks/useDebounce.js";
import { transactionsService } from "../services/transactionsService.js";

export const EMPTY_FILTERS = {
  q: "",
  type: "",
  categoryId: "",
  from: "",
  to: "",
};

// Custom Hook: filtros + paginación + orden + CRUD de transacciones.
export function useTransactions() {
  const [filters, setFiltersState] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(0); // MUI cuenta páginas desde 0; la API desde 1
  const [limit, setLimit] = useState(10);
  const [sort, setSort] = useState({ sortBy: "date", order: "desc" });

  // La búsqueda de texto espera a que el usuario deje de escribir
  const debouncedQ = useDebounce(filters.q, 400);

  const query = useMemo(
    () => ({
      ...filters,
      q: debouncedQ.trim(),
      page: page + 1,
      limit,
      ...sort,
    }),
    [filters, debouncedQ, page, limit, sort],
  );

  const { data, loading, error, reload } = useApi(
    () => transactionsService.list(query),
    [query],
  );

  // Al cambiar un filtro se vuelve a la primera página
  const setFilters = (changes) => {
    setFiltersState((prev) => ({ ...prev, ...changes }));
    setPage(0);
  };

  const run = async (action) => {
    const result = await action();
    reload();
    return result;
  };

  const activeFilters = Object.values(filters).filter(Boolean).length;

  return {
    transactions: data?.data ?? [],
    total: data?.pagination.total ?? 0,
    loading,
    error,
    reload,
    filters,
    setFilters,
    clearFilters: () => setFilters(EMPTY_FILTERS),
    activeFilters,
    page,
    setPage,
    limit,
    setLimit: (value) => {
      setLimit(value);
      setPage(0);
    },
    sort,
    toggleSort: (sortBy) =>
      setSort((prev) => ({
        sortBy,
        order: prev.sortBy === sortBy && prev.order === "desc" ? "asc" : "desc",
      })),
    createTransaction: (values) =>
      run(() => transactionsService.create(values)),
    updateTransaction: (id, values) =>
      run(() => transactionsService.update(id, values)),
    deleteTransaction: (id) => run(() => transactionsService.remove(id)),
  };
}
