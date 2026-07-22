'use client';

import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  CreditCard,
  Gauge,
  Power,
  Waves,
  Zap,
} from 'lucide-react';

import DashboardLayout from '@/component/layout/DashboardLayout';

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  icon: LucideIcon;
  iconClassName: string;
  indicatorClassName: string;
}

function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  iconClassName,
  indicatorClassName,
}: MetricCardProps) {
  return (
    <article className="rounded-xl border border-slate-700 bg-[#111a2e] p-5">
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold tracking-wider text-slate-400">
          {label}
        </p>

        <Icon className={`h-5 w-5 ${iconClassName}`} />
      </div>

      <div className="mt-5 flex items-end gap-1">
        <span className="font-mono text-4xl font-semibold text-slate-100">
          {value}
        </span>

        <span className="mb-1 text-sm text-slate-400">
          {unit}
        </span>
      </div>

      <div className="mt-6 border-t border-slate-700 pt-3">
        <div
          className={`h-9 w-full rounded-sm border-t ${indicatorClassName}`}
        />
      </div>
    </article>
  );
}

export default function HomePage() {
  const [relayActive, setRelayActive] = useState(true);

  function handleRelayToggle() {
    setRelayActive((currentState) => !currentState);
  }

  return (
    <DashboardLayout title="IoT Monitoring and Control System">
      <section className="mx-auto w-full max-w-7xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-100">
          System Overview
        </h1>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="VOLTAGE"
            value="230.4"
            unit="V"
            icon={Zap}
            iconClassName="text-cyan-400"
            indicatorClassName="border-cyan-400 bg-cyan-400/15"
          />

          <MetricCard
            label="CURRENT"
            value="15.2"
            unit="A"
            icon={Gauge}
            iconClassName="text-indigo-300"
            indicatorClassName="border-indigo-300 bg-indigo-300/15"
          />

          <MetricCard
            label="POWER"
            value="3.45"
            unit="kW"
            icon={Power}
            iconClassName="text-emerald-400"
            indicatorClassName="border-emerald-400 bg-emerald-400/15"
          />

          <MetricCard
            label="FREQUENCY"
            value="50.02"
            unit="Hz"
            icon={Waves}
            iconClassName="text-cyan-400"
            indicatorClassName="border-cyan-400 bg-cyan-400/10"
          />
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-semibold text-slate-200">
            Quick Status
          </h2>

          <div className="mt-3 h-px w-full bg-slate-700" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Main Relay */}
          <article className="flex min-h-28 items-center justify-between rounded-xl border border-slate-700 bg-[#111a2e] p-6">
            <div>
              <p className="text-xs font-semibold tracking-wider text-slate-400">
                MAIN RELAY
              </p>

              <p
                className={`mt-2 text-lg font-semibold ${
                  relayActive
                    ? 'text-slate-100'
                    : 'text-slate-400'
                }`}
              >
                {relayActive ? 'Active' : 'Inactive'}
              </p>

              <p
                className={`mt-1 text-xs font-semibold ${
                  relayActive
                    ? 'text-emerald-400'
                    : 'text-red-400'
                }`}
              >
                {relayActive ? 'ON' : 'OFF'}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={relayActive}
              aria-label={
                relayActive
                  ? 'Turn main relay off'
                  : 'Turn main relay on'
              }
              onClick={handleRelayToggle}
              className={`relative h-8 w-16 rounded-full border p-1 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-[#111a2e] ${
                relayActive
                  ? 'border-cyan-400 bg-cyan-400/25'
                  : 'border-slate-600 bg-slate-800'
              }`}
            >
              <span
                className={`block h-6 w-6 rounded-full transition-all duration-300 ${
                  relayActive
                    ? 'translate-x-8 bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]'
                    : 'translate-x-0 bg-slate-500'
                }`}
              />
            </button>
          </article>

          {/* RFID Scans */}
          <article className="min-h-28 rounded-xl border border-slate-700 bg-[#111a2e] p-6">
            <p className="text-xs font-semibold tracking-wider text-slate-400">
              TODAY&apos;S SCANS
            </p>

            <div className="mt-3 flex items-center gap-3">
              <CreditCard className="h-6 w-6 text-indigo-300" />

              <span className="font-mono text-3xl text-slate-100">
                142
              </span>
            </div>
          </article>

          {/* System Health */}
          <article className="flex min-h-28 items-center justify-between rounded-xl border border-slate-700 bg-[#111a2e] p-6">
            <div>
              <p className="text-xs font-semibold tracking-wider text-slate-400">
                SYSTEM HEALTH
              </p>

              <p className="mt-3 font-mono text-emerald-400">
                Online &amp; Nominal
              </p>
            </div>

            <div className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
          </article>
        </div>
      </section>
    </DashboardLayout>
  );
}