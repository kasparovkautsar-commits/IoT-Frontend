import { readSession } from '@/lib/server/auth';
import { HttpError, route } from '@/lib/server/http';

export const GET = route(async (request) => {
  const session = await readSession(request);
  if (!session) throw new HttpError(401, 'Belum login.');

  return Response.json(session);
});
