import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../lib/api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, role?: string) => Promise<User>;
  loginWithGoogle: (role?: string) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('inworkers_token') || localStorage.getItem('taskpulse_token') || localStorage.getItem('auth_token')
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const clearStorage = () => {
    localStorage.removeItem('inworkers_user');
    localStorage.removeItem('inworkers_token');
    localStorage.removeItem('taskpulse_user');
    localStorage.removeItem('taskpulse_token');
    localStorage.removeItem('auth_token');
  };

  const setStorage = (u: User, tok: string) => {
    localStorage.setItem('inworkers_user', JSON.stringify(u));
    localStorage.setItem('inworkers_token', tok);
    localStorage.setItem('taskpulse_user', JSON.stringify(u));
    localStorage.setItem('taskpulse_token', tok);
    localStorage.setItem('auth_token', tok);
  };

  const refreshUser = async () => {
    try {
      const u = await api.getMe();
      if (u) {
        setUser(u);
        const activeToken = localStorage.getItem('inworkers_token') || localStorage.getItem('taskpulse_token') || localStorage.getItem('auth_token') || '';
        if (activeToken) setStorage(u, activeToken);
      } else {
        const cached = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
        if (!cached) {
          setUser(null);
          setToken(null);
          clearStorage();
        }
      }
    } catch (e) {
      console.warn('Session refresh error:', e);
      const cached = localStorage.getItem('inworkers_user') || localStorage.getItem('taskpulse_user');
      if (cached) {
        try {
          setUser(JSON.parse(cached));
        } catch {
          setUser(null);
          clearStorage();
        }
      } else {
        setUser(null);
        clearStorage();
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();

    if (isSupabaseConfigured()) {
      const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          await refreshUser();
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setToken(null);
          clearStorage();
        }
      });

      return () => {
        authListener?.subscription?.unsubscribe();
      };
    }
  }, []);

  const login = async (email: string, password: string, role?: string) => {
    setIsLoading(true);
    try {
      const data = await api.login(email, password, role);
      setUser(data.user);
      setToken(data.token);
      setStorage(data.user, data.token);
      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (role: string = 'worker') => {
    setIsLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await cred.user.getIdToken();
      const res = await fetch('/api/auth/firebase-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, role })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Google login failed');
      }
      const data = await res.json();
      setUser(data.user);
      setToken(data.token);
      setStorage(data.user, data.token);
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
      setStorage(data.user, data.token);
      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (e) {
      console.warn('Logout error:', e);
    }
    setUser(null);
    setToken(null);
    clearStorage();
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAuthenticated, login, loginWithGoogle, register, logout, refreshUser }}>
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
