import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api, errorMessage } from './api';
import type { User } from './types';

interface AuthState {
  user: User | null;
  mode: string;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (input: { fullName: string; email: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState('local');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.get<{ user: User | null; mode: string }>('/auth/me');
      setUser(data.user);
      setMode(data.mode);
    } catch (error) {
      // A failed /me call means the session is gone; keep the UI usable.
      console.warn('[auth]', errorMessage(error));
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api.post<{ user: User; mode: string }>('/auth/login', { email, password });
    setUser(data.user);
    setMode(data.mode);
    return data.user;
  }, []);

  const signup = useCallback(async (input: { fullName: string; email: string; password: string }) => {
    const data = await api.post<{ user: User; mode: string }>('/auth/signup', input);
    setUser(data.user);
    setMode(data.mode);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, mode, loading, login, signup, logout, refresh, setUser }),
    [user, mode, loading, login, signup, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
