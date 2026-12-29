import { z } from 'zod';

import { getDb } from '@/lib/server/db/client';
import { HttpError, protectedRoute, readJson } from '@/lib/server/http';
import { addCard, listCards } from '@/lib/server/services/rfid';

const bodySchema = z.object({
  uid: z.string().max(64),
  label: z.string().trim().max(100).optional(),
});

export const GET = protectedRoute(async () =>
  Response.json(await listCards(getDb())),
);

export const POST = protectedRoute(async (request) => {
  const body = bodySchema.safeParse(await readJson(request));
  if (!body.success) throw new HttpError(400, 'uid atau label tidak valid.');

  const synced = await addCard(getDb(), body.data.uid, body.data.label || null);

  return Response.json({ synced }, { status: 201 });
});
