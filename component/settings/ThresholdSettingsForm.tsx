'use client';

import {
  Activity,
  Gauge,
  Radio,
  Zap,
} from 'lucide-react';

import type { ThresholdSettings } from '@/type/settings';

interface ThresholdSettingsFormProps {
  value: ThresholdSettings;
  onChange: (value: ThresholdSettings) => void;
}

export default function ThresholdSettingsForm({
  value,
  onChange,
}: ThresholdSettingsFormProps) {
  function updateNumber(
    field: keyof ThresholdSettings,
    rawValue: string
  ) {
    onChange({
      ...value,
      [field]: Number(rawValue),
    });
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0d1729] p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
          <Gauge className="h-5 w-5 text-amber-400" />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-100">
            Electrical Thresholds
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Define safe operating limits for PZEM telemetry.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <ThresholdInput
          label="Minimum Voltage"
          unit="V"
          value={value.minimumVoltage}
          icon={Zap}
          onChange={(raw) =>
            updateNumber('minimumVoltage', raw)
          }
        />

        <ThresholdInput
          label="Maximum Voltage"
          unit="V"
          value={value.maximumVoltage}
          icon={Zap}
          onChange={(raw) =>
            updateNumber('maximumVoltage', raw)
          }
        />

        <ThresholdInput
          label="Maximum Current"
          unit="A"
          value={value.maximumCurrent}
          icon={Activity}
          onChange={(raw) =>
            updateNumber('maximumCurrent', raw)
          }
        />

        <ThresholdInput
          label="Maximum Power"
          unit="W"
          value={value.maximumPower}
          icon={Gauge}
          onChange={(raw) =>
            updateNumber('maximumPower', raw)
          }
        />

        <ThresholdInput
          label="Minimum Frequency"
          unit="Hz"
          value={value.minimumFrequency}
          icon={Radio}
          onChange={(raw) =>
            updateNumber('minimumFrequency', raw)
          }
        />

        <ThresholdInput
          label="Maximum Frequency"
          unit="Hz"
          value={value.maximumFrequency}
          icon={Radio}
          onChange={(raw) =>
            updateNumber('maximumFrequency', raw)
          }
        />
      </div>
    </section>
  );
}

interface ThresholdInputProps {
  label: string;
  unit: string;
  value: number;
  icon: typeof Zap;
  onChange: (value: string) => void;
}

function ThresholdInput({
  label,
  unit,
  value,
  icon: Icon,
  onChange,
}: ThresholdInputProps) {
  return (
    <label className="flex flex-col gap-2">
      <span className="flex items-center gap-2 text-xs font-medium text-slate-400">
        <Icon className="h-3.5 w-3.5 text-amber-400" />
        {label}
      </span>

      <div className="relative">
        <input
          type="number"
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="h-11 w-full rounded-lg border border-slate-700 bg-[#111a2e] px-3 pr-12 text-sm text-slate-200 outline-none focus:border-cyan-500"
        />

        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-600">
          {unit}
        </span>
      </div>
    </label>
  );
}