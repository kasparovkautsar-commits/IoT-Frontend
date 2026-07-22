import { cn } from '@/lib/utils';
import type { DeviceStatus } from '@/type/deviceStatus';

interface DeviceStatusBadgeProps {
  status: DeviceStatus;
  compact?: boolean;
}

const statusConfig: Record<
  DeviceStatus,
  {
    label: string;
    container: string;
    indicator: string;
  }
> = {
  online: {
    label: 'ONLINE',
    container:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    indicator: 'bg-emerald-400',
  },
  connected: {
    label: 'CONNECTED',
    container:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    indicator: 'bg-emerald-400',
  },
  healthy: {
    label: 'HEALTHY',
    container:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    indicator: 'bg-emerald-400',
  },
  degraded: {
    label: 'DEGRADED',
    container:
      'border-orange-400/40 bg-orange-500/10 text-orange-300',
    indicator: 'bg-orange-300',
  },
  offline: {
    label: 'OFFLINE',
    container:
      'border-slate-600 bg-slate-800/60 text-slate-400',
    indicator: 'bg-slate-500',
  },
  error: {
    label: 'ERROR',
    container:
      'border-red-500/30 bg-red-500/10 text-red-400',
    indicator: 'bg-red-400',
  },
};

export default function DeviceStatusBadge({
  status,
  compact = false,
}: DeviceStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex max-w-full shrink-0 items-center rounded-full border font-semibold whitespace-nowrap',
        compact
          ? 'gap-1 px-1.5 py-0.5 text-[8px] tracking-normal'
          : 'gap-1.5 px-2 py-1 text-[9px] tracking-wide',
        config.container
      )}
    >
      <span
        className={cn(
          'shrink-0 rounded-full',
          compact
            ? 'h-1 w-1'
            : 'h-1.5 w-1.5',
          config.indicator
        )}
      />

      {config.label}
    </span>
  );
}