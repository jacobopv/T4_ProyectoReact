import { Outlet, Link as RouterLink, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  Paper,
  BottomNavigation,
  BottomNavigationAction,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CategoryIcon from '@mui/icons-material/Category';
import LoginIcon from '@mui/icons-material/Login';
import ThemeToggle from './ThemeToggle.jsx';

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
  { label: 'Transacciones', path: '/transactions', icon: <ReceiptLongIcon /> },
  { label: 'Categorías', path: '/categories', icon: <CategoryIcon /> },
  { label: 'Ingresar', path: '/login', icon: <LoginIcon /> },
];

export default function AppLayout() {
  const { pathname } = useLocation();
  const current = navItems.find((item) => pathname.startsWith(item.path))?.path ?? false;

  return (
    <Box sx={{ minHeight: '100vh', pb: { xs: 8, md: 0 } }}>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Finanzas Personales
          </Typography>

          {/* Menú superior: solo en pantallas medianas o grandes */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, mr: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                color="inherit"
                component={RouterLink}
                to={item.path}
                startIcon={item.icon}
                sx={{ fontWeight: current === item.path ? 700 : 400 }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          <ThemeToggle />
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 3 }}>
        <Outlet />
      </Container>

      {/* Menú inferior: solo en celulares (Mobile-First) */}
      <Paper
        elevation={3}
        sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, display: { xs: 'block', md: 'none' } }}
      >
        <BottomNavigation value={current} showLabels>
          {navItems.map((item) => (
            <BottomNavigationAction
              key={item.path}
              label={item.label}
              value={item.path}
              icon={item.icon}
              component={RouterLink}
              to={item.path}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}