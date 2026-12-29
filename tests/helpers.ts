import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

import type { Db } from '@/lib/server/db/client';
import * as schema from '@/lib/server/db/schema';
import type { MqttMessage } from '@/lib/server/services/ingest';

/** Real Postgres in memory, built from the same migrations that run in production. */
export async function createTestDb() {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: 'drizzle' });

  return { db: db as unknown as Db, close: () => client.close() };
}

let sequence = 0;

export function message(
  topic: string,
  payload: unknown,
  receivedAt = new Date(),
  id = `msg-${(sequence += 1)}`,
): MqttMessage {
  return {
    id,
    topic,
    receivedAt,
    payload: typeof payload === 'string' ? payload : JSON.stringify(payload),
  };
}

export const at = (secondsAgo: number) => new Date(Date.now() - secondsAgo * 1_000);

export const reading = {
  voltageB: 221.5,
  currentB: 1.2,
  powerB: 265.8,
  energyB: 1.234,
  freqB: 50,
  timestamp: '2026-12-28T18:00:00+07:00',
};

export const noReading = {
  voltageB: null,
  currentB: null,
  powerB: null,
  energyB: null,
  freqB: null,
  timestamp: null,
};
