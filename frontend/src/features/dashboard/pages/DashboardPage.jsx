import { Grid, LinearProgress } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import SavingsIcon from '@mui/icons-material/Savings';
import { useDashboard } from '../hooks/useDashboard.js';
import KpiCard from '../components/KpiCard.jsx';
import ExpensesPieChart from '../components/ExpensesPieChart.jsx';
import BudgetComparisonChart from '../components/BudgetComparisonChart.jsx';
import BudgetAlerts from '../components/BudgetAlerts.jsx';
import RecentTransactions from '../components/RecentTransactions.jsx';
import { useAuth } from '../../auth/index.js';
import PageHeader from '../../../shared/components/PageHeader.jsx';
import MonthSelector from '../../../shared/components/MonthSelector.jsx';
import LoadingState from '../../../shared/components/LoadingState.jsx';
import ErrorAlert from '../../../shared/components/ErrorAlert.jsx';
import { formatCurrency } from '../../../shared/utils/format.js';

// Dashboard analítico (requisito 2): balance del mes, KPIs, gráficos y alertas de presupuesto.
export default function DashboardPage() {
  const { user } = useAuth();
  const { period, setPeriod, summary, recent, derived, loading, error, reload } = useDashboard();
  const currency = summary?.currency || user?.currency || 'COP';
  const money = (value) => formatCurrency(value, currency);

  return (
    <>
      <PageHeader
        title={`Hola${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`}
        subtitle="Resumen de tus finanzas del mes"
        actions={<MonthSelector value={period} onChange={setPeriod} />}
      />
      <ErrorAlert error={error} onRetry={reload} />

      {!summary ? (
        !error && <LoadingState />
      ) : (
        <>
          {loading && <LinearProgress sx={{ mb: 2 }} />}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <KpiCard title="Ingresos" value={money(summary.income)} icon={<TrendingUpIcon />} color="success" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <KpiCard title="Gastos" value={money(summary.expense)} icon={<TrendingDownIcon />} color="error" caption={`${summary.transactionCount} movimiento(s) en el mes`} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <KpiCard
                title="Balance"
                value={money(summary.balance)}
                icon={<AccountBalanceIcon />}
                color={summary.balance >= 0 ? 'primary' : 'error'}
                caption={derived?.savingsRate !== null ? `Ahorro: ${derived.savingsRate}% de los ingresos` : 'Sin ingresos este mes'}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <KpiCard
                title="Presupuesto base usado"
                value={summary.budgetUsedPercentage !== null ? `${summary.budgetUsedPercentage}%` : '—'}
                icon={<SavingsIcon />}
                color={summary.budgetUsedPercentage > 100 ? 'error' : summary.budgetUsedPercentage >= 80 ? 'warning' : 'secondary'}
                caption={summary.monthlyBudget > 0 ? `de ${money(summary.monthlyBudget)}` : 'Defínelo en tu perfil'}
              />
            </Grid>
          </Grid>

          <BudgetAlerts alerts={derived.alerts} currency={currency} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 5 }}>
              <ExpensesPieChart data={derived.pieData} currency={currency} />
            </Grid>
            <Grid size={{ xs: 12, md: 7 }}>
              <BudgetComparisonChart data={derived.barData} currency={currency} />
            </Grid>
            <Grid size={12}>
              <RecentTransactions transactions={recent} currency={currency} />
            </Grid>
          </Grid>
        </>
      )}
    </>
  );
}
