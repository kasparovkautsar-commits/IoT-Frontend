import { useCallback, useEffect, useRef, useState } from 'react';

import { getCommand, postRelay } from '@/lib/api/devices';
import type { RelayCommandStatus } from '@/type/api';

// See ../../clean-backend-dotnet/docs/API_REFERENCE.md §3 — POST /relay only means the
// command was published to MQTT, not that the ESP32 executed it. We must poll
// GET /commands/{id} until it settles, mirroring the fetch example in that doc.
const POLL_INTERVAL_MS = 1_500;
const POLL_TIMEOUT_MS = 35_000;

const SETTLED_STATUSES: RelayCommandStatus[] = [
  'executed',
  'failed',
  'timeout',
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useRelayControl(
  deviceId: string | null,
  onSettled?: () => void,
) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelledRef = useRef(false);

  useEffect(
    () => () => {
      cancelledRef.current = true;
    },
    [],
  );

  const setRelay = useCallback(
    async (nextState: boolean) => {
      if (!deviceId || isPending) {
        return;
      }

      cancelledRef.current = false;
      setError(null);
      setIsPending(true);

      try {
        const command = await postRelay(deviceId, nextState);

        if (command.status === 'failed') {
          throw new Error(
            'Gagal mengirim command relay (MQTT publish failed).',
          );
        }

        const deadline = Date.now() + POLL_TIMEOUT_MS;
        let settledStatus: RelayCommandStatus | null = null;
        let settledMessage: string | null = null;

        while (
          !cancelledRef.current &&
          Date.now() < deadline
        ) {
          const result = await getCommand(command.commandId);

          if (SETTLED_STATUSES.includes(result.status)) {
            settledStatus = result.status;
            settledMessage = result.errorMessage;
            break;
          }

          await sleep(POLL_INTERVAL_MS);
        }

        if (cancelledRef.current) {
          return;
        }

        if (
          settledStatus === 'failed' ||
          settledStatus === 'timeout'
        ) {
          setError(
            settledMessage ??
              `Command relay berakhir dengan status "${settledStatus}".`,
          );
        } else if (!settledStatus) {
          setError(
            'Tidak ada respons dari perangkat dalam batas waktu.',
          );
        }
      } catch (err) {
        if (!cancelledRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : 'Gagal mengubah status relay.',
          );
        }
      } finally {
        if (!cancelledRef.current) {
          setIsPending(false);
          onSettled?.();
        }
      }
    },
    [deviceId, isPending, onSettled],
  );

  const dismissError = useCallback(() => setError(null), []);

  return { isPending, error, setRelay, dismissError };
}
