import { getDb } from '@/lib/server/db/client';
import { assertDeviceId, parseLimit, protectedRoute } from '@/lib/server/http';
import { listRelayCommands } from '@/lib/server/services/relay';

export const GET = protectedRoute<{ deviceId: string }>(
  async (request, { deviceId }) => {
    assertDeviceId(deviceId);

    return Response.json(
      await listRelayCommands(getDb(), deviceId, parseLimit(request, 20, 100)),
    );
  },
);
