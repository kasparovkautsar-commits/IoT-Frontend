import { z } from 'zod';

import { getDb } from '@/lib/server/db/client';
import { HttpError, protectedRoute, readJson } from '@/lib/server/http';
import { deleteCard, updateCard } from '@/lib/server/services/rfid';

const bodySchema = z
  .object({
    isActive: z.boolean().optional(),
    label: z.string().trim().max(100).optional(),
  })
  .refine((body) => body.isActive !== undefined || body.label !== undefined);

export const PATCH = protectedRoute<{ uid: string }>(
  async (request, { uid }) => {
    const body = bodySchema.safeParse(await readJson(request));
    if (!body.success) throw new HttpError(400, 'isActive atau label wajib diisi.');

    return Response.json({ synced: await updateCard(getDb(), uid, body.data) });
  },
);

export const DELETE = protectedRoute<{ uid: string }>(
  async (_request, { uid }) =>
    Response.json({ synced: await deleteCard(getDb(), uid) }),
);
