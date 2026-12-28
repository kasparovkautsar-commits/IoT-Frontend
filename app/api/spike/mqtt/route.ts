// SPIKE: receives MQTT messages forwarded by the EMQX rule engine and only logs them.
// See docs/EMQX_SPIKE_PLAN.md. Delete once the spike is finished.
import { secretMatches } from '@/lib/server/secret';

interface Envelope {
  id: string;
  topic: string;
  clientid: string;
  receivedAt: number;
  payloadB64: string;
}

interface SpikeFault {
  // Answer 500 until this epoch-ms, to observe whether EMQX retries or drops.
  failUntil?: number;
  delayMs?: number;
}

const MAX_DELAY_MS = 60_000;

function isEnvelope(value: unknown): value is Envelope {
  if (typeof value !== 'object' || value === null) return false;

  const v = value as Record<string, unknown>;

  return (
    typeof v.id === 'string' &&
    v.id.length > 0 &&
    typeof v.topic === 'string' &&
    v.topic.includes('/') &&
    typeof v.clientid === 'string' &&
    typeof v.receivedAt === 'number' &&
    typeof v.payloadB64 === 'string'
  );
}

// {id}/status is plain text, every other topic is JSON.
function decodePayload(payloadB64: string): unknown {
  const text = Buffer.from(payloadB64, 'base64').toString('utf8');

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function readFault(payload: unknown): SpikeFault {
  if (typeof payload !== 'object' || payload === null) return {};

  return (payload as { spikeFault?: SpikeFault }).spikeFault ?? {};
}

export async function POST(request: Request) {
  const arrivedAt = Date.now();

  if (
    !secretMatches(
      request.headers.get('x-webhook-secret'),
      process.env.WEBHOOK_SECRET,
    )
  ) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);

  if (!isEnvelope(body)) {
    console.warn(JSON.stringify({ spike: 'mqtt-invalid' }));
    return Response.json({ error: 'invalid envelope' }, { status: 400 });
  }

  const payload = decodePayload(body.payloadB64);
  const fault = readFault(payload);

  if (fault.delayMs) {
    const delay = Math.min(fault.delayMs, MAX_DELAY_MS);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  const status = fault.failUntil && arrivedAt < fault.failUntil ? 500 : 200;

  // One line per attempt: loss, duplicates (same id) and latency are counted from these.
  console.log(
    JSON.stringify({
      spike: 'mqtt',
      id: body.id,
      topic: body.topic,
      clientid: body.clientid,
      latencyMs: arrivedAt - body.receivedAt,
      status,
      payload,
    }),
  );

  return Response.json({ ok: status === 200 }, { status });
}
