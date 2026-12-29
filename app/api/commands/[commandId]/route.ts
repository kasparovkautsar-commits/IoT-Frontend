import { getDb } from '@/lib/server/db/client';
import { HttpError, protectedRoute } from '@/lib/server/http';
import { getRelayCommand } from '@/lib/server/services/relay';

export const GET = protectedRoute<{ commandId: string }>(
  async (_request, { commandId }) => {
    const command = await getRelayCommand(getDb(), commandId);
    if (!command) throw new HttpError(404, 'Perintah tidak ditemukan.');

    return Response.json(command);
  },
);
