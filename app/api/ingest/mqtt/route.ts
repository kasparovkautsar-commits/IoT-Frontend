import { z } from 'zod';

import { getDb } from '@/lib/server/db/client';
import { secretMatches } from '@/lib/server/secret';
import { ingestMessage } from '@/lib/server/services/ingest';

// Body template of the EMQX HTTP action. The payload is base64 because {id}/status is plain
// text and would break the surrounding JSON.
const envelopeSchema = z.object({
  id: z.string().min(1).max(128),
  topic: z.string().min(1).max(512),
  receivedAt: z.number().int().positive(),
  payloadB64: z.string(),
});

// EMQX retries 503 but drops the message on 500, so only temporary failures answer 503. Messages
// that can never succeed answer 200, otherwise they would be redelivered for nothing.
export async function POST(request: Request) {
  if (
    !secretMatches(
      request.headers.get('x-webhook-secret'),
      process.env.WEBHOOK_SECRET,
    )
  ) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const envelope = envelopeSchema.safeParse(
    await request.json().catch(() => null),
  );

  if (!envelope.success) {
    console.warn('ingest: envelope tidak valid', envelope.error.issues);
    return Response.json({ result: 'invalid' });
  }

  const { id, topic, receivedAt, payloadB64 } = envelope.data;

  try {
    const result = await ingestMessage(getDb(), {
      id,
      topic,
      receivedAt: new Date(receivedAt),
      payload: Buffer.from(payloadB64, 'base64').toString('utf8'),
    });

    if (result === 'invalid') {
      console.warn('ingest: payload tidak valid', { id, topic });
    }

    return Response.json({ result });
  } catch (error) {
    console.error('ingest: gagal menyimpan', { id, topic }, error);
    return Response.json({ result: 'retry' }, { status: 503 });
  }
}
