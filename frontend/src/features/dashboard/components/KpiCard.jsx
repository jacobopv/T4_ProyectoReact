import { Avatar, Card, CardContent, Stack, Typography } from '@mui/material';

// Tarjeta de indicador clave (KPI): título, valor grande, ícono y texto de apoyo.
export default function KpiCard({ title, value, caption, icon, color = 'primary' }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography color="text.secondary" variant="body2">
            {title}
          </Typography>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 36, height: 36 }}>{icon}</Avatar>
        </Stack>
        <Typography variant="h5" sx={{ fontWeight: 600, mt: 1, wordBreak: 'break-word' }} color={`${color}.main`}>
          {value}
        </Typography>
        {caption && (
          <Typography variant="caption" color="text.secondary">
            {caption}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}