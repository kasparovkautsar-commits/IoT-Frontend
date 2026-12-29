import useSWR from 'swr';

import { getRelayCommandHistory } from '@/lib/api/devices';

const POLL_INTERVAL_MS = 30_000;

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
