import { useState } from 'react';
import { Outlet, Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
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
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  Tooltip,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CategoryIcon from '@mui/icons-material/Category';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import ThemeToggle from './ThemeToggle.jsx';
import { useAuth } from '../../features/auth/index.js';
import { InstallAppButton, OfflineBanner, PwaUpdatePrompt } from '../../features/pwa/index.js';

const privateItems = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
  { label: 'Movimientos', path: '/transactions', icon: <ReceiptLongIcon /> },
  { label: 'Categorías', path: '/categories', icon: <CategoryIcon /> },
  { label: 'Perfil', path: '/profile', icon: <PersonIcon />, mobileOnly: true },
];

const publicItems = [
  { label: 'Ingresar', path: '/login', icon: <LoginIcon /> },
  { label: 'Registrarse', path: '/register', icon: <PersonAddIcon /> },
];

// Layout general: la navegación cambia según haya sesión o no.
export default function AppLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);

  const navItems = isAuthenticated ? privateItems : publicItems;
  const desktopItems = navItems.filter((item) => !item.mobileOnly);
  const current = navItems.find((item) => pathname.startsWith(item.path))?.path ?? false;

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', pb: { xs: 8, md: 0 } }}>
      <AppBar position="sticky">
        <Toolbar>
          <AccountBalanceWalletIcon sx={{ mr: 1 }} />
          <Typography
            variant="h6"
            component={RouterLink}
            to="/"
            sx={{ flexGrow: 1, color: 'inherit', textDecoration: 'none' }}
          >
            Finanzas Personales
          </Typography>

          {/* Menú superior: solo en pantallas medianas o grandes */}
          <Box component="nav" sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, mr: 1 }}>
            {desktopItems.map((item) => (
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

          <InstallAppButton />
          <ThemeToggle />

          {isAuthenticated && (
            <>
              <Tooltip title="Cuenta">
                <IconButton
                  color="inherit"
                  aria-label="Menú de usuario"
                  onClick={(event) => setAnchorEl(event.currentTarget)}
                  sx={{ ml: 1 }}
                >
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                    {user?.name?.charAt(0)?.toUpperCase() ?? '?'}
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                <MenuItem disabled sx={{ opacity: '1 !important' }}>
                  <Box>
                    <Typography variant="subtitle2">{user?.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user?.email}
                    </Typography>
                  </Box>
                </MenuItem>
                <Divider />
                <MenuItem
                  component={RouterLink}
                  to="/profile"
                  onClick={() => setAnchorEl(null)}
                >
                  <ListItemIcon>
                    <PersonIcon fontSize="small" />
                  </ListItemIcon>
                  Mi perfil
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" />
                  </ListItemIcon>
                  Cerrar sesión
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>
      <OfflineBanner />

      <Container component="main" sx={{ py: 3 }}>
        <Outlet />
      </Container>

      {/* PWA: avisos de "lista sin conexión" y de versión nueva */}
      <PwaUpdatePrompt />

      {/* Menú inferior: solo en celulares (Mobile-First) */}
      <Paper
        elevation={3}
        sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 'appBar', display: { xs: 'block', md: 'none' } }}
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
