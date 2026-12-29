import { readdirSync } from 'node:fs';
import path from 'node:path';

import { hashSync } from 'bcryptjs';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSessionToken, SESSION_COOKIE } from '@/lib/server/auth';
import type { Db } from '@/lib/server/db/client';
import { relayCommands } from '@/lib/server/db/schema';
import { publishMqtt } from '@/lib/server/emqx';
import { ingestMessage } from '@/lib/server/services/ingest';

import { createTestDb, message, reading } from './helpers';

const holder = vi.hoisted(() => ({ db: null as unknown }));

vi.mock('@/lib/server/db/client', () => ({
  getDb: () => {
    if (!holder.db) throw new Error('database mati');
    return holder.db;
  },
}));
vi.mock('@/lib/server/emqx', () => ({ publishMqtt: vi.fn(), isEmqxReachable: vi.fn() }));

const publish = vi.mocked(publishMqtt);
let db: Db;
let close: () => Promise<void>;
let cookie: string;

beforeEach(async () => {
  vi.stubEnv('AUTH_USERNAME', 'operator');
  vi.stubEnv(
    'AUTH_PASSWORD_HASH_B64',
    Buffer.from(hashSync('rahasia-uji', 4)).toString('base64'),
  );
  vi.stubEnv('AUTH_SESSION_SECRET', 'x'.repeat(48));
  vi.stubEnv('WEBHOOK_SECRET', 'hook');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});

  ({ db, close } = await createTestDb());
  holder.db = db;
  cookie = `${SESSION_COOKIE}=${await createSessionToken('operator')}`;
  publish.mockReset().mockResolvedValue({ outcome: 'accepted', messageId: 'm' });
});
afterEach(() => close());

type RouteModule = Record<
  string,
  (request: NextRequest, context: { params: Promise<Record<string, string>> }) => Promise<Response>
>;

const modules = import.meta.glob('../app/api/**/route.ts');

async function call(
  method: string,
  route: string,
  options: {
    params?: Record<string, string>;
    body?: unknown;
    headers?: Record<string, string>;
    query?: string;
    anonymous?: boolean;
  } = {},
) {
  const mod = (await modules[`../app/api/${route}/route.ts`]()) as RouteModule;
  const request = new NextRequest(`http://localhost/api/${route}${options.query ?? ''}`, {
    method,
    headers: {
      host: 'localhost',
      ...(options.anonymous ? {} : { cookie }),
      ...options.headers,
    },
    ...(options.body !== undefined && { body: JSON.stringify(options.body) }),
  });
  const res = await mod[method](request, { params: Promise.resolve(options.params ?? {}) });
  const text = await res.text();

  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}

describe('access control', () => {
  const PUBLIC = new Set(['health', 'ingest/mqtt', 'auth/login', 'auth/logout', 'auth/session']);
  const root = path.resolve('app/api');
  const routes = (readdirSync(root, { recursive: true }) as string[])
    .filter((file) => file.endsWith('route.ts'))
    .map((file) => path.dirname(file).replaceAll('\\', '/'))
    .filter((name) => !PUBLIC.has(name));

  it('covers every protected route', () => expect(routes.length).toBeGreaterThanOrEqual(10));

  it.each(routes)('%s rejects requests without a session', async (name) => {
    const mod = (await modules[`../app/api/${name}/route.ts`]()) as RouteModule;

    for (const method of Object.keys(mod)) {
      const params = { deviceId: 'sim1', commandId: 'x', uid: '04A1B2C3' };
      const res = await call(method, name, { anonymous: true, params, ...(method !== 'GET' && { body: {} }) });
      expect(res.status, `${method} ${name}`).toBe(401);
    }
  });

  it('rejects a session signed before the password changed', async () => {
    vi.stubEnv('AUTH_PASSWORD_HASH_B64', Buffer.from(hashSync('baru', 4)).toString('base64'));
    expect((await call('GET', 'devices')).status).toBe(401);
  });

  it('rejects writes from another origin', async () => {
    const res = await call('POST', 'devices/[deviceId]/relay', {
      params: { deviceId: 'sim1' },
      body: { state: true },
      headers: { origin: 'https://evil.example' },
    });
    expect(res.status).toBe(403);
    expect(publish).not.toHaveBeenCalled();
  });
});

describe('login', () => {
  const login = (password: string, ip = '1.1.1.1') =>
    call('POST', 'auth/login', {
      anonymous: true,
      body: { username: 'operator', password },
      headers: { 'x-forwarded-for': ip },
    });

  it('sets an httpOnly cookie and never returns the token', async () => {
    const res = await login('rahasia-uji');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ username: 'operator' });
    expect(res.headers.get('set-cookie')).toMatch(/HttpOnly/i);
    expect(res.headers.get('set-cookie')).toMatch(/SameSite=lax/i);
  });

  it('blocks an address after five failures, others keep working', async () => {
    for (let i = 0; i < 5; i += 1) expect((await login('salah')).status).toBe(401);

    expect((await login('rahasia-uji')).status).toBe(429);
    expect((await login('rahasia-uji', '2.2.2.2')).status).toBe(200);
  });
});

