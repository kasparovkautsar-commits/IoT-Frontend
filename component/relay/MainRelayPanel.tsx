import {
  LockKeyhole,
  Power,
  ShieldCheck,
  Zap,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import RelayStatusBadge from './RelayStatusBadge';

interface MainRelayPanelProps {
  isRelayOn: boolean;
  interlockEngaged: boolean;
  onToggle: () => void;
  isPending?: boolean;
}

export default function MainRelayPanel({
  isRelayOn,
  interlockEngaged,
  onToggle,
  isPending = false,
}: MainRelayPanelProps) {
  return (
    <section className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-1',
          isRelayOn
            ? 'bg-cyan-400'
            : 'bg-slate-700'
        )}
      />

      <div className="border-b border-slate-800 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Main Breaker
            </p>

            <h2 className="mt-1 text-lg font-semibold text-slate-100">
              Primary Power Relay
            </h2>
          </div>

          <RelayStatusBadge
            status={isRelayOn ? 'on' : 'off'}
          />
        </div>
      </div>

      <div className="flex flex-col items-center px-5 py-10 text-center">
        <div
          className={cn(
            'flex h-24 w-24 items-center justify-center rounded-full border transition-colors',
            isRelayOn
              ? 'border-cyan-400/40 bg-cyan-500/10 shadow-[0_0_40px_rgba(34,211,238,0.12)]'
              : 'border-slate-700 bg-slate-900/60'
          )}
        >
          <Power
            className={cn(
              'h-10 w-10 transition-colors',
              isRelayOn
                ? 'text-cyan-400'
                : 'text-slate-600'
            )}
          />
        </div>

        <p
          className={cn(
            'mt-5 text-3xl font-bold tracking-wider',
            isRelayOn
              ? 'text-cyan-400'
              : 'text-slate-400'
          )}
        >
          {isPending ? 'PENDING…' : isRelayOn ? 'ON' : 'OFF'}
        </p>

        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          {isRelayOn
            ? 'The relay is supplying power to the connected load.'
            : 'The connected load is currently isolated from the power supply.'}
        </p>

        <button
          type="button"
          role="switch"
          aria-checked={isRelayOn}
          aria-label="Toggle main relay"
          onClick={onToggle}
          disabled={isPending}
          className={cn(
            'relative mt-7 h-10 w-20 rounded-full border p-1 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-60',
            isRelayOn
              ? 'border-cyan-400/50 bg-cyan-500/30'
              : 'border-slate-700 bg-slate-900'
          )}
        >
          <span
            className={cn(
              'block h-8 w-8 rounded-full transition-transform',
              isRelayOn
                ? 'translate-x-10 bg-cyan-400'
                : 'translate-x-0 bg-slate-500'
            )}
          />
        </button>

        <span className="mt-3 text-xs font-medium text-slate-500">
          {isPending
            ? 'Waiting for device confirmation…'
            : `Click to turn the relay ${isRelayOn ? 'off' : 'on'}`}
        </span>
      </div>

      <div className="grid border-t border-slate-800 sm:grid-cols-2">
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4 sm:border-b-0 sm:border-r">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
            <LockKeyhole className="h-4 w-4 text-amber-400" />
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Interlock
            </p>

            <p className="mt-0.5 text-sm font-semibold text-slate-200">
              {interlockEngaged
                ? 'Engaged'
                : 'Released'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10">
            {isRelayOn ? (
              <Zap className="h-4 w-4 text-cyan-400" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
            )}
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Output
            </p>

            <p className="mt-0.5 text-sm font-semibold text-slate-200">
              {isRelayOn
                ? 'Power Enabled'
                : 'Power Isolated'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}