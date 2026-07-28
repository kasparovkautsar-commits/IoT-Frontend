import useSWR from 'swr';

import { getDeviceState } from '@/lib/api/devices';
const POLL_INTERVAL_MS = 1_500;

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
