import useSWR from 'swr';

import { getRfidEventCount } from '@/lib/api/rfid';

const POLL_INTERVAL_MS = 60_000;

function countSinceMidnight() {
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);

  return getRfidEventCount(midnight);
}

export function useTodayScanCount() {
  const { data } = useSWR('rfid-scans-today', countSinceMidnight, {
    refreshInterval: POLL_INTERVAL_MS,
  });

  return data?.count ?? null;
}
