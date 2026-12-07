import { Alert, Button } from '@mui/material';

// Muestra el mensaje de un error de la API con un botón opcional para reintentar.
export default function ErrorAlert({ error, onRetry }) {
  if (!error) return null;
  return (
    <Alert
      severity="error"
      sx={{ mb: 2 }}
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            Reintentar
          </Button>
        )
      }
    >
      {error.message || String(error)}
    </Alert>
  );
}