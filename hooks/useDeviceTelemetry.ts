import useSWR from 'swr';

import { getDeviceTelemetry } from '@/lib/api/devices';
import type { TelemetryQuery } from '@/type/api';

const POLL_INTERVAL_MS = 10_000;

export function useDeviceTelemetry(
  deviceId: string | null,
  query: TelemetryQuery = {},
) {
  const { limit, from, to } = query;

  const { data, error, isLoading } = useSWR(
    deviceId
      ? ['device-telemetry', deviceId, limit, from, to]
      : null,
    () => getDeviceTelemetry(deviceId as string, { limit, from, to }),
    { refreshInterval: POLL_INTERVAL_MS },
  );

  return {
    records: data ?? [],
    isLoading,
    error: error ?? null,
  };
}
