import useSWR from 'swr';

import { getRfidCards } from '@/lib/api/rfid';

// Whitelist rarely changes outside of this page's own mutations (which revalidate directly),
// so this is a slow background poll rather than a tight one.
const POLL_INTERVAL_MS = 15_000;

export function useRfidCards() {
  const { data, error, isLoading, mutate } = useSWR(
    '/api/rfid-cards',
    getRfidCards,
    { refreshInterval: POLL_INTERVAL_MS },
  );

  return {
    cards: data ?? [],
    isLoading,
    error: error ?? null,
    mutate,
  };
}
