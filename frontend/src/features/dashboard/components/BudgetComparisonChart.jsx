import { Card, CardContent, Typography, useTheme } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import EmptyState from '../../../shared/components/EmptyState.jsx';
import { formatCurrency } from '../../../shared/utils/format.js';

// Barras comparativas por categoría: lo gastado frente al presupuesto asignado.
export default function BudgetComparisonChart({ data, currency }) {
  const theme = useTheme();
  const money = (value) => formatCurrency(value, currency);

  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6">Gasto vs. presupuesto</Typography>
        {data.length === 0 ? (
          <EmptyState title="Sin datos para comparar" />
        ) : (
          <BarChart
            height={280}
            dataset={data}
            xAxis={[{ scaleType: 'band', dataKey: 'name', tickLabelStyle: { fontSize: 11 } }]}
            yAxis={[{ valueFormatter: (v) => new Intl.NumberFormat('es-CO', { notation: 'compact' }).format(v), width: 50 }]}
            series={[
              { dataKey: 'spent', label: 'Gastado', color: theme.palette.error.main, valueFormatter: money },
              { dataKey: 'budget', label: 'Presupuesto', color: theme.palette.primary.main, valueFormatter: money },
            ]}
          />
        )}
      </CardContent>
    </Card>
  );
}
