import { Download, Plus, Radio } from 'lucide-react';

interface RFIDPageHeaderProps {
  totalRecords: number;
  onExport: () => void;
  onAddUid: () => void;
}

export default function RFIDPageHeader({
  totalRecords,
  onExport,
  onAddUid,
}: RFIDPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-800 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-semibold text-slate-100">
            RFID Access Logs
          </h1>

          <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1">
            <Radio className="h-3 w-3 text-emerald-400" />

            <span className="text-[10px] font-semibold tracking-widest text-emerald-400">
              LIVE
            </span>
          </div>
        </div>

        <p className="mt-1 text-sm text-slate-500">
          Monitor RFID access activity in real time.
        </p>

        <p className="mt-2 text-xs text-slate-600">
          {totalRecords} records displayed
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onAddUid}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
        >
          <Plus className="h-4 w-4" />
          Add UID
        </button>

        <button
          type="button"
          onClick={onExport}
          disabled={totalRecords === 0}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 text-sm font-semibold text-cyan-400 transition-colors hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>
    </div>
  );
}