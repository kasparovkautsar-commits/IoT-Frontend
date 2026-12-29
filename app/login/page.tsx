'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ApiError } from '@/lib/api/client';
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
      await login(username, password);
      router.push('/');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to connect to the server. Try again!',
      );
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
      <div className="absolute top-0 z-20 flex w-full overflow-hidden border-b border-slate-800/80 bg-[#0a0e17]/80 py-2 backdrop-blur">
        <div className="ticker flex shrink-0 gap-10 whitespace-nowrap font-mono text-[11px] tracking-wider text-cyan-500/70">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-cyan-500/70" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* IOT composition */}
      <div className="relative z-10 flex items-center justify-center gap-1 px-4 sm:gap-2 md:gap-4 lg:gap-6">
  {/* Letter I */}
  <span
    aria-hidden="true"
    className="hidden -translate-x-2 select-none bg-linear-to-b from-cyan-300 via-cyan-400 to-cyan-900/20 bg-clip-text text-[220px] font-black leading-none text-transparent drop-shadow-[0_0_50px_rgba(34,211,238,0.4)] md:-translate-x-6 md:block lg:-translate-x-10 lg:text-[380px]"
  >
    I
  </span>


        {/* Letter O = login circle */}
        <div className="relative h-85 w-85 shrink-0 sm:h-100 sm:w-100 lg:h-125 lg:w-125">
          {/* HUD corner brackets */}
          <span className="absolute -left-2 -top-2 h-6 w-6 border-l-2 border-t-2 border-cyan-500/60" />
          <span className="absolute -right-2 -top-2 h-6 w-6 border-r-2 border-t-2 border-cyan-500/60" />
          <span className="absolute -bottom-2 -left-2 h-6 w-6 border-b-2 border-l-2 border-cyan-500/60" />
          <span className="absolute -bottom-2 -right-2 h-6 w-6 border-b-2 border-r-2 border-cyan-500/60" />

          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-slate-800/80 bg-[#0d1729]/70 shadow-[0_0_60px_-15px_rgba(34,211,238,0.25)] backdrop-blur-xl">
            <div className="no-scrollbar max-h-full w-full max-w-[230px] overflow-y-auto px-2 py-8 sm:max-w-[260px] lg:max-w-[300px]">
              {/* Header */}
              <div className="mb-5 text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5">
                  <ShieldCheck className="h-3 w-3 text-cyan-400" />
                  <span className="font-mono text-[9px] font-semibold tracking-[0.18em] text-cyan-400">
                    SYSTEM ACCESS
                  </span>
                </div>

                <h1 className="bg-linear-to-r from-cyan-300 via-cyan-400 to-teal-400 bg-clip-text text-lg font-bold tracking-tight text-transparent lg:text-xl">
                  Control Access
                </h1>
                <p className="mt-1 text-[11px] text-slate-500">
                  IoT Monitoring &amp; Control
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-medium tracking-wide text-slate-500">
                    USERNAME
                  </span>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Username"
                      autoComplete="username"
                      className="h-9 w-full rounded-lg border border-slate-700/80 bg-[#111a2e] pl-8 pr-2.5 text-xs text-cyan-300 outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-medium tracking-wide text-slate-500">
                    PASSWORD
                  </span>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      autoComplete="current-password"
                      className="h-9 w-full rounded-lg border border-slate-700/80 bg-[#111a2e] pl-8 pr-8 text-xs text-slate-100 outline-none transition-colors placeholder:text-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-600 transition-colors hover:text-slate-300"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </label>

                {error && (
                  <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-[10px] text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 h-9 rounded-lg bg-linear-to-r from-cyan-500 to-teal-500 text-xs font-semibold text-slate-950 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Authenticating...' : 'Login'}
                </button>
              </form>

              {/* Status footer */}
              <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-slate-800/80 pt-3">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                <span className="font-mono text-[9px] tracking-wider text-slate-500">
                  ALL SYSTEMS NOMINAL
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Letter T */}
        <span
    aria-hidden="true"
    className="hidden translate-x-2 select-none bg-linear-to-b from-cyan-300 via-cyan-400 to-cyan-900/20 bg-clip-text text-[220px] font-black leading-none text-transparent drop-shadow-[0_0_50px_rgba(34,211,238,0.4)] md:translate-x-6 md:block lg:translate-x-10 lg:text-[380px]"
  >
    T
  </span>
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

        .no-scrollbar {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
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