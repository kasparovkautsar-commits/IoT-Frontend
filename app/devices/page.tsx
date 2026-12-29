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
import { DEVICE_SYSTEMS } from '@/data/deviceStatusData';
import type {
  DeviceStatus,
  DeviceSystem,
  SystemEvent,
  SystemEventLevel,
} from '@/type/deviceStatus';
import type { RelayCommandHistoryItem } from '@/type/api';
import { useDeviceContext } from '@/lib/deviceContext';
import { useHealth } from '@/hooks/useHealth';
import { useRelayCommandHistory } from '@/hooks/useRelayCommandHistory';

function connectionToDeviceStatus(
  status: 'unknown' | 'online' | 'offline',
): DeviceStatus {
  return status === 'online' ? 'online' : 'offline';
}

function formatUpdatedAt(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

const SOURCE_LABELS: Record<string, string> = {
  dashboard: 'dashboard',
  rfid: 'RFID tap',
  boot: 'device boot',
};

function relayCommandToSystemEvent(
  item: RelayCommandHistoryItem,
): SystemEvent {
  const level: SystemEventLevel =
    item.status === 'failed' || item.status === 'timeout'
      ? 'error'
      : item.status === 'executed'
        ? 'info'
        : 'warning';

  const timestampSource =
    item.acknowledgedAt ?? item.sentAt ?? item.requestedAt;

  const sourceLabel =
    SOURCE_LABELS[item.source] ?? item.source;

  const errorSuffix = item.errorMessage
    ? `: ${item.errorMessage}`
    : '';

  return {
    id: item.commandId,
    timestamp: formatUpdatedAt(timestampSource),
    level,
    message: `${item.deviceId}: relay requested ${
      item.requestedState ? 'ON' : 'OFF'
    } via ${sourceLabel} — ${item.status}${errorSuffix}`,
  };
}

export default function DevicesPage() {
  const {
    devices,
    selectedDeviceId,
    refresh: refreshDevices,
  } = useDeviceContext();

  const { health, mutate: refreshHealth } = useHealth();

  const { history: relayHistory } = useRelayCommandHistory(
    selectedDeviceId,
  );

  const deviceSystems = useMemo<DeviceSystem[]>(() => {
    // ESP32 identity/status/last-seen are real (GET /api/devices). No backend source exists
    // for signal strength, message rate, latency, etc. (confirmed by reading the backend's own
    // source, not just its docs — see docs/API_INTEGRATION.md) — metrics stay empty rather than
    // showing invented numbers.
    const esp32Entries: DeviceSystem[] = devices.map(
      (device) => ({
        id: `device-${device.deviceId}`,
        kind: 'esp32',
        name: 'ESP32',
        identifier: device.deviceId,
        status: connectionToDeviceStatus(device.status),
        primaryLabel: 'Last Seen',
        primaryValue: device.lastSeen
          ? formatUpdatedAt(device.lastSeen)
          : '–',
        metrics: [],
      }),
    );

    const staticInfra = DEVICE_SYSTEMS.filter(
      (device) => device.kind !== 'esp32',
    ).map((device) => {
      if (device.kind === 'mqtt') {
        return {
          ...device,
          status: !health
            ? 'offline'
            : health.dependencies.mqtt === 'up'
              ? 'connected'
              : 'error',
          primaryLabel: 'Broker Connection',
          primaryValue: !health
            ? '–'
            : health.dependencies.mqtt === 'up'
              ? 'Connected'
              : 'Disconnected',
          metrics: [],
        } satisfies DeviceSystem;
      }

      if (device.kind === 'postgresql') {
        const pool = health?.postgresPool ?? null;

        return {
          ...device,
          status: !health
            ? 'offline'
            : health.dependencies.postgres === 'up'
              ? 'healthy'
              : 'error',
          primaryValue: pool
            ? `${pool.activeConnections} / ${pool.maxConnections}`
            : '– / –',
          progress: pool
            ? {
                value: pool.activeConnections,
                max: pool.maxConnections,
                label: 'Connection pool usage',
              }
            : undefined,
          metrics: [],
        } satisfies DeviceSystem;
      }

      if (device.kind === 'backend') {
        return {
          ...device,
          status: !health
            ? 'offline'
            : health.status === 'ok'
              ? 'healthy'
              : 'degraded',
          primaryLabel: 'API Status',
          primaryValue: !health
            ? '–'
            : health.status === 'ok'
              ? 'Operational'
              : 'Degraded',
          metrics: [],
        } satisfies DeviceSystem;
      }

      return device;
    });

    return [...esp32Entries, ...staticInfra];
  }, [devices, health]);

  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] =
    useState<EventLevelFilter>('all');

  const [isSyncing, setIsSyncing] =
    useState(false);

  const [syncMessage, setSyncMessage] =
    useState<string | null>(null);

  const [syncFailed, setSyncFailed] = useState(false);

  const filteredDevices = useMemo(() => {
    const normalizedSearch =
      search.trim().toLowerCase();

    if (!normalizedSearch) {
      return deviceSystems;
    }

    return deviceSystems.filter(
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
  }, [search, deviceSystems]);

  const systemEvents = useMemo(
    () => relayHistory.map(relayCommandToSystemEvent),
    [relayHistory],
  );

  const filteredEvents = useMemo(() => {
    if (levelFilter === 'all') {
      return systemEvents;
    }

    return systemEvents.filter(
      (event) =>
        event.level === levelFilter
    );
  }, [levelFilter, systemEvents]);

  async function handleSync() {
    if (isSyncing) {
      return;
    }

    setIsSyncing(true);
    setSyncMessage(null);
    setSyncFailed(false);

    try {
      await Promise.all([
        refreshDevices(),
        refreshHealth(),
      ]);

      setSyncMessage(
        'System status synchronized successfully.'
      );
    } catch {
      setSyncFailed(true);
      setSyncMessage(
        'Sync failed — check that the backend is reachable.'
      );
    } finally {
      setIsSyncing(false);
    }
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
            className={`flex items-center justify-between gap-4 rounded-lg border px-4 py-3 ${
              syncFailed
                ? 'border-red-500/20 bg-red-500/10'
                : 'border-emerald-500/20 bg-emerald-500/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  syncFailed
                    ? 'text-red-400'
                    : 'text-emerald-400'
                }`}
              />

              <p
                className={`text-sm ${
                  syncFailed
                    ? 'text-red-300'
                    : 'text-emerald-300'
                }`}
              >
                {syncMessage}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setSyncMessage(null)
              }
              className={`rounded-md p-1 transition-colors ${
                syncFailed
                  ? 'text-red-400 hover:bg-red-500/10 hover:text-red-200'
                  : 'text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-200'
              }`}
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