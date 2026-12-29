import { getDb } from '@/lib/server/db/client';
import { parseLimit, protectedRoute } from '@/lib/server/http';
import { listEvents } from '@/lib/server/services/rfid';

export const GET = protectedRoute(async (request) =>
  Response.json(await listEvents(getDb(), parseLimit(request, 50, 200))),
);
