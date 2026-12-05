import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { clearStoredToken, getStoredToken, setStoredToken } from '../services/api';
import type { SystemInfo, User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  systemInfo: SystemInfo | null;
  login: (email: string, password: string) => Promise<void>;
  register: (displayName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);

  const fetchSystemInfo = useCallback(async () => {
    try {
      const res = await api.get<SystemInfo>('/system/info');
      setSystemInfo(res.data);
    } catch {
      // Non-blocking
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get<{ user: User }>('/auth/me');
      setUser(res.data.user);
    } catch {
      clearStoredToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSystemInfo();
    refreshUser();
  }, [fetchSystemInfo, refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ token: string; user: User }>('/auth/login', {
      email,
      password,
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
  };

  const register = async (displayName: string, email: string, password: string) => {
    const res = await api.post<{ token: string; user: User }>('/api/auth/register'.replace('/api', ''), {
      display_name: displayName,
      email,
      password,
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      clearStoredToken();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, systemInfo, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
