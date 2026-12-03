import { createTheme } from '@mui/material/styles';

// Una sola función crea el tema; solo cambia "mode" entre 'light' y 'dark'.
export const createAppTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: { main: '#2e7d32' },
      secondary: { main: '#00838f' },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    },
  });