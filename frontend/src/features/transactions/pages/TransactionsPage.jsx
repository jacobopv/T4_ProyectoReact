import { useState } from 'react';
import { Alert, Button, LinearProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTransactions } from '../hooks/useTransactions.js';
import { useCategoryOptions } from '../hooks/useCategoryOptions.js';
import TransactionFilters from '../components/TransactionFilters.jsx';
import TransactionTable from '../components/TransactionTable.jsx';
import TransactionFormDialog from '../components/TransactionFormDialog.jsx';
import { useAuth } from '../../auth/index.js';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import LoadingState from '../../../shared/components/LoadingState.jsx';
import ErrorAlert from '../../../shared/components/ErrorAlert.jsx';
import EmptyState from '../../../shared/components/EmptyState.jsx';
import ConfirmDialog from '../../../shared/components/ConfirmDialog.jsx';
import { formatCurrency, formatDate } from '../../../shared/utils/format.js';

// Gestión de transacciones (CRUD) con filtros, búsqueda, orden y paginación.
export default function TransactionsPage() {
  const { currency } = useAuth();
  const tx = useTransactions();
  const { all: categories } = useCategoryOptions();
  const [dialog, setDialog] = useState(null); // { item?: transacción a editar }
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await tx.deleteTransaction(toDelete.id);
      setToDelete(null);
    } catch (err) {
      setDeleteError(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const firstLoad = tx.loading && tx.transactions.length === 0 && !tx.error;

  return (
    <>
      <PageHeader
        title="Transacciones"
        subtitle={`${tx.total} movimiento(s)${tx.activeFilters ? ' con los filtros aplicados' : ''}`}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({})}>
            Nuevo movimiento
          </Button>
        }
      />

      <TransactionFilters
        filters={tx.filters}
        onChange={tx.setFilters}
        onClear={tx.clearFilters}
        activeFilters={tx.activeFilters}
        categories={categories}
      />

      {deleteError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}
      <ErrorAlert error={tx.error} onRetry={tx.reload} />

      {firstLoad ? (
        <LoadingState />
      ) : tx.transactions.length === 0 && !tx.loading ? (
        <EmptyState
          title={tx.activeFilters ? 'Sin resultados' : 'Aún no tienes movimientos'}
          description={tx.activeFilters ? 'Prueba con otros filtros.' : 'Registra tu primer ingreso o gasto.'}
          action={
            tx.activeFilters ? (
              <Button onClick={tx.clearFilters}>Limpiar filtros</Button>
            ) : (
              <Button variant="outlined" onClick={() => setDialog({})}>
                Registrar movimiento
              </Button>
            )
          }
        />
      ) : (
        <>
          {tx.loading && <LinearProgress sx={{ mb: 1 }} />}
          <TransactionTable
            transactions={tx.transactions}
            currency={currency}
            total={tx.total}
            page={tx.page}
            limit={tx.limit}
            sort={tx.sort}
            onPageChange={tx.setPage}
            onLimitChange={tx.setLimit}
            onSort={tx.toggleSort}
            onEdit={(item) => setDialog({ item })}
            onDelete={setToDelete}
          />
        </>
      )}

      {dialog && (
        <TransactionFormDialog
          key={dialog.item?.id ?? 'new'}
          open
          transaction={dialog.item}
          onClose={() => setDialog(null)}
          onSubmit={(values) => (dialog.item ? tx.updateTransaction(dialog.item.id, values) : tx.createTransaction(values))}
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="¿Eliminar movimiento?"
        message={
          toDelete
            ? `${toDelete.description || toDelete.category?.name} · ${formatCurrency(toDelete.amount, currency)} · ${formatDate(toDelete.date)}`
            : ''
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
