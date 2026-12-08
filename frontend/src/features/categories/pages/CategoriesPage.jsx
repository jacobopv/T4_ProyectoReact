import { useMemo, useState } from 'react';
import { Alert, Box, Button, Grid, Paper, Tab, Tabs, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useCategories } from '../hooks/useCategories.js';
import { useBudgets } from '../hooks/useBudgets.js';
import CategoryList from '../components/CategoryList.jsx';
import CategoryFormDialog from '../components/CategoryFormDialog.jsx';
import BudgetList from '../components/BudgetList.jsx';
import BudgetFormDialog from '../components/BudgetFormDialog.jsx';
import { useAuth } from '../../auth/index.js';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import LoadingState from '../../../shared/components/LoadingState.jsx';
import ErrorAlert from '../../../shared/components/ErrorAlert.jsx';
import EmptyState from '../../../shared/components/EmptyState.jsx';
import ConfirmDialog from '../../../shared/components/ConfirmDialog.jsx';
import MonthSelector from '../../../shared/components/MonthSelector.jsx';
import { formatCurrency } from '../../../shared/utils/format.js';

// Categorías personalizadas + presupuestos mensuales con alertas (requisito 5).
export default function CategoriesPage() {
  const { currency } = useAuth();
  const [tab, setTab] = useState('categories');
  const categoriesState = useCategories();
  const budgetsState = useBudgets();

  // dialog: { kind: 'category' | 'budget', item?: objeto a editar }
  const [dialog, setDialog] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Categorías de gasto que aún no tienen presupuesto en el mes elegido
  const availableForBudget = useMemo(() => {
    const used = new Set(budgetsState.budgets.map((b) => b.categoryId));
    return categoriesState.grouped.EXPENSE.filter((c) => !used.has(c.id));
  }, [budgetsState.budgets, categoriesState.grouped]);

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      if (toDelete.kind === 'category') {
        await categoriesState.deleteCategory(toDelete.item.id);
        budgetsState.reload(); // sus presupuestos se borran en cascada
      }
      else await budgetsState.deleteBudget(toDelete.item.id);
      setToDelete(null);
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const totals = budgetsState.totals;

  return (
    <>
      <PageHeader
        title="Categorías y presupuestos"
        subtitle="Organiza tus movimientos y define límites de gasto mensual"
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setDialog({ kind: tab === 'categories' ? 'category' : 'budget' })}
          >
            {tab === 'categories' ? 'Nueva categoría' : 'Nuevo presupuesto'}
          </Button>
        }
      />

      <Paper variant="outlined" sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="fullWidth">
          <Tab value="categories" label="Categorías" />
          <Tab value="budgets" label="Presupuestos" />
        </Tabs>
      </Paper>

      {deleteError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      {tab === 'categories' && (
        <>
          <ErrorAlert error={categoriesState.error} onRetry={categoriesState.reload} />
          {categoriesState.loading && !categoriesState.categories.length ? (
            <LoadingState />
          ) : (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <CategoryList
                  title="Gastos"
                  categories={categoriesState.grouped.EXPENSE}
                  onEdit={(item) => setDialog({ kind: 'category', item })}
                  onDelete={(item) => setToDelete({ kind: 'category', item })}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <CategoryList
                  title="Ingresos"
                  categories={categoriesState.grouped.INCOME}
                  onEdit={(item) => setDialog({ kind: 'category', item })}
                  onDelete={(item) => setToDelete({ kind: 'category', item })}
                />
              </Grid>
            </Grid>
          )}
        </>
      )}

      {tab === 'budgets' && (
        <>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2 }}>
            <MonthSelector value={budgetsState.period} onChange={budgetsState.setPeriod} />
            {totals && totals.items.length > 0 && (
              <Typography color="text.secondary">
                Gastado {formatCurrency(totals.totalSpent, currency)} de {formatCurrency(totals.totalBudgeted, currency)}
              </Typography>
            )}
          </Box>
          {totals?.exceededCount > 0 && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {totals.exceededCount === 1
                ? 'Superaste 1 presupuesto este mes.'
                : `Superaste ${totals.exceededCount} presupuestos este mes.`}
            </Alert>
          )}
          <ErrorAlert error={budgetsState.error} onRetry={budgetsState.reload} />
          {budgetsState.loading && !budgetsState.budgets.length ? (
            <LoadingState />
          ) : budgetsState.budgets.length === 0 ? (
            <EmptyState
              title="Sin presupuestos este mes"
              description="Asigna un límite de gasto a tus categorías para recibir alertas."
              action={
                <Button variant="outlined" onClick={() => setDialog({ kind: 'budget' })}>
                  Crear presupuesto
                </Button>
              }
            />
          ) : (
            <BudgetList
              budgets={budgetsState.budgets}
              currency={currency}
              onEdit={(item) => setDialog({ kind: 'budget', item })}
              onDelete={(item) => setToDelete({ kind: 'budget', item })}
            />
          )}
        </>
      )}

      {dialog?.kind === 'category' && (
        <CategoryFormDialog
          key={dialog.item?.id ?? 'new'}
          open
          category={dialog.item}
          onClose={() => setDialog(null)}
          onSubmit={(values) =>
            dialog.item ? categoriesState.updateCategory(dialog.item.id, values) : categoriesState.createCategory(values)
          }
        />
      )}
      {dialog?.kind === 'budget' && (
        <BudgetFormDialog
          key={dialog.item?.id ?? 'new'}
          open
          budget={dialog.item}
          categories={availableForBudget}
          period={budgetsState.period}
          onClose={() => setDialog(null)}
          onSubmit={(values) =>
            dialog.item ? budgetsState.updateBudget(dialog.item.id, values.amount) : budgetsState.createBudget(values)
          }
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={toDelete?.kind === 'category' ? '¿Eliminar categoría?' : '¿Eliminar presupuesto?'}
        message={
          toDelete?.kind === 'category'
            ? `Se eliminará "${toDelete.item.name}" y sus presupuestos. Si tiene movimientos no se podrá eliminar.`
            : `Se eliminará el límite de "${toDelete?.item.category?.name}" (los movimientos no se borran).`
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => {
          setToDelete(null);
          setDeleteError(null);
        }}
      />
    </>
  );
}
