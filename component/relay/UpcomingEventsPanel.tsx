import type { LucideIcon } from 'lucide-react';
import {
  CalendarClock,
  Pencil,
  RefreshCcw,
  Timer,
  Wrench,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import type {
  RelayEvent,
  RelayEventKind,
} from '@/type/relay';

interface UpcomingEventsPanelProps {
  events: RelayEvent[];
  onEdit: () => void;
}

const eventConfig: Record<
  RelayEventKind,
  {
    icon: LucideIcon;
    iconContainer: string;
    iconColor: string;
  }
> = {
  automation: {
    icon: Timer,
    iconContainer: 'bg-cyan-500/10',
    iconColor: 'text-cyan-400',
  },
  maintenance: {
    icon: Wrench,
    iconContainer: 'bg-amber-500/10',
    iconColor: 'text-amber-400',
  },
  restore: {
    icon: RefreshCcw,
    iconContainer: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
  },
};

export default function UpcomingEventsPanel({
  events,
  onEdit,
}: UpcomingEventsPanelProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
      <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-4">
        <div className="flex items-center gap-3">
          <CalendarClock className="h-5 w-5 text-cyan-400" />

          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Upcoming Events
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Scheduled relay operations
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-400 transition-colors hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-400"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
      </div>

      <div className="divide-y divide-slate-800">
        {events.map((event) => {
          const config = eventConfig[event.kind];
          const Icon = config.icon;

          return (
            <article
              key={event.id}
              className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-800/30"
            >
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                  config.iconContainer
                )}
              >
                <Icon
                  className={cn(
                    'h-4 w-4',
                    config.iconColor
                  )}
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-slate-200">
                  {event.title}
                </h3>

                <p className="mt-1 wrap-anywhere text-xs text-slate-500">
                  {event.description}
                </p>
              </div>

              <time className="shrink-0 text-xs font-semibold text-cyan-400">
                {event.time}
              </time>
            </article>
          );
        })}
      </div>
    </section>
  );
}