import { Alert } from '@mui/material';
import CloudOffIcon from '@mui/icons-material/CloudOff';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';

// Aviso cuando se pierde la conexión: la app abre (gracias al Service Worker),
// pero los datos vienen de la API y no se pueden cargar ni guardar.
export default function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <Alert severity="warning" icon={<CloudOffIcon />} sx={{ borderRadius: 0 }} role="status">
      Sin conexión a internet. Podrás ver la app, pero los datos se actualizarán cuando vuelva la conexión.
    </Alert>
  );
}
