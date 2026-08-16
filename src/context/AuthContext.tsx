import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, role?: string) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('taskpulse_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = async () => {
    try {
      const u = await api.getMe();
      setUser(u);
      if (u) {
        localStorage.setItem('taskpulse_user', JSON.stringify(u));
      } else {
        localStorage.removeItem('taskpulse_user');
        localStorage.removeItem('taskpulse_token');
        setToken(null);
      }
    } catch (e) {
      setUser(null);
      localStorage.removeItem('taskpulse_user');
      localStorage.removeItem('taskpulse_token');
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string, role?: string) => {
    setIsLoading(true);
    try {
      const data = await api.login(email, password, role);
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('taskpulse_user', JSON.stringify(data.user));
      localStorage.setItem('taskpulse_token', data.token);
      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (regData: any) => {
    setIsLoading(true);
    try {
      const data = await api.register(regData);
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('taskpulse_user', JSON.stringify(data.user));
      localStorage.setItem('taskpulse_token', data.token);
      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('taskpulse_user');
    localStorage.removeItem('taskpulse_token');
    localStorage.removeItem('auth_token');
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAuthenticated, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
