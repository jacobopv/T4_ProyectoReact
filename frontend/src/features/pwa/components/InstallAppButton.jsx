import { IconButton, Tooltip } from '@mui/material';
import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import { useInstallPrompt } from '../hooks/useInstallPrompt.js';

// Botón "Instalar app": solo aparece cuando el navegador permite instalarla
// (Chrome, Edge y Android). En iPhone se instala desde Compartir → "Agregar a inicio".
export default function InstallAppButton() {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;
  return (
    <Tooltip title="Instalar app">
      <IconButton color="inherit" aria-label="Instalar app" onClick={install}>
        <InstallMobileIcon />
      </IconButton>
    </Tooltip>
  );
}
