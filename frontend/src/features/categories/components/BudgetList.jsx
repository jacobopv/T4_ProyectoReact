import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  LinearProgress,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CategoryIcon from '../../../shared/components/CategoryIcon.jsx';
import { formatCurrency } from '../../../shared/utils/format.js';
import { BUDGET_STATUS } from '../utils.js';

// Tarjetas de presupuesto con barra de progreso y color según el estado (alerta visual).
export default function BudgetList({ budgets, currency, onEdit, onDelete }) {
  return (
    <Grid container spacing={2}>
      {budgets.map((budget) => {
        const status = BUDGET_STATUS[budget.status];
        return (
          <Grid key={budget.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Card
              variant="outlined"
              sx={{ borderColor: budget.status === 'OK' ? 'divider' : `${status.color}.main`, height: '100%' }}
              data-testid={`budget-${budget.id}`}
            >
              <CardContent>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 2 }}>
                  <CategoryIcon icon={budget.category?.icon} color={budget.category?.color} />
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography noWrap sx={{ fontWeight: 500 }}>
                      {budget.category?.name}
                    </Typography>
                    <Chip size="small" color={status.color} label={status.label} />
                  </Box>
                  <Tooltip title="Editar monto">
                    <IconButton size="small" aria-label={`Editar presupuesto ${budget.category?.name}`} onClick={() => onEdit(budget)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Eliminar">
                    <IconButton size="small" aria-label={`Eliminar presupuesto ${budget.category?.name}`} onClick={() => onDelete(budget)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  color={status.color}
                  value={Math.min(budget.percentage, 100)}
                  sx={{ height: 10, borderRadius: 5 }}
                  aria-label={`${budget.percentage}% usado`}
                />
                <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 1 }}>
                  <Typography variant="body2">
                    {formatCurrency(budget.spent, currency)} de {formatCurrency(budget.amount, currency)}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }} color={`${status.color}.main`}>
                    {budget.percentage}%
                  </Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {budget.remaining >= 0
                    ? `Disponible: ${formatCurrency(budget.remaining, currency)}`
                    : `Excedido por ${formatCurrency(-budget.remaining, currency)}`}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}
