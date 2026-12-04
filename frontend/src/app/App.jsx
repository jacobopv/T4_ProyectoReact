import { AppBar, Toolbar, Typography, Container, Paper } from '@mui/material';
import ThemeToggle from '../shared/components/ThemeToggle.jsx';

// App temporal: solo demuestra que MUI y el tema claro/oscuro funcionan.
export default function App() {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Finanzas Personales
          </Typography>
          <ThemeToggle />
        </Toolbar>
      </AppBar>
      <Container sx={{ py: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>
            Arquitectura base lista ✅
          </Typography>
          <Typography color="text.secondary">
            Usa el botón de arriba para cambiar entre modo claro y modo oscuro.
          </Typography>
        </Paper>
      </Container>
    </>
  );
}