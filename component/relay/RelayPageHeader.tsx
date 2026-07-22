import {
  MapPin,
  Radio,
  Server,
} from 'lucide-react';

import RelayStatusBadge from './RelayStatusBadge';
import type { RelaySystemState } from '@/type/relay';

interface RelayPageHeaderProps {
  nodeId: string;
  location: string;
  systemState: RelaySystemState;
}

export default function RelayPageHeader({
  nodeId,
  location,
  systemState,
}: RelayPageHeaderProps) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#0d1729] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-slate-100 sm:text-2xl">
            Main Relay Control
          </h1>

          <RelayStatusBadge
            status={systemState}
          />
        </div>

        <p className="mt-2 text-sm text-slate-500">
          Control and monitor the primary power relay.
        </p>

        <div className="mt-4 flex flex-col gap-2 text-xs text-slate-400 sm:flex-row sm:items-center sm:gap-5">
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-cyan-400" />

            <span>Node ID: {nodeId}</span>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-cyan-400" />

            <span>Location: {location}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-start rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 sm:self-center">
        <Radio className="h-4 w-4 text-emerald-400" />

        <span className="text-xs font-semibold text-emerald-400">
          System communication active
        </span>
      </div>
    </section>
  );
}