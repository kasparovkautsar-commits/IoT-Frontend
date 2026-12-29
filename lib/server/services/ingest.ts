import { and, eq, isNull, lte, ne, or, sql } from 'drizzle-orm';
import { z } from 'zod';

import type { Db } from '@/lib/server/db/client';
import {
  deviceCurrentState,
  devices,
  relayCommands,
  rfidEvents,
  telemetry,
} from '@/lib/server/db/schema';
import { isDeviceInScope } from '@/lib/server/scope';
import { parseDeviceTime } from '@/lib/server/time';

type Executor = Pick<Db, 'insert' | 'update'>;

export interface MqttMessage {
  id: string;
  topic: string;
  /** Broker receive time; orders messages regardless of when the webhook delivers them. */
  receivedAt: Date;
  payload: string;
}

export type IngestResult = 'stored' | 'duplicate' | 'ignored' | 'invalid';

type TopicKind = 'pzem' | 'relay/state' | 'status' | 'rfid';

// EMQX Serverless publishes last-will messages with its tenant mountpoint still attached.
const TENANT_PREFIX = /^\$tenants\/[^/]+\//;
const DEVICE_TOPIC = /^([A-Za-z0-9_-]{1,64})\/(pzem|relay\/state|status|rfid)$/;

export function parseTopic(topic: string) {
  const match = DEVICE_TOPIC.exec(topic.replace(TENANT_PREFIX, ''));

  return match
    ? { deviceId: match[1], kind: match[2] as TopicKind }
    : null;
}

const reading = z.number().nullish().transform((value) => value ?? null);
const relaySwitch = z
  .string()
  .transform((value) => value.trim().toUpperCase())
  .pipe(z.enum(['ON', 'OFF']))
  .transform((value) => value === 'ON');

const telemetrySchema = z.object({
  voltageB: reading,
  currentB: reading,
  powerB: reading,
  energyB: reading,
  freqB: reading,
  timestamp: z.string().nullish(),
  // Optional: lets the state heal itself when a relay/state webhook was lost.
  relayState: relaySwitch.nullish(),
  lastCommandId: z.string().max(64).nullish(),
});

const relayStateSchema = z.object({
  commandId: z.string().max(64).nullish(),
  state: relaySwitch,
  source: z.string().regex(/^[A-Za-z0-9_-]{1,32}$/).nullish(),
  executedAt: z.string().nullish(),
});

const rfidSchema = z.object({
  uid: z
    .string()
    .transform((value) => value.trim().toUpperCase())
    .pipe(z.string().regex(/^[A-Z0-9]{1,64}$/)),
  recognized: z.boolean(),
});

function parseJson<T>(schema: z.ZodType<T>, payload: string): T | null {
  try {
    return schema.safeParse(JSON.parse(payload)).data ?? null;
  } catch {
    return null;
  }
}

async function ensureDevice(tx: Executor, deviceId: string, at: Date) {
  await tx
    .insert(devices)
    .values({ deviceId, createdAt: at, updatedAt: at })
    .onConflictDoNothing();
  await tx.insert(deviceCurrentState).values({ deviceId }).onConflictDoNothing();
}

async function applyStatus(
  tx: Executor,
  deviceId: string,
  status: 'online' | 'offline',
  at: Date,
) {
  await tx
    .update(deviceCurrentState)
    .set({ status, statusAt: at })
    .where(
      and(
        eq(deviceCurrentState.deviceId, deviceId),
        or(
          isNull(deviceCurrentState.statusAt),
          lte(deviceCurrentState.statusAt, at),
        ),
      ),
    );

  if (status === 'online') {
    await tx
      .update(deviceCurrentState)
      .set({
        lastSeen: sql`greatest(coalesce(${deviceCurrentState.lastSeen}, ${at.toISOString()}::timestamptz), ${at.toISOString()}::timestamptz)`,
      })
      .where(eq(deviceCurrentState.deviceId, deviceId));
  }
}

async function applyRelayState(
  tx: Executor,
  deviceId: string,
  relayState: boolean,
  at: Date,
) {
  await tx
    .update(deviceCurrentState)
    .set({ relayState, relayAt: at })
    .where(
      and(
        eq(deviceCurrentState.deviceId, deviceId),
        or(isNull(deviceCurrentState.relayAt), lte(deviceCurrentState.relayAt, at)),
      ),
    );
}

// Also upgrades failed/timeout: a late confirmation is still proof the relay moved.
async function confirmCommand(
  tx: Executor,
  deviceId: string,
  commandId: string,
  actualState: boolean | null,
  at: Date,
) {
  await tx
    .update(relayCommands)
    .set({
      status: 'executed',
      actualState: actualState ?? sql`${relayCommands.requestedState}`,
      acknowledgedAt: at,
      errorMessage: null,
    })
    .where(
      and(
        eq(relayCommands.commandId, commandId),
        eq(relayCommands.deviceId, deviceId),
        ne(relayCommands.status, 'executed'),
      ),
    );
}

