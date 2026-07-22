'use client';

import {
  RefreshCw,
  Search,
} from 'lucide-react';

interface DeviceStatusHeaderProps {
  search: string;
  isSyncing: boolean;
  onSearchChange: (value: string) => void;
  onSync: () => void;
}

export default function DeviceStatusHeader({
  search,
  isSyncing,
  onSearchChange,
  onSync,
}: DeviceStatusHeaderProps) {
  return (
    <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100 sm:text-3xl">
          System Health
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Real-time status of backend components and edge
          nodes.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative block sm:w-64">
          <span className="sr-only">
            Search systems
          </span>

          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            placeholder="Search systems..."
            className="h-10 w-full rounded-lg border border-slate-700 bg-[#111a2e] pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-500"
          />
        </label>

        <button
          type="button"
          onClick={onSync}
          disabled={isSyncing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#111a2e] px-4 text-sm font-semibold text-slate-300 transition-colors hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              isSyncing ? 'animate-spin' : ''
            }`}
          />

          {isSyncing ? 'Syncing...' : 'Sync'}
        </button>
      </div>
    </section>
  );
}