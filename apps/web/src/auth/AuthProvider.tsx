import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiFetch, refreshSession, setAccessToken, setSessionExpiredHandler } from '../api/client';
import type { AuthResponse, User } from '../api/types';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // `undefined` while we are still asking the API whether the cookie is valid.
  const [user, setUser] = useState<User | null | undefined>(undefined);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    // Cached data belongs to the previous user.
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    setSessionExpiredHandler(clearSession);
    refreshSession()
      .then((session) => setUser(session?.user ?? null))
      .catch(() => setUser(null));
  }, [clearSession]);

  const login = useCallback<AuthContextValue['login']>(async (credentials) => {
    const session = await apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setAccessToken(session.accessToken);
    setUser(session.user);
  }, []);

  const register = useCallback<AuthContextValue['register']>(
    async (data) => {
      await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(data) });
      await login({ email: data.email, password: data.password });
    },
    [login],
  );

  const logout = useCallback(async () => {
    await apiFetch('/auth/logout', { method: 'POST' });
    clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: user === undefined ? 'loading' : user ? 'authenticated' : 'anonymous',
      user: user ?? null,
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