describe('webhook', () => {
  const send = (body: unknown, secret = 'hook') =>
    call('POST', 'ingest/mqtt', {
      anonymous: true,
      body,
      headers: { 'x-webhook-secret': secret },
    });
  const envelope = {
    id: 'E1',
    topic: 'sim1/pzem',
    receivedAt: Date.now(),
    payloadB64: Buffer.from(JSON.stringify(reading)).toString('base64'),
  };

  it('stores a message', async () => {
    expect(await send(envelope)).toMatchObject({ status: 200, body: { result: 'stored' } });
    expect((await send(envelope)).body).toEqual({ result: 'duplicate' });
  });

  it('rejects a wrong secret, and any secret when none is configured', async () => {
    expect((await send(envelope, 'salah')).status).toBe(401);
    vi.stubEnv('WEBHOOK_SECRET', '');
    expect((await send(envelope, '')).status).toBe(401);
  });

  it('answers 503 when the database is down so EMQX retries', async () => {
    holder.db = null;
    expect((await send(envelope)).status).toBe(503);
  });

  it('acknowledges messages that can never be stored', async () => {
    expect(await send({ id: 'x' })).toMatchObject({ status: 200, body: { result: 'invalid' } });
  });
});

describe('relay', () => {
  const press = (deviceId = 'sim1') =>
    call('POST', 'devices/[deviceId]/relay', { params: { deviceId }, body: { state: true } });
  const command = (commandId: string) =>
    call('GET', 'commands/[commandId]', { params: { commandId } });

  it('sends the command', async () => {
    const res = await press();
    expect(res).toMatchObject({ status: 202, body: { status: 'sent', requestedState: true } });
    expect(publish).toHaveBeenCalledWith(
      'sim1/relay/set',
      expect.objectContaining({ state: 'ON', commandId: res.body.commandId }),
    );
  });

  it('keeps "executed" when the device confirms before the publish call returns', async () => {
    publish.mockImplementation(async (_topic, payload) => {
      const { commandId } = payload as { commandId: string };
      await ingestMessage(db, message('sim1/relay/state', { commandId, state: 'ON' }));
      return { outcome: 'accepted', messageId: 'm' };
    });

    const { body } = await press();
    expect((await command(body.commandId)).body.status).toBe('executed');
  });

  it('fails at once when the device is not connected', async () => {
    publish.mockResolvedValue({ outcome: 'no-subscribers' });
    const { body } = await press();
    expect(body.status).toBe('failed');
    expect((await command(body.commandId)).body.errorMessage).toBe('Perangkat tidak terhubung.');
  });

  it('refuses real devices outside production', async () => {
    expect((await press('terminal1')).status).toBe(403);
    expect(publish).not.toHaveBeenCalled();
    expect(await db.select().from(relayCommands)).toHaveLength(0);
  });
});

describe('rfid cards', () => {
  const add = (uid: string) => call('POST', 'rfid-cards', { body: { uid, label: 'Uji' } });
  const patch = (uid: string, body: unknown) =>
    call('PATCH', 'rfid-cards/[uid]', { params: { uid }, body });

  it('normalises, publishes and lists a card', async () => {
    expect(await add('04:a1:b2:c3')).toMatchObject({ status: 201, body: { synced: true } });
    expect(publish).toHaveBeenLastCalledWith('dev/rfid/cards', ['04A1B2C3'], { retain: true });
    expect((await add('04A1B2C3')).status).toBe(409);
  });

  it.each(['TEST1234', '04A1B2', ''])('rejects UID "%s" the firmware would refuse', async (uid) => {
    expect((await add(uid)).status).toBe(400);
    expect(publish).not.toHaveBeenCalled();
  });

  it('removes a deactivated card from the published list', async () => {
    await add('04A1B2C3');
    await patch('04A1B2C3', { isActive: false });
    expect(publish).toHaveBeenLastCalledWith('dev/rfid/cards', [], { retain: true });
  });

  it('allows at most 100 active cards', async () => {
    const uid = (n: number) => n.toString(16).toUpperCase().padStart(8, '0');
    for (let i = 1; i <= 100; i += 1) await add(uid(i));

    expect((await add(uid(101))).status).toBe(409);
    expect((await call('GET', 'rfid-cards')).body).toHaveLength(100);
  });

  it('remembers that the device still has the old list', async () => {
    publish.mockRejectedValue(new Error('EMQX mati'));
    expect((await add('04A1B2C3')).body).toEqual({ synced: false });
    expect((await call('GET', 'rfid-cards/sync')).body).toEqual({ synced: false });

    publish.mockResolvedValue({ outcome: 'accepted', messageId: 'm' });
    expect((await call('POST', 'rfid-cards/sync')).body).toEqual({ synced: true });
  });
});

describe('reads', () => {
  it('returns 404 for a device that never reported', async () => {
    const res = await call('GET', 'devices/[deviceId]/state', { params: { deviceId: 'sim9' } });
    expect(res).toMatchObject({ status: 404, body: { status: 404 } });
  });

  it('honours the telemetry limit', async () => {
    for (let i = 0; i < 3; i += 1) await ingestMessage(db, message('sim1/pzem', reading));
    const res = await call('GET', 'devices/[deviceId]/telemetry', {
      params: { deviceId: 'sim1' },
      query: '?limit=2',
    });
    expect(res.body).toHaveLength(2);
  });

  it('counts scans since a moment', async () => {
    await ingestMessage(db, message('sim1/rfid', { uid: '04A1B2C3', recognized: true }));
    const from = encodeURIComponent(new Date(Date.now() - 60_000).toISOString());
    expect((await call('GET', 'rfid-events/count', { query: `?from=${from}` })).body).toEqual({ count: 1 });
  });
});
