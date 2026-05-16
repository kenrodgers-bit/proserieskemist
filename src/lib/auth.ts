import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from './api';
import type { UserProfile, Role } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    const token = localStorage.getItem('kemist_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.getProfile();
      if (res && res.id) setUser(res as UserProfile);
      else setUser(null);
    } catch (err) {
      setUser(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProfile();
    // no realtime auth listener with custom JWT flow
    return () => {};
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    const res = await api.login(email, password);
    if (res?.token) {
      localStorage.setItem('kemist_token', res.token);
      await fetchProfile();
    } else {
      setLoading(false);
      throw new Error(res?.error || 'Login failed');
    }
  };

  const signOut = async () => {
    setLoading(true);
    localStorage.removeItem('kemist_token');
    setUser(null);
    setLoading(false);
  };

  const refreshUser = async () => {
    await fetchProfile();
  };

  const value = useMemo(
    () => ({ user, loading, signIn, signOut, refreshUser }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
