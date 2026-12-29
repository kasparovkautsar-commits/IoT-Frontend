// EMQX Cloud REST publish client. Server-only: reads the App Secret, never import from a
// client component.
// Contract: https://docs.emqx.com/en/cloud/latest/api/publish_v5.html

const PUBLISH_TIMEOUT_MS = 10_000;

export type PublishResult =
  // The broker accepted the message. This does NOT mean the device acted on it.
  | { outcome: 'accepted'; messageId: string | null }
  | { outcome: 'no-subscribers' };

interface PublishOptions {
  retain?: boolean;
}

function readConfig() {
  const url = process.env.EMQX_API_URL;
  const appId = process.env.EMQX_APP_ID;
  const appSecret = process.env.EMQX_APP_SECRET;

  if (!url || !appId || !appSecret) {
    throw new Error(
      'EMQX_API_URL, EMQX_APP_ID, dan EMQX_APP_SECRET wajib diisi.',
    );
  }

  return {
    baseUrl: url.trim().replace(/\/+$/, ''),
    authorization: `Basic ${Buffer.from(`${appId}:${appSecret}`).toString('base64')}`,
  };
}

export async function publishMqtt(
  topic: string,
  payload: unknown,
  { retain = false }: PublishOptions = {},
): Promise<PublishResult> {
  const { baseUrl, authorization } = readConfig();

  const res = await fetch(`${baseUrl}/publish`, {
    method: 'POST',
    headers: {
      Authorization: authorization,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      topic,
      payload: JSON.stringify(payload),
      // The firmware subscribes at QoS 0, so a higher QoS would be downgraded on delivery.
      qos: 0,
      retain,
    }),
    signal: AbortSignal.timeout(PUBLISH_TIMEOUT_MS),
  });

  if (res.status === 202) return { outcome: 'no-subscribers' };

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw new Error(`EMQX publish gagal (${res.status}): ${detail}`);
  }

  const body = (await res.json().catch(() => null)) as { id?: string } | null;

  return { outcome: 'accepted', messageId: body?.id ?? null };
}

const HEALTH_CACHE_MS = 60_000;
let cachedHealth: { reachable: boolean; checkedAt: number } | null = null;

// EMQX Serverless blocks the node/metrics endpoints; the subscription list is the cheapest
// authenticated call it allows.
export async function isEmqxReachable(): Promise<boolean> {
  if (cachedHealth && Date.now() - cachedHealth.checkedAt < HEALTH_CACHE_MS) {
    return cachedHealth.reachable;
  }

  let reachable = false;

  try {
    const { baseUrl, authorization } = readConfig();
    const res = await fetch(`${baseUrl}/subscriptions?limit=1`, {
      headers: { Authorization: authorization },
      signal: AbortSignal.timeout(3_000),
    });
    reachable = res.ok;
  } catch {
    reachable = false;
  }

  cachedHealth = { reachable, checkedAt: Date.now() };

  return reachable;
}
