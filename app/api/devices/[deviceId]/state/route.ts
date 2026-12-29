import { getDb } from '@/lib/server/db/client';
import { assertDeviceId, HttpError, protectedRoute } from '@/lib/server/http';
import { getDeviceState } from '@/lib/server/services/devices';

export const GET = protectedRoute<{ deviceId: string }>(
  async (_request, { deviceId }) => {
    assertDeviceId(deviceId);

    const state = await getDeviceState(getDb(), deviceId);
    if (!state) {
      throw new HttpError(404, `Device '${deviceId}' belum pernah mengirim data.`);
    }

    return Response.json(state);
  },
);
