import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import RelayStatusBadge from './RelayStatusBadge';
import type { RelayBadgeStatus } from '@/type/relay';

type MetricTone =
  | 'cyan'
  | 'green'
  | 'amber'
  | 'red'
  | 'slate';

interface RelayMetricCardProps {
  label: string;
  value: string;
  description?: string;
  icon: LucideIcon;
  tone?: MetricTone;
  status?: RelayBadgeStatus;
}

const toneStyles: Record<
  MetricTone,
  {
    iconContainer: string;
    icon: string;
  }
> = {
  cyan: {
    iconContainer: 'bg-cyan-500/10',
    icon: 'text-cyan-400',
  },
  green: {
    iconContainer: 'bg-emerald-500/10',
    icon: 'text-emerald-400',
  },
  amber: {
    iconContainer: 'bg-amber-500/10',
    icon: 'text-amber-400',
  },
  red: {
    iconContainer: 'bg-red-500/10',
    icon: 'text-red-400',
  },
  slate: {
    iconContainer: 'bg-slate-800',
    icon: 'text-slate-400',
  },
};

export default function RelayMetricCard({
  label,
  value,
  description,
  icon: Icon,
  tone = 'cyan',
  status,
}: RelayMetricCardProps) {
  const styles = toneStyles[tone];

  return (
    <article className="rounded-xl border border-slate-800 bg-[#0d1729] p-5">
      <div className="flex items-start justify-between gap-4">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
            styles.iconContainer
          )}
        >
          <Icon
            className={cn(
              'h-5 w-5',
              styles.icon
            )}
          />
        </div>

        {status && (
          <RelayStatusBadge status={status} />
        )}
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-xl font-semibold text-slate-100">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      )}
    </article>
  );
}