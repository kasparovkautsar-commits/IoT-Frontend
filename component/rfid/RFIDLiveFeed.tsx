import {
  CircleCheck,
  Radio,
  ShieldAlert,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import type { RFIDFeedItem } from '@/type/rfid';

interface RFIDLiveFeedProps {
  items: RFIDFeedItem[];
}

export default function RFIDLiveFeed({
  items,
}: RFIDLiveFeedProps) {
  return (
    <aside className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1729]">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Live Feed
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            Latest RFID access activity
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1">
          <Radio className="h-3.5 w-3.5 text-emerald-400" />

          <span className="text-[10px] font-bold tracking-widest text-emerald-400">
            LIVE
          </span>
        </div>
      </div>

      <div className="divide-y divide-slate-800">
        {items.map((item) => {
          const isGranted =
            item.result === 'granted';

          return (
            <article
              key={item.id}
              className="flex gap-3 px-5 py-4 transition-colors hover:bg-slate-800/30"
            >
              <div
                className={cn(
                  'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border',
                  isGranted
                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                    : 'border-red-500/20 bg-red-500/10 text-red-400'
                )}
              >
                {isGranted ? (
                  <CircleCheck className="h-4 w-4" />
                ) : (
                  <ShieldAlert className="h-4 w-4" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3
                  className={cn(
                    'text-sm font-semibold',
                    isGranted
                      ? 'text-slate-200'
                      : 'text-red-400'
                  )}
                >
                  {item.title}
                </h3>

                <p className="mt-1 wrap-break-word text-xs leading-5 text-slate-500">
                    {item.description}
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-slate-600">
                    {item.timeLabel}
                  </span>

                  <span className="h-1 w-1 rounded-full bg-slate-700" />

                  <span
                    className={cn(
                      'text-xs font-medium',
                      isGranted
                        ? 'text-emerald-400'
                        : 'text-red-400'
                    )}
                  >
                    {isGranted ? 'Success' : 'Denied'}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}