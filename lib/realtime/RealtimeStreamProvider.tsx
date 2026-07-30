'use client';

import { useEffect, type ReactNode } from 'react';
import { mutate } from 'swr';

import { useAuthContext } from '@/lib/auth/AuthProvider';
import { removeToken } from '@/lib/auth/session';
import { subscribeToStream } from '@/lib/api/stream';

function isDeviceStateKey(key: unknown) {
  return Array.isArray(key) && key[0] === 'device-state';
}

function isRfidEventsKey(key: unknown) {
  return Array.isArray(key) && key[0] === '/api/rfid-events';
}

interface Props {
  children: ReactNode;
}

// Mounted once at the root (see app/layout.tsx) so there's exactly one SSE connection per
// session, per API_REFERENCE.md §2 -- don't mount this again in a page/feature.
export function RealtimeStreamProvider({ children }: Props) {
  const { token, isAuthenticated } = useAuthContext();

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const unsubscribe = subscribeToStream({
      token,

      onDeviceState(state) {
        // Full snapshot per event (same shape as GET /devices/{id}/state), safe to set directly.
        mutate(['device-state', state.deviceId], state, {
          revalidate: false,
        });
      },

      onRfidScan() {
        // Event payload has no row id (see lib/api/stream.ts) -- re-fetch instead of splicing.
        mutate(isRfidEventsKey, undefined, { revalidate: true });
      },

      onReconnect() {
        // First open and every reconnect: REST re-fetch to reconcile, per API_REFERENCE.md §2 --
        // the stream never replays what was missed while disconnected.
        mutate(isDeviceStateKey, undefined, { revalidate: true });
        mutate(isRfidEventsKey, undefined, { revalidate: true });
      },

      onUnauthorized() {
        removeToken();

        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      },
    });

    return unsubscribe;
  }, [isAuthenticated, token]);

  return <>{children}</>;
}
