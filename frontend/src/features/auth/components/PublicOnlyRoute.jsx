import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import LoadingState from '../../../shared/components/LoadingState.jsx';

// Login y registro: si ya hay sesión, se va a la página que se había pedido (o al dashboard).
export default function PublicOnlyRoute() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'checking') return <LoadingState message="Verificando sesión..." />;
  if (status === 'authenticated') return <Navigate to={location.state?.from || '/dashboard'} replace />;
  return <Outlet />;
}
