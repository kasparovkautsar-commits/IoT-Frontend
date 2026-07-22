import {
  KeyRound,
  ShieldAlert,
  TriangleAlert,
} from 'lucide-react';

import RelayStatusBadge from './RelayStatusBadge';

interface ManualOverridePanelProps {
  isRelayOn: boolean;
  interlockEngaged: boolean;
  onInitiate: () => void;
}

export default function ManualOverridePanel({
  isRelayOn,
  interlockEngaged,
  onInitiate,
}: ManualOverridePanelProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-amber-500/20 bg-[#0d1729]">
      <div className="border-b border-amber-500/20 bg-amber-500/5 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Manual Override
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Restricted control operation
            </p>
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

          <div>
            <p className="text-sm font-semibold text-amber-300">
              Secondary confirmation required
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              This action bypasses scheduling and standard
              interlock controls.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-slate-500">
              Current relay
            </span>

            <RelayStatusBadge
              status={isRelayOn ? 'on' : 'off'}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-slate-500">
              Safety interlock
            </span>

            <RelayStatusBadge
              status={
                interlockEngaged
                  ? 'engaged'
                  : 'standby'
              }
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onInitiate}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-400 transition-colors hover:bg-amber-500/20 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
        >
          <KeyRound className="h-4 w-4" />
          Initiate Override
        </button>
      </div>
    </section>
  );
}