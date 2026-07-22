'use client';

import { Bell, Clock } from 'lucide-react';
import { usePathname } from 'next/navigation';

interface TopbarProps {
  title?: string;
}

export default function Topbar({
  title = 'PowerGrid SCADA',
}: TopbarProps) {
  const pathname = usePathname();

  const isMonitoringPage =
    pathname === '/monitoring' ||
    pathname.startsWith('/monitoring/');

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-[#0a0e17] px-6">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold text-cyan-400">
          {title}
        </h1>

        {isMonitoringPage && (
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />

            <span className="text-[10px] font-semibold tracking-widest text-emerald-400">
              LIVE
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-200"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
        </button>

        <button
          type="button"
          className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-200"
          aria-label="Time"
        >
          <Clock className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}