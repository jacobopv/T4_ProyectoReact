import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../shared/components/AppLayout.jsx';
import LoadingState from '../shared/components/LoadingState.jsx';
import { LoginPage, RegisterPage, ProfilePage, ProtectedRoute, PublicOnlyRoute } from '../features/auth/index.js';

// Las páginas privadas se cargan bajo demanda (code splitting): el login abre más rápido
// y la librería de gráficos solo se descarga al entrar al dashboard.
const page = (loader, name) => lazy(() => loader().then((module) => ({ default: module[name] })));
const DashboardPage = page(() => import('../features/dashboard/index.js'), 'DashboardPage');
const TransactionsPage = page(() => import('../features/transactions/index.js'), 'TransactionsPage');
const CategoriesPage = page(() => import('../features/categories/index.js'), 'CategoriesPage');

// Rutas de la app. Las privadas pasan por ProtectedRoute; login/registro por PublicOnlyRoute.
export function AppRoutes() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
  