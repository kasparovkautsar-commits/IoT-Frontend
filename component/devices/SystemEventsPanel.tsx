'use client';

import {
  Filter,
  Terminal,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import type {
  SystemEvent,
  SystemEventLevel,
} from '@/type/deviceStatus';

export type EventLevelFilter =
  | SystemEventLevel
  | 'all';

interface SystemEventsPanelProps {
  events: SystemEvent[];
  levelFilter: EventLevelFilter;
  onLevelFilterChange: (
    value: EventLevelFilter
  ) => void;
}

const levelConfig: Record<
  SystemEventLevel,
  {
    label: string;
    text: string;
    background: string;
  }
> = {
  info: {
    label: 'INFO',
    text: 'text-emerald-400',
    background: 'bg-emerald-500/10',
  },
  warning: {
    label: 'WARN',
    text: 'text-amber-400',
    background: 'bg-amber-500/10',
  },
  error: {
    label: 'ERROR',
    text: 'text-red-400',
    background: 'bg-red-500/10',
  },
};

export default function SystemEventsPanel({
  events,
  levelFilter,
  onLevelFilterChange,
}: SystemEventsPanelProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
      <div className="flex flex-col gap-3 border-b border-slate-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-cyan-400" />

          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-300">
            System Events
          </h2>
        </div>

        <label className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-500" />

          <span className="sr-only">
            Filter system events
          </span>

          <select
            value={levelFilter}
            onChange={(event) =>
              onLevelFilterChange(
                event.target
                  .value as EventLevelFilter
              )
            }
            className="h-8 rounded-lg border border-slate-700 bg-[#111a2e] px-2 text-xs text-slate-300 outline-none focus:border-cyan-500"
          >
            <option value="all">
              All events
            </option>

            <option value="info">
              Info
            </option>

            <option value="warning">
              Warning
            </option>

            <option value="error">
              Error
            </option>
          </select>
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-190 border-collapse">
          <thead className="sr-only">
            <tr>
              <th>Timestamp</th>
              <th>Level</th>
              <th>Message</th>
            </tr>
          </thead>

          <tbody>
            {events.map((event) => {
              const config =
                levelConfig[event.level];

              return (
                <tr
                  key={event.id}
                  className="border-b border-slate-800/70 last:border-b-0 hover:bg-slate-800/30"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400">
                    {event.timestamp}
                  </td>

                  <td className="whitespace-nowrap px-2 py-3">
                    <span
                      className={cn(
                        'inline-flex rounded-md px-2 py-1 font-mono text-xs font-semibold',
                        config.text,
                        config.background
                      )}
                    >
                      [{config.label}]
                    </span>
                  </td>

                  <td
                    className={cn(
                      'px-4 py-3 font-mono text-xs leading-5',
                      event.level === 'error'
                        ? 'text-red-300'
                        : 'text-slate-300'
                    )}
                  >
                    {event.message}
                  </td>
                </tr>
              );
            })}

            {events.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-12 text-center"
                >
                  <p className="text-sm font-medium text-slate-400">
                    No system events found
                  </p>

                  <p className="mt-1 text-xs text-slate-600">
                    Change the event filter to view
                    other logs.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}