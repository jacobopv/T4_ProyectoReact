import { Alert, Button, Snackbar } from '@mui/material';
import { useRegisterSW } from 'virtual:pwa-register/react';

const ONE_HOUR = 60 * 60 * 1000;

// Registra el Service Worker y avisa:
//  - la primera vez: "la app ya funciona sin conexión" (los archivos quedaron en caché)
//  - cuando se publica una versión nueva en Vercel: botón "Actualizar"
export default function PwaUpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Revisa cada hora si hay una versión nueva desplegada
      if (registration) setInterval(() => registration.update(), ONE_HOUR);
    },
  });

  const close = () => {
    setNeedRefresh(false);
    setOfflineReady(false);
  };

  return (
    <Snackbar
      open={needRefresh || offlineReady}
      onClose={(_, reason) => {
        if (reason !== 'clickaway' && !needRefresh) close();
      }}
      autoHideDuration={needRefresh ? null : 5000}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={{ bottom: { xs: 72, md: 24 } }}
    >
      <Alert
        severity={needRefresh ? 'info' : 'success'}
        variant="filled"
        onClose={close}
        action={
          needRefresh ? (
            <Button color="inherit" size="small" onClick={() => updateServiceWorker(true)}>
              Actualizar
            </Button>
          ) : undefined
        }
      >
        {needRefresh ? 'Hay una versión nueva de la app.' : 'La app ya está lista para usarse sin conexión.'}
      </Alert>
    </Snackbar>
  );
}
