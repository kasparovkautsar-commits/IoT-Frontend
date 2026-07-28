import useSWR from 'swr';

import { getRelayCommandHistory } from '@/lib/api/devices';

// Event log, not raw telemetry -- still tightened for the PoC, but stays a bit behind
// useDeviceState since a new relay event is rarer than a state tick.
const POLL_INTERVAL_MS = 4_000;

export function useRelayCommandHistory(
  deviceId: string | null,
  limit?: number,
) {
  const { data, error, isLoading } = useSWR(
    deviceId ? ['relay-command-history', deviceId, limit] : null,
    () => getRelayCommandHistory(deviceId as string, limit),
    { refreshInterval: POLL_INTERVAL_MS },
  );

  return {
    history: data ?? [],
    isLoading,
    error: error ?? null,
  };
}
