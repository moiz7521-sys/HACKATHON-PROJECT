import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  register: (userData: Partial<User> & { password?: string }) => Promise<boolean>;
  logout: () => void;
  switchPersona: (role: 'user' | 'admin') => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('fitness_auth_token'));
  const [loading, setLoading] = useState<boolean>(true);

  const fetchCurrentUser = async (authToken: string) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        localStorage.removeItem('fitness_auth_token');
        setToken(null);
        setUser(null);
      }
    } catch (err) {
      console.error('Failed to fetch current user:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser(token);
    } else {
      // Auto login default demo user Alex Morgan if first visit
      login('alex@fitness.ai', 'user123');
    }
  }, []);

  const login = async (email: string, password?: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: password || '123456' }),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('fitness_auth_token', data.token);
        setToken(data.token);
        setUser(data.user);
        setLoading(false);
        return true;
      }
    } catch (err) {
      console.error('Login error:', err);
    }
    setLoading(false);
    return false;
  };

  const register = async (userData: Partial<User> & { password?: string }) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('fitness_auth_token', data.token);
        setToken(data.token);
        setUser(data.user);
        setLoading(false);
        return true;
      }
    } catch (err) {
      console.error('Register error:', err);
    }
    setLoading(false);
    return false;
  };

  const logout = () => {
    localStorage.removeItem('fitness_auth_token');
    setToken(null);
    setUser(null);
  };

  const switchPersona = async (role: 'user' | 'admin') => {
    const targetEmail = role === 'admin' ? 'admin@fitness.ai' : 'alex@fitness.ai';
    await login(targetEmail, role === 'admin' ? 'admin123' : 'user123');
  };

  const refreshUser = async () => {
    if (token) {
      await fetchCurrentUser(token);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, switchPersona, refreshUser }}>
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
