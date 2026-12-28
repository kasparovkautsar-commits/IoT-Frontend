// SPIKE: publishes relay commands and the RFID whitelist through the EMQX REST API.
// This moves physical hardware, so it stays behind its own secret.
// See docs/EMQX_SPIKE_PLAN.md. Delete once the spike is finished.
import { randomUUID } from 'node:crypto';

import { publishMqtt } from '@/lib/server/emqx';
import { secretMatches } from '@/lib/server/secret';

const DEVICE_ID = /^[A-Za-z0-9_-]{1,64}$/;

// Same rules as the firmware's parseWhitelistJson(): one bad UID makes the device reject the
// whole list, so never publish one.
const CARD_UID = /^(?:[0-9A-F]{8}|[0-9A-F]{14}|[0-9A-F]{20})$/;
const MAX_CARDS = 100;

function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
  if (
    !secretMatches(
      request.headers.get('x-spike-secret'),
      process.env.SPIKE_RELAY_SECRET,
    )
  ) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    deviceId?: unknown;
    state?: unknown;
    cards?: unknown;
  } | null;

  if (!body) return badRequest('body harus JSON');

  let topic: string;
  let payload: unknown;
  let retain = false;
  let commandId: string | null = null;

  if (body.cards !== undefined) {
    const { cards } = body;

    if (
      !Array.isArray(cards) ||
      cards.length > MAX_CARDS ||
      !cards.every((uid) => typeof uid === 'string' && CARD_UID.test(uid))
    ) {
      return badRequest('cards harus maksimal 100 UID hex 8/14/20 karakter');
    }

    topic = 'rfid/cards';
    payload = cards;
    retain = true;
  } else {
    const { deviceId, state } = body;

    if (typeof deviceId !== 'string' || !DEVICE_ID.test(deviceId)) {
      return badRequest('deviceId tidak valid');
    }

    if (typeof state !== 'boolean') {
      return badRequest('state harus boolean');
    }

    commandId = randomUUID();
    topic = `${deviceId}/relay/set`;
    payload = {
      commandId,
      state: state ? 'ON' : 'OFF',
      source: 'dashboard',
      issuedAt: new Date().toISOString(),
    };
  }

  const startedAt = Date.now();

  try {
    const result = await publishMqtt(topic, payload, { retain });
    const publishMs = Date.now() - startedAt;

    console.log(
      JSON.stringify({ spike: 'publish', topic, commandId, publishMs, ...result }),
    );

    return Response.json({ topic, commandId, publishMs, ...result });
  } catch (error) {
    console.error(
      JSON.stringify({
        spike: 'publish-error',
        topic,
        commandId,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return Response.json({ error: 'publish gagal', commandId }, { status: 502 });
  }
}
