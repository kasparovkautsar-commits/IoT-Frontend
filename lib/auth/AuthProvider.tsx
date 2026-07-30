'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';

import {
  getToken,
  getTokenExpiry,
  saveToken,
  removeToken,
} from './session';
import { postLogin } from '@/lib/api/auth';

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;

  login: (
    username: string,
    password: string
  ) => Promise<boolean>;

  logout: () => void;
}

export const AuthContext =
  createContext<AuthContextType | null>(
    null
  );

interface Props {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: Props) {
  const [token, setToken] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const stored = getToken();
    const expiresAt = getTokenExpiry();

    if (
      stored &&
      expiresAt &&
      new Date(expiresAt).getTime() > Date.now()
    ) {
      setToken(stored);
    } else if (stored) {
      removeToken();
    }

    setLoading(false);
  }, []);

  async function login(
    username: string,
    password: string
  ) {
    try {
      const { token: realToken, expiresAt } =
        await postLogin({ username, password });

      saveToken(realToken, expiresAt);
      setToken(realToken);

      return true;
    } catch {
      return false;
    }
  }

  function logout() {
    removeToken();
    setToken(null);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        loading,
        isAuthenticated:
          !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'AuthProvider missing'
    );
  }

  return context;
}