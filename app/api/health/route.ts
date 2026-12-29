import { sql } from 'drizzle-orm';
import { connection } from 'next/server';

import { getDb } from '@/lib/server/db/client';
import { isEmqxReachable } from '@/lib/server/emqx';
import { latestDeviceContact, OFFLINE_AFTER_MS } from '@/lib/server/services/devices';
import type { HealthResponse } from '@/type/api';

async function checkPostgres() {
  try {
    const db = getDb();
    const [pool] = (await db.execute(sql`
      select
        (select count(*)::int from pg_stat_activity where datname = current_database()) as active,
        (select setting::int from pg_settings where name = 'max_connections') as max
    `)) as unknown as { active: number; max: number }[];

    return {
      pool: { activeConnections: pool.active, maxConnections: pool.max },
      lastContact: await latestDeviceContact(db),
    };
  } catch (error) {
    console.error('health: Postgres gagal', error);
    return null;
  }
}

// Always 200 when the app itself answers: the body carries the dependency status, so the
// dashboard can show "degraded" instead of treating it as a failed request.
export async function GET() {
  await connection();

  const postgres = await checkPostgres();
  const heardRecently =
    postgres?.lastContact != null &&
    Date.now() - postgres.lastContact.getTime() < OFFLINE_AFTER_MS;
  const mqttUp = heardRecently || (await isEmqxReachable());

  const body: HealthResponse = {
    status: postgres && mqttUp ? 'ok' : 'degraded',
    application: 'miota-dashboard',
    timestamp: new Date().toISOString(),
    dependencies: {
      postgres: postgres ? 'up' : 'down',
      mqtt: mqttUp ? 'up' : 'down',
    },
    postgresPool: postgres?.pool ?? null,
  };

  return Response.json(body);
}
