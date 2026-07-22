'use client';

import NetworkPreviewPanel from './NetworkPreviewPanel';
import type {
  GeneralSettings,
  NetworkSettings,
} from '@/type/settings';

interface GeneralSettingsFormProps {
  value: GeneralSettings;
  network: NetworkSettings;
  onChange: (value: GeneralSettings) => void;
}

export default function GeneralSettingsForm({
  value,
  network,
  onChange,
}: GeneralSettingsFormProps) {
  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-slate-800 bg-[#0d1729] p-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">
            General Configuration
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Configure site identity and telemetry behavior.
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-medium text-slate-400">
              Site Name
            </span>

            <input
              type="text"
              value={value.siteName}
              onChange={(event) =>
                onChange({
                  ...value,
                  siteName: event.target.value,
                })
              }
              className="h-11 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-500"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-medium text-slate-400">
              Timezone
            </span>

            <select
              value={value.timezone}
              onChange={(event) =>
                onChange({
                  ...value,
                  timezone: event.target.value,
                })
              }
              className="h-11 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
            >
              <option value="Asia/Jakarta">
                WIB (Western Indonesian Time)
              </option>

              <option value="Asia/Makassar">
                WITA (Central Indonesian Time)
              </option>

              <option value="Asia/Jayapura">
                WIT (Eastern Indonesian Time)
              </option>

              <option value="America/New_York">
                EST (Eastern Standard Time)
              </option>

              <option value="UTC">
                UTC
              </option>
            </select>
          </label>

          <label className="flex flex-col gap-2 md:col-span-2">
            <span className="text-xs font-medium text-slate-400">
              Telemetry Sync Interval (ms)
            </span>

            <input
              type="number"
              min={100}
              step={100}
              value={value.telemetrySyncInterval}
              onChange={(event) =>
                onChange({
                  ...value,
                  telemetrySyncInterval:
                    Number(event.target.value),
                })
              }
              className="h-11 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
            />

            <span className="text-[11px] text-slate-600">
              Controls how often the dashboard refreshes
              telemetry data.
            </span>
          </label>
        </div>
      </div>

      <NetworkPreviewPanel network={network} />
    </section>
  );
}