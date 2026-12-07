import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.js';

// Custom Hook: { user, currency, isAuthenticated, status, login, register, logout, updateProfile, ... }
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return context;
}
