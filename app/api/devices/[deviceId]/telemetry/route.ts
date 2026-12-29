import { getDb } from '@/lib/server/db/client';
import {
  assertDeviceId,
  parseDateParam,
  parseLimit,
  protectedRoute,
} from '@/lib/server/http';
import { listTelemetry } from '@/lib/server/services/devices';

export const GET = protectedRoute<{ deviceId: string }>(
  async (request, { deviceId }) => {
    assertDeviceId(deviceId);

    return Response.json(
      await listTelemetry(getDb(), deviceId, {
        from: parseDateParam(request, 'from'),
        to: parseDateParam(request, 'to'),
        limit: parseLimit(request, 100, 1000),
      }),
    );
  },
);
