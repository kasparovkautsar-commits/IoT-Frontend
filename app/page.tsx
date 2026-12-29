'use client';


import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  BatteryCharging,
  Calculator,
  Coins,
  CreditCard,
  Gauge,
  Power,
  Waves,
  Zap,
} from 'lucide-react';

import DashboardLayout from '@/component/layout/DashboardLayout';
import { useDeviceContext } from '@/lib/deviceContext';
import { useDeviceState } from '@/hooks/useDeviceState';
import { useHealth } from '@/hooks/useHealth';
import { useRelayControl } from '@/hooks/useRelayControl';
import { useTodayScanCount } from '@/hooks/useTodayScanCount';

function formatMetric(value: number | null, digits = 1) {
  return value == null ? '–' : value.toFixed(digits);
}

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  icon: LucideIcon;
  iconClassName: string;
  indicatorClassName: string;
}

interface EnergyCostConverterProps {
  energyWh: number;
  onEnergyWhChange: (value: number) => void;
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
    <article className="min-w-0 rounded-xl border border-slate-700 bg-[#111a2e] p-4 2xl:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold tracking-wider text-slate-400">
          {label}
        </p>

        <Icon className={`h-5 w-5 shrink-0 ${iconClassName}`} />
      </div>

      <div className="mt-5 flex min-w-0 items-end gap-1">
        <span className="min-w-0 truncate font-mono text-3xl font-semibold text-slate-100 2xl:text-4xl">
          {value}
        </span>

        <span className="mb-1 shrink-0 text-sm text-slate-400">
          {unit}
        </span>
      </div>

      <div className="mt-6 border-t border-slate-700 pt-3">
        <div
          className={`h-8 w-full rounded-sm border-t 2xl:h-9 ${indicatorClassName}`}
        />
      </div>
    </article>
  );
}

