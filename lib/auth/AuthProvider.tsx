'use client';

import { createContext, useContext, type ReactNode } from 'react';
import useSWR from 'swr';

import { getSession, postLogin, postLogout } from '@/lib/api/auth';

interface AuthContextType {
  isAuthenticated: boolean;
  /** True until the server has answered, so "not known yet" is never treated as signed out. */
  loading: boolean;
  /** Rejects with a message that can be shown to the user. */
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, mutate } = useSWR('session', getSession, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });

  async function login(username: string, password: string) {
    await mutate(await postLogin({ username, password }), {
      revalidate: false,
    });
  }

  async function logout() {
    await postLogout();
    // Full page load: drops every cached response along with the session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/login');
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: session != null,
        loading: session === undefined,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('AuthProvider missing');
  }

  return context;
}
