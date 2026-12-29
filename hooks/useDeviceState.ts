import useSWR from 'swr';

import { getDeviceState } from '@/lib/api/devices';

// Intervals in hooks/ are sized for Vercel Hobby's 1M invocations per month; SWR also stops
// polling while the tab is hidden. The device itself reports every 60 s and on relay changes.
const POLL_INTERVAL_MS = 10_000;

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
