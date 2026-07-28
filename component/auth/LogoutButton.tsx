"use client";

import {
  useRouter,
} from "next/navigation";

import {
  useAuth,
} from "@/hooks/useAuth";

export default function LogoutButton() {
  const router =
    useRouter();

  const { logout } =
    useAuth();

  const handleLogout =
    () => {
      logout();

      router.push(
        "/login"
      );
    };

  return (
    <button
      onClick={
        handleLogout
      }
    >
      Logout
    </button>
  );
}