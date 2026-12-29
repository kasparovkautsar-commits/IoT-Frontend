import { createHash } from 'node:crypto';

import { and, count, eq, gte, lt } from 'drizzle-orm';

import type { Db } from '@/lib/server/db/client';
import { loginAttempts } from '@/lib/server/db/schema';

const WINDOW_MS = 15 * 60_000;
const MAX_FAILURES = 5;
const KEEP_MS = 24 * 60 * 60_000;

function hashIp(ip: string) {
  return createHash('sha256').update(ip).digest('hex');
}

export async function isLoginBlocked(db: Db, ip: string) {
  const [{ total }] = await db
    .select({ total: count() })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.ipHash, hashIp(ip)),
        gte(loginAttempts.attemptedAt, new Date(Date.now() - WINDOW_MS)),
      ),
    );

  return total >= MAX_FAILURES;
}

export async function recordFailedLogin(db: Db, ip: string) {
  await db.insert(loginAttempts).values({ ipHash: hashIp(ip) });
  await db
    .delete(loginAttempts)
    .where(lt(loginAttempts.attemptedAt, new Date(Date.now() - KEEP_MS)));
}

export async function clearFailedLogins(db: Db, ip: string) {
  await db.delete(loginAttempts).where(eq(loginAttempts.ipHash, hashIp(ip)));
}
