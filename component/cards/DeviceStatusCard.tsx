import {
  Cpu,
  Database,
  Network,
  Server,
} from 'lucide-react';

import DeviceMetricRow from '@/component/devices/DeviceMetricRow';
import DeviceStatusBadge from '@/component/devices/DeviceStatusBadge';
import { cn } from '@/lib/utils';
import type {
  DeviceKind,
  DeviceSystem,
} from '@/type/deviceStatus';

interface DeviceStatusCardProps {
  device: DeviceSystem;
}

const iconConfig: Record<
  DeviceKind,
  {
    icon: typeof Cpu;
    container: string;
    iconColor: string;
  }
> = {
  esp32: {
    icon: Cpu,
    container: 'bg-cyan-500/10',
    iconColor: 'text-cyan-400',
  },
  mqtt: {
    icon: Network,
    container: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
  },
  backend: {
    icon: Server,
    container: 'bg-orange-500/10',
    iconColor: 'text-orange-300',
  },
  postgresql: {
    icon: Database,
    container: 'bg-blue-500/10',
    iconColor: 'text-blue-400',
  },
};

export default function DeviceStatusCard({
  device,
}: DeviceStatusCardProps) {
  const config = iconConfig[device.kind];
  const Icon = config.icon;

  const progressPercentage = device.progress
    ? Math.min(
        100,
        Math.max(
          0,
          (device.progress.value /
            device.progress.max) *
            100
        )
      )
    : 0;

  return (
    <article className="flex min-w-0 flex-col rounded-xl border border-slate-800 bg-[#0d1729] p-4">
      <div className="flex items-start justify-between gap-2">
  <div
    className={cn(
      'flex min-w-0 items-center',
      device.kind === 'postgresql'
        ? 'gap-2'
        : 'gap-3'
    )}
  >
    <div
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
        config.container
      )}
    >
      <Icon
        className={cn(
          'h-5 w-5',
          config.iconColor
        )}
      />
    </div>

    <div className="min-w-0">
      <p
        className={cn(
          'font-semibold tracking-wide text-slate-300 whitespace-nowrap',
          device.kind === 'postgresql'
            ? 'text-[10px]'
            : 'text-xs'
        )}
      >
        {device.name}
      </p>

      {device.identifier && (
        <p className="mt-0.5 wrap-anywhere text-xs font-semibold text-slate-500">
          {device.identifier}
        </p>
      )}
    </div>
  </div>

  <DeviceStatusBadge status={device.status} />
</div>

      <div className="mt-6">
        <p className="text-xs text-slate-500">
          {device.primaryLabel}
        </p>

        <p
          className={cn(
            'mt-1 wrap-anywhere font-mono text-xl font-semibold',
            device.status === 'degraded'
              ? 'text-orange-300'
              : 'text-slate-100'
          )}
        >
          {device.primaryValue}
        </p>
      </div>

      {device.progress && (
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all"
              style={{
                width: `${progressPercentage}%`,
              }}
            />
          </div>

          {device.progress.label && (
            <p className="mt-2 text-[11px] text-slate-600">
              {device.progress.label}
            </p>
          )}
        </div>
      )}

      {device.metrics.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-800 pt-4">
          {device.metrics.map((metric) => (
            <DeviceMetricRow
              key={metric.id}
              label={metric.label}
              value={metric.value}
              tone={metric.tone}
            />
          ))}
        </div>
      )}
    </article>
  );
}