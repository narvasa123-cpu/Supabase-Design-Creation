import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, users, customers, cashiers } from '../data/mockData';

interface AuthContextType {
  currentUser: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  getCustomerId: () => number | null;
  getCashierId: () => number | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    // Initialize from sessionStorage if available
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('currentUser');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return null;
        }
      }
    }
    return null;
  });

  const login = (username: string, password: string): boolean => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('currentUser');
    }
  };

  const getCustomerId = (): number | null => {
    if (!currentUser || currentUser.role !== 'customer') return null;
    const customer = customers.find(c => c.user_id === currentUser.user_id);
    return customer?.customer_id ?? null;
  };

  const getCashierId = (): number | null => {
    if (!currentUser || currentUser.role !== 'cashier') return null;
    const cashier = cashiers.find(c => c.user_id === currentUser.user_id);
    return cashier?.cashier_id ?? null;
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, getCustomerId, getCashierId }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}