async function ingestTelemetry(
  tx: Executor,
  deviceId: string,
  message: MqttMessage,
): Promise<IngestResult> {
  const data = parseJson(telemetrySchema, message.payload);
  if (!data) return 'invalid';

  const at = message.receivedAt;
  const values = {
    voltageB: data.voltageB,
    currentB: data.currentB,
    powerB: data.powerB,
    energyB: data.energyB,
    frequencyB: data.freqB,
  };

  const inserted = await tx
    .insert(telemetry)
    .values({
      mqttMessageId: message.id,
      deviceId,
      ...values,
      deviceTimestamp: parseDeviceTime(data.timestamp),
      receivedAt: at,
    })
    .onConflictDoNothing()
    .returning({ id: telemetry.id });

  if (inserted.length === 0) return 'duplicate';

  await ensureDevice(tx, deviceId, at);
  await tx
    .update(deviceCurrentState)
    .set({ ...values, telemetryAt: at })
    .where(
      and(
        eq(deviceCurrentState.deviceId, deviceId),
        or(
          isNull(deviceCurrentState.telemetryAt),
          lte(deviceCurrentState.telemetryAt, at),
        ),
      ),
    );
  await applyStatus(tx, deviceId, 'online', at);

  if (typeof data.relayState === 'boolean') {
    await applyRelayState(tx, deviceId, data.relayState, at);
  }

  if (data.lastCommandId) {
    // The relay may have moved again since that command, so its result is what was requested.
    await confirmCommand(tx, deviceId, data.lastCommandId, null, at);
  }

  return 'stored';
}

async function ingestRelayState(
  tx: Executor,
  deviceId: string,
  message: MqttMessage,
): Promise<IngestResult> {
  const data = parseJson(relayStateSchema, message.payload);
  if (!data) return 'invalid';

  const at = message.receivedAt;
  await ensureDevice(tx, deviceId, at);

  if (data.commandId) {
    await confirmCommand(tx, deviceId, data.commandId, data.state, at);
  } else {
    const source = data.source ?? 'unknown';
    const executedAt = parseDeviceTime(data.executedAt);
    // A change made while offline is reported later; trust the device clock unless it runs ahead.
    const happenedAt = executedAt && executedAt < at ? executedAt : at;

    const inserted = await tx
      .insert(relayCommands)
      .values({
        commandId: `${source}-${message.id}`,
        deviceId,
        requestedState: data.state,
        actualState: data.state,
        source,
        status: 'executed',
        requestedAt: happenedAt,
        acknowledgedAt: happenedAt,
      })
      .onConflictDoNothing()
      .returning({ id: relayCommands.commandId });

    if (inserted.length === 0) return 'duplicate';
  }

  await applyRelayState(tx, deviceId, data.state, at);
  await applyStatus(tx, deviceId, 'online', at);

  return 'stored';
}

async function ingestStatus(
  tx: Executor,
  deviceId: string,
  message: MqttMessage,
): Promise<IngestResult> {
  const status = message.payload.trim().toLowerCase();
  if (status !== 'online' && status !== 'offline') return 'invalid';

  await ensureDevice(tx, deviceId, message.receivedAt);
  await applyStatus(tx, deviceId, status, message.receivedAt);

  return 'stored';
}

async function ingestRfid(
  tx: Executor,
  deviceId: string,
  message: MqttMessage,
): Promise<IngestResult> {
  const data = parseJson(rfidSchema, message.payload);
  if (!data) return 'invalid';

  const inserted = await tx
    .insert(rfidEvents)
    .values({
      mqttMessageId: message.id,
      deviceId,
      uid: data.uid,
      recognized: data.recognized,
      receivedAt: message.receivedAt,
    })
    .onConflictDoNothing()
    .returning({ id: rfidEvents.id });

  if (inserted.length === 0) return 'duplicate';

  await ensureDevice(tx, deviceId, message.receivedAt);
  await applyStatus(tx, deviceId, 'online', message.receivedAt);

  return 'stored';
}

const handlers = {
  pzem: ingestTelemetry,
  'relay/state': ingestRelayState,
  status: ingestStatus,
  rfid: ingestRfid,
} satisfies Record<TopicKind, unknown>;

/** Throws only on database failure, which the webhook answers with 503 so EMQX retries. */
export async function ingestMessage(
  db: Db,
  message: MqttMessage,
): Promise<IngestResult> {
  const topic = parseTopic(message.topic);

  if (!topic || !isDeviceInScope(topic.deviceId)) return 'ignored';

  return db.transaction((tx) =>
    handlers[topic.kind](tx, topic.deviceId, message),
  );
}
