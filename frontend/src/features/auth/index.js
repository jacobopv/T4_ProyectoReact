// API pública de la feature de autenticación (Integrante 2)
export { default as LoginPage } from './pages/LoginPage.jsx';
export { default as RegisterPage } from './pages/RegisterPage.jsx';
export { default as ProfilePage } from './pages/ProfilePage.jsx';
export { default as ProtectedRoute } from './components/ProtectedRoute.jsx';
export { default as PublicOnlyRoute } from './components/PublicOnlyRoute.jsx';
export { AuthProvider } from './context/AuthProvider.jsx';
export { useAuth } from './hooks/useAuth.js';
