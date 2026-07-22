import {
  Settings2,
  ShieldCheck,
} from 'lucide-react';

export default function SettingsHeader() {
  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10">
            <Settings2 className="h-5 w-5 text-cyan-400" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-slate-100 sm:text-3xl">
              System Configuration
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage core operating parameters and network
              thresholds.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-start rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 sm:self-center">
        <ShieldCheck className="h-4 w-4 text-emerald-400" />

        <span className="text-xs font-semibold text-emerald-400">
          Configuration protected
        </span>
      </div>
    </section>
  );
}