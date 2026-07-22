'use client';

import {
  CheckCircle2,
  RotateCcw,
  Save,
} from 'lucide-react';

interface SettingsActionBarProps {
  isDirty: boolean;
  message: string | null;
  onDiscard: () => void;
  onApply: () => void;
}

export default function SettingsActionBar({
  isDirty,
  message,
  onDiscard,
  onApply,
}: SettingsActionBarProps) {
  return (
    <section className="sticky bottom-4 z-20 flex flex-col gap-4 rounded-xl border border-slate-700 bg-[#0d1729]/95 p-4 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between">
      <div>
        {message ? (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />

            <p className="text-sm text-emerald-300">
              {message}
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            {isDirty
              ? 'You have unsaved configuration changes.'
              : 'Configuration is up to date.'}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onDiscard}
          disabled={!isDirty}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 text-sm font-semibold text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-4 w-4" />
          Discard Changes
        </button>

        <button
          type="button"
          onClick={onApply}
          disabled={!isDirty}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 text-sm font-semibold text-cyan-400 transition-colors hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Save className="h-4 w-4" />
          Apply Configuration
        </button>
      </div>
    </section>
  );
}