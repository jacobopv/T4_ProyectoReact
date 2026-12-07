import { createContext } from 'react';

// status: 'checking' (validando el token guardado) | 'authenticated' | 'anonymous'
export const AuthContext = createContext(null);
