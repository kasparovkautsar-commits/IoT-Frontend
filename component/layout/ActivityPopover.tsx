import {
  Activity,
  Clock3,
} from 'lucide-react';

import type { TopbarActivity } from '@/type/topbarNote';

interface ActivityPopoverProps {
  activities: TopbarActivity[];
  currentTime: string;
}

export default function ActivityPopover({
  activities,
  currentTime,
}: ActivityPopoverProps) {
  return (
    <section className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-slate-700 bg-[#0d1729] shadow-2xl">
      <div className="border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-cyan-400" />

          <h2 className="text-sm font-semibold text-slate-200">
            Recent Activity
          </h2>
        </div>

        <p className="mt-2 font-mono text-lg font-semibold text-cyan-400">
          {currentTime || '--:--:--'}
        </p>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {activities.map((activity) => (
          <article
            key={activity.id}
            className="flex items-start gap-3 border-b border-slate-800/70 px-4 py-3 last:border-b-0"
          >
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800">
              <Activity className="h-3.5 w-3.5 text-cyan-400" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-200">
                {activity.title}
              </p>

              <p className="mt-1 wrap-anywhere text-[11px] leading-5 text-slate-500">
                {activity.description}
              </p>

              <p className="mt-1 text-[10px] text-slate-600">
                {activity.time}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}