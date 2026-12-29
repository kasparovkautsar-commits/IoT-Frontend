import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from './schema';

// Driver-agnostic so tests can pass an in-memory PGlite database.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

let instance: Db | null = null;

// One connection per warm function instance, reused across requests. `prepare: false` is required
// by Supabase's transaction pooler (port 6543).
export function getDb(): Db {
  if (!instance) {
    const url = process.env.DATABASE_URL;

    if (!url) {
      throw new Error('DATABASE_URL belum diisi.');
    }

    const sql = postgres(url, {
      prepare: false,
      max: 1,
      idle_timeout: 20,
      connect_timeout: 5,
    });

    instance = drizzle(sql, { schema }) as unknown as Db;
  }

  return instance;
}
