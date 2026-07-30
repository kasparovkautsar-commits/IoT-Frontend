import { fetchEventSource } from '@microsoft/fetch-event-source';

import { API_BASE_URL } from '@/lib/api/client';
import type { DeviceState, RfidEvent } from '@/type/api';

// Payload matches API_REFERENCE.md §2's rfid-scan event, which has no `id` (unlike
// GET /api/rfid-events rows) — the stream only carries deltas, never a durable record id.
export type RfidScanEvent = Omit<RfidEvent, 'id'>;

interface SubscribeOptions {
  token: string;
  onDeviceState: (state: DeviceState) => void;
  onRfidScan: (event: RfidScanEvent) => void;
  onReconnect: () => void;
  onUnauthorized: () => void;
}

// One connection per session (see API_REFERENCE.md §2) — call this once from a top-level
// provider, not per-page/per-feature. Native EventSource can't attach Authorization, hence
// fetch-event-source.
export function subscribeToStream({
  token,
  onDeviceState,
  onRfidScan,
  onReconnect,
  onUnauthorized,
}: SubscribeOptions) {
  const controller = new AbortController();

  fetchEventSource(`${API_BASE_URL}/api/stream`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: controller.signal,
    openWhenHidden: true,

    async onopen(res) {
      if (res.status === 401) {
        onUnauthorized();
        controller.abort();
        return;
      }

      // Reconnect (including the very first open) -> caller must REST re-fetch to reconcile,
      // since the stream only sends deltas from here on and anything missed during a prior
      // disconnect is not replayed.
      onReconnect();
    },

    onmessage(ev) {
      if (!ev.event) return; // heartbeat comment lines have no event field

      if (ev.event === 'device-state') {
        onDeviceState(JSON.parse(ev.data));
      }

      if (ev.event === 'rfid-scan') {
        onRfidScan(JSON.parse(ev.data));
      }
    },

    onerror(err) {
      // Not rethrowing: let the library keep retrying with its own backoff.
      console.error('SSE stream error', err);
    },
  }).catch((err) => {
    if (controller.signal.aborted) return;
    console.error('SSE stream failed', err);
  });

  return () => controller.abort();
}
