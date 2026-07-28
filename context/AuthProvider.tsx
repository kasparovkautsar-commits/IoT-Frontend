"use client";

import {
  createContext,
  useEffect,
  useState,
} from "react";

import { AuthContextType } from "@/type/auth";

export const AuthContext =
  createContext<AuthContextType | null>(null);

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [token, setToken] =
    useState<string | null>(null);

  useEffect(() => {
    const saved =
      localStorage.getItem("token");

    if (saved) {
      setToken(saved);
    }
  }, []);

  const login = async (
    username: string,
    password: string
  ) => {
    if (
      username === "admin" &&
      password === "admin123"
    ) {
      const fakeToken =
        "iot-demo-token";

      localStorage.setItem(
        "token",
        fakeToken
      );

      setToken(fakeToken);

      return true;
    }

    return false;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated:
          token !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}