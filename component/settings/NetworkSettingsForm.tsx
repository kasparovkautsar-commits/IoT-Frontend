'use client';

import {
  Network,
  RadioTower,
  Server,
} from 'lucide-react';

import type { NetworkSettings } from '@/type/settings';

interface NetworkSettingsFormProps {
  value: NetworkSettings;
  onChange: (value: NetworkSettings) => void;
}

export default function NetworkSettingsForm({
  value,
  onChange,
}: NetworkSettingsFormProps) {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0d1729] p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10">
          <Network className="h-5 w-5 text-cyan-400" />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-100">
            Network Configuration
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Configure network addresses used by the system.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <RadioTower className="h-3.5 w-3.5 text-cyan-400" />
            MQTT Broker Host
          </span>

          <input
            type="text"
            value={value.mqttHost}
            onChange={(event) =>
              onChange({
                ...value,
                mqttHost: event.target.value,
              })
            }
            className="h-11 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs font-medium text-slate-400">
            MQTT Broker Port
          </span>

          <input
            type="number"
            min={1}
            max={65535}
            value={value.mqttPort}
            onChange={(event) =>
              onChange({
                ...value,
                mqttPort: Number(event.target.value),
              })
            }
            className="h-11 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Server className="h-3.5 w-3.5 text-cyan-400" />
            Backend Host
          </span>

          <input
            type="text"
            value={value.backendHost}
            onChange={(event) =>
              onChange({
                ...value,
                backendHost: event.target.value,
              })
            }
            className="h-11 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs font-medium text-slate-400">
            Network Mode
          </span>

          <select
            value={value.networkMode}
            onChange={(event) =>
              onChange({
                ...value,
                networkMode:
                  event.target.value === 'static'
                    ? 'static'
                    : 'dhcp',
              })
            }
            className="h-11 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
          >
            <option value="dhcp">
              DHCP
            </option>

            <option value="static">
              Static
            </option>
          </select>
        </label>
      </div>
    </section>
  );
}