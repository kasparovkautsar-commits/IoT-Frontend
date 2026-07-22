'use client';

import { Filter, Search } from 'lucide-react';

import type { AccessResult } from '@/type/rfid';

type ResultFilter = AccessResult | 'all';

interface RFIDFiltersProps {
  search: string;
  location: string;
  result: ResultFilter;
  locations: string[];
  onSearchChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onResultChange: (value: ResultFilter) => void;
}

export default function RFIDFilters({
  search,
  location,
  result,
  locations,
  onSearchChange,
  onLocationChange,
  onResultChange,
}: RFIDFiltersProps) {
  return (
    <div className="border-b border-slate-800 p-5">
      <div className="mb-4 flex items-center gap-2">
        <Filter className="h-4 w-4 text-cyan-400" />

        <span className="text-xs font-semibold tracking-[0.18em] text-slate-400">
          FILTER
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-500">
            Location
          </span>

          <select
            value={location}
            onChange={(event) =>
              onLocationChange(event.target.value)
            }
            className="h-10 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
          >
            <option value="all">All locations</option>

            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-500">
            Result
          </span>

          <select
            value={result}
            onChange={(event) =>
              onResultChange(
                event.target.value as ResultFilter
              )
            }
            className="h-10 rounded-lg border border-slate-700 bg-[#111a2e] px-3 text-sm text-slate-200 outline-none focus:border-cyan-500"
          >
            <option value="all">All results</option>
            <option value="granted">Granted</option>
            <option value="denied">Denied</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-slate-500">
            Search
          </span>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              placeholder="Search UID, user, location..."
              className="h-10 w-full rounded-lg border border-slate-700 bg-[#111a2e] pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-500"
            />
          </div>
        </label>
      </div>
    </div>
  );
}