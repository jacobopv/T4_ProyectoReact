import { Card, CardContent, Typography } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
import EmptyState from '../../../shared/components/EmptyState.jsx';
import { formatCurrency } from '../../../shared/utils/format.js';

// Dona con la distribución de los gastos del mes por categoría.
export default function ExpensesPieChart({ data, currency }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6">Gastos por categoría</Typography>
        {data.length === 0 ? (
          <EmptyState title="Sin gastos este mes" />
        ) : (
          <PieChart
            height={280}
            series={[
              {
                data,
                innerRadius: 60,
                paddingAngle: 2,
                cornerRadius: 4,
                highlightScope: { fade: 'global', highlight: 'item' },
                valueFormatter: (item) => formatCurrency(item.value, currency),
              },
            ]}
          />
        )}
      </CardContent>
    </Card>
  );
}
