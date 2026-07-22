'use client';

import {
  useMemo,
  useState,
} from 'react';
import {
  CheckCircle2,
  X,
} from 'lucide-react';

import DeviceStatusCard from '@/component/cards/DeviceStatusCard';
import DashboardLayout from '@/component/layout/DashboardLayout';
import DeviceStatusHeader from '@/component/devices/DeviceStatusHeader';
import SystemEventsPanel, {
  type EventLevelFilter,
} from '@/component/devices/SystemEventsPanel';
import {
  DEVICE_SYSTEMS,
  SYSTEM_EVENTS,
} from '@/data/deviceStatusData';

export default function DevicesPage() {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] =
    useState<EventLevelFilter>('all');

  const [isSyncing, setIsSyncing] =
    useState(false);

  const [syncMessage, setSyncMessage] =
    useState<string | null>(null);

  const filteredDevices = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    if (!normalizedSearch) {
      return DEVICE_SYSTEMS;
    }

    return DEVICE_SYSTEMS.filter(
      (device) => {
        const searchableValues = [
          device.name,
          device.identifier ?? '',
          device.status,
          device.primaryLabel,
          device.primaryValue,
          ...device.metrics.flatMap(
            (metric) => [
              metric.label,
              metric.value,
            ]
          ),
        ];

        return searchableValues.some(
          (value) =>
            value
              .toLowerCase()
              .includes(normalizedSearch)
        );
      }
    );
  }, [search]);

  const filteredEvents = useMemo(() => {
    if (levelFilter === 'all') {
      return SYSTEM_EVENTS;
    }

    return SYSTEM_EVENTS.filter(
      (event) =>
        event.level === levelFilter
    );
  }, [levelFilter]);

  function handleSync() {
    if (isSyncing) {
      return;
    }

    setIsSyncing(true);
    setSyncMessage(null);

    window.setTimeout(() => {
      setIsSyncing(false);
      setSyncMessage(
        'System status synchronized successfully.'
      );
    }, 700);
  }

  return (
    <DashboardLayout title="IoT Monitoring and Control System">
      <div className="space-y-6 p-4 sm:p-6">
        <DeviceStatusHeader
          search={search}
          isSyncing={isSyncing}
          onSearchChange={setSearch}
          onSync={handleSync}
        />

        {syncMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-4 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />

              <p className="text-sm text-emerald-300">
                {syncMessage}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setSyncMessage(null)
              }
              className="rounded-md p-1 text-emerald-400 transition-colors hover:bg-emerald-500/10 hover:text-emerald-200"
              aria-label="Dismiss sync message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {filteredDevices.map((device) => (
            <DeviceStatusCard
              key={device.id}
              device={device}
            />
          ))}
        </div>

        {filteredDevices.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-[#0d1729] px-5 py-12 text-center">
            <p className="text-sm font-medium text-slate-400">
              No matching systems found
            </p>

            <p className="mt-1 text-xs text-slate-600">
              Try another system name, status, or
              metric.
            </p>
          </div>
        )}

        <SystemEventsPanel
          events={filteredEvents}
          levelFilter={levelFilter}
          onLevelFilterChange={
            setLevelFilter
          }
        />
      </div>
    </DashboardLayout>
  );
}