function EnergyCostConverter({
  energyWh,
  onEnergyWhChange,
}: EnergyCostConverterProps) {
  const [tariffPerKwh, setTariffPerKwh] = useState(1444.7);

  const energyKwh = energyWh / 1000;
  const estimatedCost = energyKwh * tariffPerKwh;

  const numberFormatter = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const currencyFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  function handleEnergyChange(value: string) {
    const parsedValue = Number(value);

    onEnergyWhChange(
      Number.isFinite(parsedValue) && parsedValue >= 0
        ? parsedValue
        : 0,
    );
  }

  function handleTariffChange(value: string) {
    const parsedValue = Number(value);

    setTariffPerKwh(
      Number.isFinite(parsedValue) && parsedValue >= 0
        ? parsedValue
        : 0,
    );
  }

  return (
    <section className="mt-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10">
          <Calculator className="h-5 w-5 text-cyan-400" />
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-slate-200">
            Energy Cost Conversion
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Convert electrical energy usage from Wh into estimated
            electricity cost.
          </p>
        </div>
      </div>

      <div className="mt-4 h-px w-full bg-slate-700" />

      <article className="mt-4 rounded-xl border border-slate-700 bg-[#111a2e] p-5 md:p-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold tracking-wider text-slate-400">
                  ENERGY USAGE
                </span>

                <div className="mt-2 flex items-center overflow-hidden rounded-lg border border-slate-600 bg-[#091225] transition-colors focus-within:border-cyan-400">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={energyWh}
                    onChange={(event) =>
                      handleEnergyChange(event.target.value)
                    }
                    className="min-w-0 flex-1 bg-transparent px-4 py-3 font-mono text-slate-100 outline-none"
                    aria-label="Energy usage in watt-hours"
                  />

                  <span className="border-l border-slate-600 px-4 py-3 text-sm text-slate-400">
                    Wh
                  </span>
                </div>
              </label>

              <label className="block">
                <span className="text-xs font-semibold tracking-wider text-slate-400">
                  ELECTRICITY TARIFF
                </span>

                <div className="mt-2 flex items-center overflow-hidden rounded-lg border border-slate-600 bg-[#091225] transition-colors focus-within:border-cyan-400">
                  <span className="border-r border-slate-600 px-4 py-3 text-sm text-slate-400">
                    Rp
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={tariffPerKwh}
                    onChange={(event) =>
                      handleTariffChange(event.target.value)
                    }
                    className="min-w-0 flex-1 bg-transparent px-4 py-3 font-mono text-slate-100 outline-none"
                    aria-label="Electricity tariff per kilowatt-hour"
                  />

                  <span className="border-l border-slate-600 px-4 py-3 text-sm text-slate-400">
                    /kWh
                  </span>
                </div>
              </label>
            </div>

            <div className="mt-5 rounded-lg border border-slate-700 bg-[#091225] p-4">
              <p className="text-xs font-semibold tracking-wider text-slate-400">
                CALCULATION
              </p>

              <p className="mt-2 font-mono text-sm text-slate-300">
                ({numberFormatter.format(energyWh)} Wh ÷ 1.000) ×{' '}
                {currencyFormatter.format(tariffPerKwh)}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Cost = energy in kWh × electricity tariff per kWh
              </p>
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5 md:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-slate-400">
                  ESTIMATED COST
                </p>

                <p className="mt-3 font-mono text-2xl font-semibold text-emerald-400 sm:text-3xl">
                  {currencyFormatter.format(estimatedCost)}
                </p>
              </div>

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10">
                <Coins className="h-6 w-6 text-emerald-400" />
              </div>
            </div>

            <div className="mt-6 border-t border-slate-700 pt-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-slate-400">
                  Energy equivalent
                </span>

                <span className="font-mono font-semibold text-slate-100">
                  {numberFormatter.format(energyKwh)} kWh
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-4">
                <span className="text-sm text-slate-400">
                  Applied tariff
                </span>

                <span className="text-right font-mono text-sm text-slate-300">
                  {currencyFormatter.format(tariffPerKwh)}/kWh
                </span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}

export default function HomePage() {
  

  const { selectedDeviceId } = useDeviceContext();

  const { state, mutate: mutateState } = useDeviceState(
    selectedDeviceId,
  );

  const { health } = useHealth();
  const scansToday = useTodayScanCount();

  const [energyWh, setEnergyWh] = useState(0);
  const [hasSeededEnergy, setHasSeededEnergy] = useState(false);

  // Seed the calculator with the device's live energy reading once, the first time it becomes
  // available — after that the user is free to type their own "what if" value without it being
  // clobbered by polling. Setting state during render (guarded) instead of in an effect, per
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  if (!hasSeededEnergy && state?.energyB != null) {
    setHasSeededEnergy(true);
    setEnergyWh(state.energyB * 1000);
  }

  const relayActive = state?.relayState ?? false;

  const {
    isPending: isRelayPending,
    error: relayError,
    setRelay,
  } = useRelayControl(selectedDeviceId, mutateState);

  function handleRelayToggle() {
    setRelay(!relayActive);
  }

  return (
    <DashboardLayout title="IoT Monitoring and Control System">
      <section className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6s">
        <h1 className="text-3xl font-bold tracking-tight text-slate-100">
          System Overview
        </h1>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <MetricCard
            label="VOLTAGE"
            value={formatMetric(state?.voltageB ?? null)}
            unit="V"
            icon={Zap}
            iconClassName="text-cyan-400"
            indicatorClassName="border-cyan-400 bg-cyan-400/15"
          />

          <MetricCard
            label="CURRENT"
            value={formatMetric(state?.currentB ?? null, 2)}
            unit="A"
            icon={Gauge}
            iconClassName="text-indigo-300"
            indicatorClassName="border-indigo-300 bg-indigo-300/15"
          />

          <MetricCard
            label="POWER"
            value={formatMetric(
              state?.powerB != null ? state.powerB / 1000 : null,
              2,
            )}
            unit="kW"
            icon={Power}
            iconClassName="text-emerald-400"
            indicatorClassName="border-emerald-400 bg-emerald-400/15"
          />

          <MetricCard
            label="ENERGY"
            value={formatMetric(state?.energyB ?? null, 2)}
            unit="kWh"
            icon={BatteryCharging}
            iconClassName="text-amber-300"
            indicatorClassName="border-amber-300 bg-amber-300/15"
          />

          <MetricCard
            label="FREQUENCY"
            value={formatMetric(state?.frequencyB ?? null, 2)}
            unit="Hz"
            icon={Waves}
            iconClassName="text-cyan-400"
            indicatorClassName="border-cyan-400 bg-cyan-400/10"
          />
        </div>

        <EnergyCostConverter
          energyWh={energyWh}
          onEnergyWhChange={setEnergyWh}
        />

        <div className="mt-8">
          <h2 className="text-2xl font-semibold text-slate-200">
            Quick Status
          </h2>

          <div className="mt-3 h-px w-full bg-slate-700" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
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
                {isRelayPending
                  ? 'PENDING…'
                  : relayActive
                    ? 'ON'
                    : 'OFF'}
              </p>

              {relayError && (
                <p className="mt-1 text-xs font-medium text-red-400">
                  {relayError}
                </p>
              )}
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
              disabled={isRelayPending || !selectedDeviceId}
              className={`relative h-8 w-16 rounded-full border p-1 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-[#111a2e] disabled:cursor-not-allowed disabled:opacity-60 ${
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

          <article className="min-h-28 rounded-xl border border-slate-700 bg-[#111a2e] p-6">
            <p className="text-xs font-semibold tracking-wider text-slate-400">
              TODAY&apos;S SCANS
            </p>

            <div className="mt-3 flex items-center gap-3">
              <CreditCard className="h-6 w-6 text-indigo-300" />

              <span className="font-mono text-3xl text-slate-100">
                {scansToday ?? '–'}
              </span>
            </div>
          </article>

          <article className="flex min-h-28 items-center justify-between rounded-xl border border-slate-700 bg-[#111a2e] p-6">
            <div>
              <p className="text-xs font-semibold tracking-wider text-slate-400">
                SYSTEM HEALTH
              </p>

              <p
                className={`mt-3 font-mono ${
                  health?.status === 'ok'
                    ? 'text-emerald-400'
                    : health?.status === 'degraded'
                      ? 'text-amber-400'
                      : 'text-slate-500'
                }`}
              >
                {health?.status === 'ok'
                  ? 'Online & Nominal'
                  : health?.status === 'degraded'
                    ? 'Degraded'
                    : 'Checking…'}
              </p>
            </div>

            <div
              className={`h-3 w-3 rounded-full ${
                health?.status === 'ok'
                  ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]'
                  : health?.status === 'degraded'
                    ? 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)]'
                    : 'bg-slate-600'
              }`}
            />
          </article>
        </div>
      </section>
    </DashboardLayout>
  );
}