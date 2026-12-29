import useSWR from 'swr';

import { getHealth } from '@/lib/api/devices';

const POLL_INTERVAL_MS = 60_000;

export function useHealth() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/health',
    getHealth,
    { refreshInterval: POLL_INTERVAL_MS },
  );

  return {
    health: data ?? null,
    isLoading,
    error: error ?? null,
    mutate,
  };
}
