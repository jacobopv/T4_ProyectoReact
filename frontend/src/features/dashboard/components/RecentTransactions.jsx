import { Button, Card, CardContent, List, ListItem, ListItemAvatar, ListItemText, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import CategoryIcon from '../../../shared/components/CategoryIcon.jsx';
import { formatCurrency, formatDate } from '../../../shared/utils/format.js';

export default function RecentTransactions({ transactions, currency }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Últimos movimientos</Typography>
          <Button size="small" component={RouterLink} to="/transactions">
            Ver todos
          </Button>
        </Stack>
        {transactions.length === 0 ? (
          <Typography color="text.secondary" sx={{ py: 2 }}>
            No hay movimientos en este mes.
          </Typography>
        ) : (
          <List dense>
            {transactions.map((t) => (
              <ListItem
                key={t.id}
                disableGutters
                secondaryAction={
                  <Typography sx={{ fontWeight: 600 }} color={t.type === 'INCOME' ? 'success.main' : 'error.main'}>
                    {t.type === 'INCOME' ? '+' : '−'}
                    {formatCurrency(t.amount, currency)}
                  </Typography>
                }
              >
                <ListItemAvatar>
                  <CategoryIcon icon={t.category?.icon} color={t.category?.color} size={32} />
                </ListItemAvatar>
                <ListItemText primary={t.description || t.category?.name} secondary={formatDate(t.date)} />
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
}
