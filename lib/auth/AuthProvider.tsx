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
  saveToken,
  removeToken,
} from './session';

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

    if (stored) {
      setToken(stored);
    }

    setLoading(false);
  }, []);

  async function login(
    username: string,
    password: string
  ) {
    if (
      username === 'admin' &&
      password === 'admin123'
    ) {
      const fakeToken =
        'iot-demo-token';

      saveToken(fakeToken);

      setToken(fakeToken);

      return true;
    }

    return false;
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