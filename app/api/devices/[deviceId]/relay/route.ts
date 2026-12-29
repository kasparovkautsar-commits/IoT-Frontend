import { z } from 'zod';

import { getDb } from '@/lib/server/db/client';
import {
  assertDeviceId,
  HttpError,
  protectedRoute,
  readJson,
} from '@/lib/server/http';
import { sendRelayCommand } from '@/lib/server/services/relay';

const bodySchema = z.object({ state: z.boolean() });

// 202: the command reached the broker, not necessarily the relay. Clients poll
// GET /api/commands/{commandId} until it settles.
export const POST = protectedRoute<{ deviceId: string }>(
  async (request, { deviceId }) => {
    assertDeviceId(deviceId);

    const body = bodySchema.safeParse(await readJson(request));
    if (!body.success) throw new HttpError(400, 'state harus berupa boolean.');

    return Response.json(
      await sendRelayCommand(getDb(), deviceId, body.data.state),
      { status: 202 },
    );
  },
);
