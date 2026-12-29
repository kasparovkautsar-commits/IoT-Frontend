import { getDb } from '@/lib/server/db/client';
import { HttpError, parseDateParam, protectedRoute } from '@/lib/server/http';
import { countEventsSince } from '@/lib/server/services/rfid';

export const GET = protectedRoute(async (request) => {
  const from = parseDateParam(request, 'from');
  if (!from) throw new HttpError(400, 'Parameter from wajib diisi.');

  return Response.json({ count: await countEventsSince(getDb(), from) });
});
