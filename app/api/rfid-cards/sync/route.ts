import { getDb } from '@/lib/server/db/client';
import { protectedRoute } from '@/lib/server/http';
import { isWhitelistSynced, syncWhitelist } from '@/lib/server/services/rfid';

export const GET = protectedRoute(async () =>
  Response.json({ synced: await isWhitelistSynced(getDb()) }),
);

export const POST = protectedRoute(async () =>
  Response.json({ synced: await syncWhitelist(getDb()) }),
);
