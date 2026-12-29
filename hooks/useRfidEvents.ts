import useSWR from 'swr';

import { getRfidEvents } from '@/lib/api/rfid';

// Scan log — a new scan is a discrete human action (tap a card), not a continuous signal,
// so this doesn't need to be as tight as device-state polling.
const POLL_INTERVAL_MS = 10_000;

export function useRfidEvents(limit?: number) {
  const { data, error, isLoading, mutate } = useSWR(
    ['/api/rfid-events', limit],
    () => getRfidEvents(limit),
    { refreshInterval: POLL_INTERVAL_MS },
  );

  return {
    events: data ?? [],
    isLoading,
    error: error ?? null,
    mutate,
  };
}
