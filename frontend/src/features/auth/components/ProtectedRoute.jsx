import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import LoadingState from '../../../shared/components/LoadingState.jsx';

// Solo deja pasar si hay sesión; si no, manda al login y recuerda a dónde iba.
export default function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'checking') return <LoadingState message="Verificando sesión..." />;
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
