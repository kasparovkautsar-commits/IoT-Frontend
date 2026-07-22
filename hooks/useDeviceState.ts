import useSWR from 'swr';

import { getDeviceState } from '@/lib/api/devices';

// Firmware publishes telemetry roughly once a minute, but polling faster keeps
// relay-state changes triggered by RFID/manual override on the device feeling live.
const POLL_INTERVAL_MS = 4_000;

export function useDeviceState(deviceId: string | null) {
  const { data, error, isLoading, mutate } = useSWR(
    deviceId ? ['device-state', deviceId] : null,
    () => getDeviceState(deviceId as string),
    { refreshInterval: POLL_INTERVAL_MS },
  );

  return {
    state: data ?? null,
    isLoading,
    error: error ?? null,
    mutate,
  };
}
