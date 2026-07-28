"use client";

import {
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import {
  useAuth,
} from "@/hooks/useAuth";

export default function LoginForm() {
  const router = useRouter();

  const { login } =
    useAuth();

  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const handleLogin =
    async () => {
      const ok =
        await login(
          username,
          password
        );

      if (!ok) {
        setError(
          "Username atau password salah"
        );

        return;
      }

      router.push("/");
    };

  return (
    <div
      style={{
        width: "350px",
        margin: "100px auto",
      }}
    >
      <h1>IoT Dashboard Login</h1>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) =>
          setUsername(
            e.target.value
          )
        }
      />

      <br />
      <br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(
            e.target.value
          )
        }
      />

      <br />
      <br />

      <button
        onClick={handleLogin}
      >
        Login
      </button>

      <br />
      <br />

      <p>{error}</p>
    </div>
  );
}