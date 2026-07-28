'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/lib/auth/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleLogin(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const ok = await login(
      username,
      password
    );

    if (!ok) {
      setError(
        'Username atau password salah'
      );
      return;
    }

    router.push('/');
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#020617]">
      {/* Glow atas */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#0891b233,transparent_40%)]" />

      {/* Glow kiri */}
      <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

      {/* Glow kanan */}
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

      {/* Grid background */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      <form
        onSubmit={handleLogin}
        className="relative z-10 w-full max-w-md rounded-2xl border border-cyan-500/20 bg-slate-900/80 p-8 backdrop-blur-xl shadow-[0_0_40px_rgba(6,182,212,0.2)]"
      >
        <h1 className="mb-2 text-center text-3xl font-bold text-cyan-400">
          LOGIN
        </h1>

        <p className="mb-6 text-center text-sm text-slate-400">
          IoT Monitoring & Control System
        </p>

        <input
          className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-800/80 p-3 text-white outline-none focus:border-cyan-400"
          placeholder="Username"
          value={username}
          onChange={(e) =>
            setUsername(e.target.value)
          }
        />

        <input
          type="password"
          className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-800/80 p-3 text-white outline-none focus:border-cyan-400"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        {error && (
          <p className="mb-3 text-sm text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-cyan-600 p-3 font-medium text-white transition hover:bg-cyan-500"
        >
          Login
        </button>
      </form>
    </div>
  );
}