import { asc, count, desc, eq, gte, sql } from 'drizzle-orm';

import { MAX_ACTIVE_CARDS, normalizeUid, UID_FORMAT_MESSAGE } from '@/lib/rfidUid';
import type { Db } from '@/lib/server/db/client';
import { rfidCards, rfidEvents, whitelistSync } from '@/lib/server/db/schema';
import { publishMqtt } from '@/lib/server/emqx';
import { HttpError } from '@/lib/server/http';
import { whitelistTopic } from '@/lib/server/scope';
import type { RfidCard, RfidEvent } from '@/type/api';

const SYNC_ROW = 'whitelist';

type Reader = Pick<Db, 'select'>;

function requireUid(raw: string) {
  const uid = normalizeUid(raw);
  if (!uid) throw new HttpError(400, UID_FORMAT_MESSAGE);

  return uid;
}

async function activeUids(db: Reader) {
  const rows = await db
    .select({ uid: rfidCards.uid })
    .from(rfidCards)
    .where(eq(rfidCards.isActive, true))
    .orderBy(asc(rfidCards.uid));

  return rows.map((row) => row.uid);
}

async function assertCapacity(db: Reader) {
  const [{ total }] = await db
    .select({ total: count() })
    .from(rfidCards)
    .where(eq(rfidCards.isActive, true));

  if (total > MAX_ACTIVE_CARDS) {
    throw new HttpError(
      409,
      `Maksimal ${MAX_ACTIVE_CARDS} kartu aktif. Nonaktifkan kartu lain lebih dulu.`,
    );
  }
}

async function recordSync(db: Pick<Db, 'insert'>, synced: boolean) {
  const updatedAt = new Date();

  await db
    .insert(whitelistSync)
    .values({ id: SYNC_ROW, synced, updatedAt })
    .onConflictDoUpdate({
      target: whitelistSync.id,
      set: { synced, updatedAt },
    });
}

/** Publishes the full active list, retained so an offline device gets it on reconnect. */
export async function syncWhitelist(db: Db): Promise<boolean> {
  return db.transaction(async (tx) => {
    // Serialises concurrent changes: otherwise an older list could be published last and
    // bring a revoked card back.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${SYNC_ROW}))`);

    let synced = true;

    try {
      await publishMqtt(whitelistTopic(), await activeUids(tx), { retain: true });
    } catch (error) {
      console.error('Whitelist RFID gagal dikirim', error);
      synced = false;
    }

    await recordSync(tx, synced);

    return synced;
  });
}

export async function isWhitelistSynced(db: Db) {
  const [row] = await db
    .select({ synced: whitelistSync.synced })
    .from(whitelistSync)
    .where(eq(whitelistSync.id, SYNC_ROW))
    .limit(1);

  return row?.synced ?? true;
}

export async function listCards(db: Db): Promise<RfidCard[]> {
  const rows = await db.select().from(rfidCards).orderBy(asc(rfidCards.createdAt));

  return rows.map((row) => ({
    uid: row.uid,
    label: row.label,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

// Each change commits together with "not synced yet", so a crash before publishing still
// leaves the warning visible.
export async function addCard(db: Db, rawUid: string, label: string | null) {
  const uid = requireUid(rawUid);

  await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(rfidCards)
      .values({ uid, label })
      .onConflictDoNothing()
      .returning({ uid: rfidCards.uid });

    if (inserted.length === 0) {
      throw new HttpError(409, `Kartu ${uid} sudah terdaftar.`);
    }

    await assertCapacity(tx);
    await recordSync(tx, false);
  });

  return syncWhitelist(db);
}

export async function updateCard(
  db: Db,
  rawUid: string,
  changes: { isActive?: boolean; label?: string | null },
) {
  const uid = requireUid(rawUid);

  await db.transaction(async (tx) => {
    const updated = await tx
      .update(rfidCards)
      .set({ ...changes, updatedAt: new Date() })
      .where(eq(rfidCards.uid, uid))
      .returning({ uid: rfidCards.uid });

    if (updated.length === 0) {
      throw new HttpError(404, `Kartu ${uid} tidak ditemukan.`);
    }

    if (changes.isActive) await assertCapacity(tx);
    await recordSync(tx, false);
  });

  return syncWhitelist(db);
}

export async function deleteCard(db: Db, rawUid: string) {
  const uid = requireUid(rawUid);

  await db.transaction(async (tx) => {
    const deleted = await tx
      .delete(rfidCards)
      .where(eq(rfidCards.uid, uid))
      .returning({ uid: rfidCards.uid });

    if (deleted.length === 0) {
      throw new HttpError(404, `Kartu ${uid} tidak ditemukan.`);
    }

    await recordSync(tx, false);
  });

  return syncWhitelist(db);
}

export async function listEvents(db: Db, limit: number): Promise<RfidEvent[]> {
  const rows = await db
    .select()
    .from(rfidEvents)
    .orderBy(desc(rfidEvents.receivedAt))
    .limit(limit);

  return rows.map((row) => ({
    id: row.id,
    deviceId: row.deviceId,
    uid: row.uid,
    recognized: row.recognized,
    scannedAt: null,
    receivedAt: row.receivedAt.toISOString(),
  }));
}

export async function countEventsSince(db: Db, since: Date) {
  const [{ total }] = await db
    .select({ total: count() })
    .from(rfidEvents)
    .where(gte(rfidEvents.receivedAt, since));

  return total;
}
