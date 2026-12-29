import { getDb } from '@/lib/server/db/client';
import { protectedRoute } from '@/lib/server/http';
import { listDevices } from '@/lib/server/services/devices';

export const GET = protectedRoute(async () =>
  Response.json(await listDevices(getDb())),
);
