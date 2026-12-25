import { createContext, useContext } from 'react';
import type { User } from '../api/types';

export interface Credentials {
  email: string;
  password: string;
}

export interface AuthContextValue {
  status: 'loading' | 'authenticated' | 'anonymous';
  user: User | null;
  login: (credentials: Credentials) => Promise<void>;
  register: (data: Credentials & { displayName: string }) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}
