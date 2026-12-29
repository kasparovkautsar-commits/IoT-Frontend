import { randomUUID } from 'node:crypto';

import { and, desc, eq } from 'drizzle-orm';

import type { Db } from '@/lib/server/db/client';
import { relayCommands } from '@/lib/server/db/schema';
import { publishMqtt } from '@/lib/server/emqx';
import { HttpError } from '@/lib/server/http';
import { isDeviceInScope } from '@/lib/server/scope';
import type {
  CommandStatusResponse,
  RelayCommandHistoryItem,
  RelayCommandResponse,
  RelayCommandStatus,
} from '@/type/api';

const COMMAND_TIMEOUT_MS = 30_000;
const TIMEOUT_MESSAGE = 'Tidak ada konfirmasi dari perangkat dalam batas waktu.';
const NOT_CONNECTED_MESSAGE = 'Perangkat tidak terhubung.';
const PUBLISH_FAILED_MESSAGE = 'Gagal mengirim perintah ke broker MQTT.';

type CommandRow = typeof relayCommands.$inferSelect;

// Timeouts are derived when read: there is no background process on Vercel to write them.
function toHistoryItem(row: CommandRow, now: number): RelayCommandHistoryItem {
  const timedOut =
    (row.status === 'pending' || row.status === 'sent') &&
    now - row.requestedAt.getTime() > COMMAND_TIMEOUT_MS;

  return {
    commandId: row.commandId,
    deviceId: row.deviceId,
    requestedState: row.requestedState,
    actualState: row.actualState,
    source: row.source,
    status: timedOut ? 'timeout' : (row.status as RelayCommandStatus),
    requestedAt: row.requestedAt.toISOString(),
    sentAt: row.sentAt?.toISOString() ?? null,
    acknowledgedAt: row.acknowledgedAt?.toISOString() ?? null,
    errorMessage: timedOut ? TIMEOUT_MESSAGE : row.errorMessage,
  };
}

export async function sendRelayCommand(
  db: Db,
  deviceId: string,
  requestedState: boolean,
): Promise<RelayCommandResponse> {
  if (!isDeviceInScope(deviceId)) {
    throw new HttpError(
      403,
      'Perangkat ini tidak boleh dikendalikan dari lingkungan ini.',
    );
  }

  const commandId = randomUUID();
  const requestedAt = new Date();

  await db.insert(relayCommands).values({
    commandId,
    deviceId,
    requestedState,
    source: 'dashboard',
    status: 'pending',
    requestedAt,
  });

  let failure: string | null = null;

  try {
    const result = await publishMqtt(`${deviceId}/relay/set`, {
      commandId,
      state: requestedState ? 'ON' : 'OFF',
      source: 'dashboard',
      issuedAt: requestedAt.toISOString(),
    });

    if (result.outcome === 'no-subscribers') failure = NOT_CONNECTED_MESSAGE;
  } catch (error) {
    console.error('Relay publish gagal', commandId, error);
    failure = PUBLISH_FAILED_MESSAGE;
  }

  const status = failure ? 'failed' : 'sent';

  // Only from 'pending': the device's confirmation can arrive before this update runs.
  await db
    .update(relayCommands)
    .set(failure ? { status, errorMessage: failure } : { status, sentAt: new Date() })
    .where(
      and(
        eq(relayCommands.commandId, commandId),
        eq(relayCommands.status, 'pending'),
      ),
    );

  return { commandId, deviceId, requestedState, status };
}

export async function getRelayCommand(
  db: Db,
  commandId: string,
): Promise<CommandStatusResponse | null> {
  const [row] = await db
    .select()
    .from(relayCommands)
    .where(eq(relayCommands.commandId, commandId))
    .limit(1);

  return row ? toHistoryItem(row, Date.now()) : null;
}

export async function listRelayCommands(db: Db, deviceId: string, limit: number) {
  const rows = await db
    .select()
    .from(relayCommands)
    .where(eq(relayCommands.deviceId, deviceId))
    .orderBy(desc(relayCommands.requestedAt))
    .limit(limit);
  const now = Date.now();

  return rows.map((row) => toHistoryItem(row, now));
}
