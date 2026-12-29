import { and, asc, desc, eq, gte, lte, max } from 'drizzle-orm';

import type { Db } from '@/lib/server/db/client';
import { deviceCurrentState, devices, telemetry } from '@/lib/server/db/schema';
import type {
  DeviceConnectionStatus,
  DeviceState,
  DeviceSummary,
  TelemetryRecord,
} from '@/type/api';

/** Telemetry arrives every 60 s, so this tolerates two missed messages. */
export const OFFLINE_AFTER_MS = 165_000;

// Derived when read: a device that loses power may never get its last will delivered.
export function effectiveStatus(
  status: string | null,
  lastSeen: Date | null,
  now = Date.now(),
): DeviceConnectionStatus {
  if (status === 'online') {
    return lastSeen && now - lastSeen.getTime() <= OFFLINE_AFTER_MS
      ? 'online'
      : 'offline';
  }

  return status === 'offline' ? 'offline' : 'unknown';
}

export async function listDevices(db: Db): Promise<DeviceSummary[]> {
  const rows = await db
    .select({
      deviceId: devices.deviceId,
      name: devices.name,
      location: devices.location,
      updatedAt: devices.updatedAt,
      status: deviceCurrentState.status,
      lastSeen: deviceCurrentState.lastSeen,
    })
    .from(devices)
    .leftJoin(deviceCurrentState, eq(deviceCurrentState.deviceId, devices.deviceId))
    .orderBy(asc(devices.deviceId));

  return rows.map((row) => ({
    deviceId: row.deviceId,
    name: row.name,
    location: row.location,
    status: effectiveStatus(row.status, row.lastSeen),
    lastSeen: row.lastSeen?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getDeviceState(
  db: Db,
  deviceId: string,
): Promise<DeviceState | null> {
  const [row] = await db
    .select()
    .from(deviceCurrentState)
    .where(eq(deviceCurrentState.deviceId, deviceId))
    .limit(1);

  if (!row) return null;

  return {
    deviceId: row.deviceId,
    status: effectiveStatus(row.status, row.lastSeen),
    voltageB: row.voltageB,
    currentB: row.currentB,
    powerB: row.powerB,
    energyB: row.energyB,
    frequencyB: row.frequencyB,
    relayState: row.relayState,
    lastSeen: row.lastSeen?.toISOString() ?? null,
  };
}

export async function listTelemetry(
  db: Db,
  deviceId: string,
  range: { from: Date | null; to: Date | null; limit: number },
): Promise<TelemetryRecord[]> {
  const rows = await db
    .select()
    .from(telemetry)
    .where(
      and(
        eq(telemetry.deviceId, deviceId),
        range.from ? gte(telemetry.receivedAt, range.from) : undefined,
        range.to ? lte(telemetry.receivedAt, range.to) : undefined,
      ),
    )
    .orderBy(desc(telemetry.receivedAt))
    .limit(range.limit);

  return rows.map((row) => ({
    id: row.id,
    deviceId: row.deviceId,
    voltageB: row.voltageB,
    currentB: row.currentB,
    powerB: row.powerB,
    energyB: row.energyB,
    frequencyB: row.frequencyB,
    deviceTimestamp: row.deviceTimestamp?.toISOString() ?? null,
    receivedAt: row.receivedAt.toISOString(),
  }));
}

export async function latestDeviceContact(db: Db): Promise<Date | null> {
  const [row] = await db
    .select({ lastSeen: max(deviceCurrentState.lastSeen) })
    .from(deviceCurrentState);

  return row?.lastSeen ?? null;
}
