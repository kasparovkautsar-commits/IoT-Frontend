import useSWR from 'swr';

import { getWhitelistSync } from '@/lib/api/rfid';

const POLL_INTERVAL_MS = 60_000;

export function useWhitelistSync() {
  const { data, mutate } = useSWR('/api/rfid-cards/sync', getWhitelistSync, {
    refreshInterval: POLL_INTERVAL_MS,
  });

  return {
    // Unknown counts as synced so the warning doesn't flash while loading.
    isSynced: data?.synced ?? true,
    setSync: (response: { synced: boolean }) =>
      mutate(response, { revalidate: false }),
  };
}
