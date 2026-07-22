import { cn } from '@/lib/utils';
import type { MetricTone } from '@/type/deviceStatus';

interface DeviceMetricRowProps {
  label: string;
  value: string;
  tone?: MetricTone;
}

const toneStyles: Record<MetricTone, string> = {
  default: 'text-slate-300',
  cyan: 'text-cyan-400',
  success: 'text-emerald-400',
  warning: 'text-amber-400',
  danger: 'text-red-400',
};

export default function DeviceMetricRow({
  label,
  value,
  tone = 'default',
}: DeviceMetricRowProps) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p
        className={cn(
          'mt-1 wrap-anywhere text-sm font-medium',
          toneStyles[tone]
        )}
      >
        {value}
      </p>
    </div>
  );
}