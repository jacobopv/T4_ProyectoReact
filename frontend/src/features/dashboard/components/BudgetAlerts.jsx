import { Alert, AlertTitle, Button, Stack } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { formatCurrency } from '../../../shared/utils/format.js';

// Alertas visuales de presupuestos cerca del límite o superados.
export default function BudgetAlerts({ alerts, currency }) {
  if (!alerts.length) return null;
  return (
    <Stack spacing={1} sx={{ mb: 3 }}>
      {alerts.map((b) => (
        <Alert
          key={b.id}
          severity={b.status === 'EXCEEDED' ? 'error' : 'warning'}
          action={
            <Button color="inherit" size="small" component={RouterLink} to="/categories">
              Ver
            </Button>
          }
        >
          <AlertTitle>
            {b.status === 'EXCEEDED' ? 'Presupuesto superado' : 'Cerca del límite'}: {b.category?.name}
          </AlertTitle>
          Llevas {formatCurrency(b.spent, currency)} de {formatCurrency(b.amount, currency)} ({b.percentage}%).
        </Alert>
      ))}
    </Stack>
  );
}
