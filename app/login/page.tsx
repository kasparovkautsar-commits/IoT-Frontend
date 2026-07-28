'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Lock, User, Eye, EyeOff, ShieldCheck } from 'lucide-react';

const TICKER_ITEMS = [
  'VOLTAGE 230.4V',
  'FREQUENCY 50.02Hz',
  'GRID STATUS NOMINAL',
  'UPTIME 42d 11h',
  'ACTIVE NODES 18/18',
  'LATENCY 12ms',
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const ok = await login(username, password);

      if (!ok) {
        setError('Username atau password salah');
        return;
      }

      router.push('/');
    } catch {
      setError('Tidak dapat terhubung ke server. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060a14] text-slate-100">
      {/* Grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            'linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Radial glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-150 w-150 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />

      {/* Scanline sweep */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="scanline absolute left-0 h-px w-full bg-linear-to-r from-transparent via-cyan-400/40 to-transparent" />
      </div>

      {/* Telemetry ticker */}
      <div className="absolute top-0 flex w-full overflow-hidden border-b border-slate-800/80 bg-[#0a0e17]/80 py-2 backdrop-blur">
        <div className="ticker flex shrink-0 gap-10 whitespace-nowrap font-mono text-[11px] tracking-wider text-cyan-500/70">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-cyan-500/70" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md px-4">
        <span className="absolute -left-2 -top-2 h-6 w-6 border-l-2 border-t-2 border-cyan-500/60" />
        <span className="absolute -right-2 -top-2 h-6 w-6 border-r-2 border-t-2 border-cyan-500/60" />
        <span className="absolute -bottom-2 -left-2 h-6 w-6 border-b-2 border-l-2 border-cyan-500/60" />
        <span className="absolute -bottom-2 -right-2 h-6 w-6 border-b-2 border-r-2 border-cyan-500/60" />

        <div className="rounded-2xl border border-slate-800/80 bg-[#0d1729]/70 p-8 shadow-[0_0_60px_-15px_rgba(34,211,238,0.25)] backdrop-blur-xl">
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1">
              <ShieldCheck className="h-3 w-3 text-cyan-400" />
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-cyan-400">
                SYSTEM ACCESS
              </span>
            </div>

            <h1 className="bg-linear-to-r from-cyan-300 via-cyan-400 to-teal-400 bg-clip-text text-2xl font-bold tracking-tight text-transparent">
              Control Access
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              IoT Monitoring &amp; Control System
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium tracking-wide text-slate-500">
                USERNAME
              </span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                  className="h-11 w-full rounded-lg border border-slate-700/80 bg-[#111a2e] pl-10 pr-3 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium tracking-wide text-slate-500">
                PASSWORD
              </span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="h-11 w-full rounded-lg border border-slate-700/80 bg-[#111a2e] pl-10 pr-10 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 transition-colors hover:text-slate-300"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </label>

            {error && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 h-11 rounded-lg bg-linear-to-r from-cyan-500 to-teal-500 text-sm font-semibold text-slate-950 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Authenticating...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-800/80 pt-4">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-mono text-[11px] tracking-wider text-slate-500">
              ALL SYSTEMS NOMINAL
            </span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ticker-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .ticker {
          animation: ticker-scroll 30s linear infinite;
        }

        @keyframes scanline-sweep {
          0% { top: -10%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 110%; opacity: 0; }
        }
        .scanline {
          animation: scanline-sweep 6s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .ticker, .scanline {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}