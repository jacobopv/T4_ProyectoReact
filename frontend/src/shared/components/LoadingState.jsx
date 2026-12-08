import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingState({ message = 'Cargando...' }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 6 }} role="status">
      <CircularProgress />
      <Typography color="text.secondary">{message}</Typography>
    </Box>
  );
}
