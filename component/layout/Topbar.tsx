'use client';

import { Bell, Clock } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { useDeviceContext } from '@/lib/deviceContext';

interface TopbarProps {
  title?: string;
}

function DeviceSelector() {
  const {
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    isLoading,
  } = useDeviceContext();

  if (isLoading && devices.length === 0) {
    return (
      <span className="text-xs text-slate-500">
        Loading devices…
      </span>
    );
  }

  if (devices.length === 0) {
    return (
      <span className="text-xs text-slate-500">
        No devices registered
      </span>
    );
  }

  if (devices.length === 1) {
    const device = devices[0];

    return (
      <div className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/60 px-2.5 py-1">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            device.status === 'online'
              ? 'bg-emerald-400'
              : device.status === 'offline'
                ? 'bg-red-400'
                : 'bg-slate-500'
          }`}
        />

        <span className="text-xs font-medium text-slate-300">
          {device.name ?? device.deviceId}
        </span>
      </div>
    );
  }

  return (
    <select
      value={selectedDeviceId ?? ''}
      onChange={(event) =>
        setSelectedDeviceId(event.target.value)
      }
      className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs font-medium text-slate-300 outline-none focus:border-cyan-400"
      aria-label="Select device"
    >
      {devices.map((device) => (
        <option key={device.deviceId} value={device.deviceId}>
          {device.name ?? device.deviceId}
        </option>
      ))}
    </select>
  );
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
        <DeviceSelector />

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