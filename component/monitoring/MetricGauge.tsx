import type { ReactNode } from "react";

interface MetricGaugeProps {
  title: string;
  value: number | null;
  unit: string;
  minimumLabel: number;
  maximumLabel: number;
  percentage: number;
  accentColor: string;
  icon?: ReactNode;
}

export default function MetricGauge({
  title,
  value,
  unit,
  minimumLabel,
  maximumLabel,
  percentage,
  accentColor,
  icon,
}: MetricGaugeProps) {
  const safePercentage = Math.min(Math.max(percentage, 0), 100);
  const gaugeDegree = safePercentage * 3.6;

  return (
    <article className="rounded-xl border border-slate-700/70 bg-[#111a2d] p-4 shadow-lg shadow-black/10">
      <div className="mb-3 flex items-center justify-center gap-2">
        <span className="text-slate-400">{icon}</span>

        <h2 className="text-xs font-semibold tracking-[0.12em] text-slate-300">
          {title.toUpperCase()}
        </h2>
      </div>

      <div className="flex justify-center">
        <div
          className="relative flex h-28 w-28 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(
              ${accentColor} 0deg,
              ${accentColor} ${gaugeDegree}deg,
              #263249 ${gaugeDegree}deg,
              #263249 360deg
            )`,
          }}
        >
          <div className="absolute inset-2.5 rounded-full bg-[#111a2d]" />
          <div className="relative z-10 text-center">
            <p className="font-mono text-xl font-semibold text-slate-100">
              {value ?? '–'}
            </p>

            <p className="mt-0.5 text-xs text-slate-400">{unit}</p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between font-mono text-xs text-slate-500">
        <span>{minimumLabel}</span>
        <span>{maximumLabel}</span>
      </div>
    </article>
  );
}