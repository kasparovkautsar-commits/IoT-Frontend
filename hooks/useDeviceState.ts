import useSWR from 'swr';

import { getDeviceState } from '@/lib/api/devices';

// device-state is pushed live via SSE (see RealtimeStreamProvider) -- this is just the
// safety-net refresh, not the primary update path, hence the same order of magnitude as
// useRfidEvents' interval rather than the old pre-SSE 1500ms.
const POLL_INTERVAL_MS = 30_000;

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
