import { cn } from '@/lib/utils';
import type { RelayBadgeStatus } from '@/type/relay';

interface RelayStatusBadgeProps {
  status: RelayBadgeStatus;
  label?: string;
}

const statusStyles: Record<
  RelayBadgeStatus,
  {
    defaultLabel: string;
    container: string;
    indicator: string;
  }
> = {
  on: {
    defaultLabel: 'ON',
    container:
      'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
    indicator: 'bg-cyan-400',
  },
  off: {
    defaultLabel: 'OFF',
    container:
      'border-slate-600 bg-slate-800/60 text-slate-400',
    indicator: 'bg-slate-500',
  },
  connected: {
    defaultLabel: 'CONNECTED',
    container:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    indicator: 'bg-emerald-400',
  },
  disconnected: {
    defaultLabel: 'DISCONNECTED',
    container:
      'border-red-500/30 bg-red-500/10 text-red-400',
    indicator: 'bg-red-400',
  },
  online: {
    defaultLabel: 'ONLINE',
    container:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    indicator: 'bg-emerald-400',
  },
  offline: {
    defaultLabel: 'OFFLINE',
    container:
      'border-red-500/30 bg-red-500/10 text-red-400',
    indicator: 'bg-red-400',
  },
  armed: {
    defaultLabel: 'ARMED',
    container:
      'border-amber-500/30 bg-amber-500/10 text-amber-400',
    indicator: 'bg-amber-400',
  },
  disarmed: {
    defaultLabel: 'DISARMED',
    container:
      'border-slate-600 bg-slate-800/60 text-slate-400',
    indicator: 'bg-slate-500',
  },
  engaged: {
    defaultLabel: 'ENGAGED',
    container:
      'border-amber-500/30 bg-amber-500/10 text-amber-400',
    indicator: 'bg-amber-400',
  },
  standby: {
    defaultLabel: 'STANDBY',
    container:
      'border-blue-500/30 bg-blue-500/10 text-blue-400',
    indicator: 'bg-blue-400',
  },
};

export default function RelayStatusBadge({
  status,
  label,
}: RelayStatusBadgeProps) {
  const config = statusStyles[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[9px] font-semibold tracking-wide',
        config.container
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          config.indicator
        )}
      />

      {label ?? config.defaultLabel}
    </span>
  );
}