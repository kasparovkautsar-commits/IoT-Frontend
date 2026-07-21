'use client';

import { Bell, Clock } from 'lucide-react';

interface TopbarProps {
  title?: string;
}

export default function Topbar({ title = 'PowerGrid SCADA' }: TopbarProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-[#0a0e17] px-6">
      <h1 className="text-lg font-semibold text-cyan-400">{title}</h1>

      <div className="flex items-center gap-4">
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