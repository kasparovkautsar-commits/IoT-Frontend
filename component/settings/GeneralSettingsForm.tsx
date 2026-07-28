'use client';

import NetworkPreviewPanel from './NetworkPreviewPanel';
import type {
  GeneralSettings,
  NetworkSettings,
} from '@/type/settings';

interface GeneralSettingsFormProps {
  value: GeneralSettings;
  network: NetworkSettings;
}

export default function GeneralSettingsForm({
  network,
}: GeneralSettingsFormProps) {
  return (
    <section className="space-y-5">

      {/* USER INFORMATION */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1729] p-5">
        <h2 className="text-lg font-semibold text-slate-100">
          Administrator Information
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Current system administrator account.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <InfoItem
            label="Username"
            value="admin"
          />

          <InfoItem
            label="Role"
            value="Administrator"
          />

          <InfoItem
            label="Status"
            value="Active"
          />

          <InfoItem
            label="System Access"
            value="Full Control"
          />
        </div>
      </div>

      {/* UCA SABO IOT PROGRAM OVERVIEW */}
      <NetworkPreviewPanel
        network={network}
      />

    </section>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-slate-700 bg-[#111a2e] p-4">
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 font-medium text-slate-200">
        {value}
      </p>
    </div>
  );
}