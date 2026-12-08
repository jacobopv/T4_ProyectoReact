import { createTheme } from '@mui/material/styles';
import { esES } from '@mui/material/locale';

// Una sola función crea el tema; solo cambia "mode" entre 'light' y 'dark'.
// esES traduce los textos internos de MUI (botón "Cerrar", paginación...).
export const createAppTheme = (mode) =>
  createTheme(
    {
      palette: {
        mode,
        primary: { main: '#2e7d32' },
        secondary: { main: '#00838f' },
      },
      shape: { borderRadius: 12 },
      typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      },
    },
    esES
  );
