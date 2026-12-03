import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '../shared/components/AppLayout.jsx';
import { LoginPage } from '../features/auth/index.js';
import { DashboardPage } from '../features/dashboard/index.js';
import { TransactionsPage } from '../features/transactions/index.js';
import { CategoriesPage } from '../features/categories/index.js';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}