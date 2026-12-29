import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Db } from '@/lib/server/db/client';
import { relayCommands, telemetry } from '@/lib/server/db/schema';
import { getDeviceState, listDevices, listTelemetry } from '@/lib/server/services/devices';
import { ingestMessage, parseTopic } from '@/lib/server/services/ingest';
import { getRelayCommand, listRelayCommands } from '@/lib/server/services/relay';
import { listEvents } from '@/lib/server/services/rfid';

import { at, createTestDb, message, noReading, reading } from './helpers';

let db: Db;
let close: () => Promise<void>;

beforeEach(async () => {
  ({ db, close } = await createTestDb());
});
afterEach(() => close());

const state = () => getDeviceState(db, 'sim1');
const COMMAND = '3fa85f64-5717-4562-b3fc-2c963f66afa6';

async function sentCommand(status = 'sent', requestedAt = at(1)) {
  await db.insert(relayCommands).values({
    commandId: COMMAND,
    deviceId: 'sim1',
    requestedState: true,
    source: 'dashboard',
    status,
    requestedAt,
  });
}

describe('parseTopic', () => {
  it('strips the tenant prefix EMQX adds to last-will messages', () => {
    expect(parseTopic('$tenants/te91619f/sim1/status')).toEqual({
      deviceId: 'sim1',
      kind: 'status',
    });
  });

  it.each(['rfid/cards', 'sim1/relay/set', 'sim1', 'a b/pzem', 'x/sim1/pzem'])(
    'ignores %s',
    (topic) => expect(parseTopic(topic)).toBeNull(),
  );
});

describe('telemetry', () => {
  it('stores the reading and registers the device', async () => {
    expect(await ingestMessage(db, message('sim1/pzem', reading))).toBe('stored');

    expect(await state()).toMatchObject({
      status: 'online',
      voltageB: 221.5,
      frequencyB: 50,
      relayState: null,
    });
    const [row] = await listTelemetry(db, 'sim1', { from: null, to: null, limit: 10 });
    expect(row.deviceTimestamp).toBe('2026-12-28T11:00:00.000Z');
    expect(await listDevices(db)).toHaveLength(1);
  });

  it('keeps nulls when the relay is off', async () => {
    await ingestMessage(db, message('sim1/pzem', noReading));
    expect(await state()).toMatchObject({ voltageB: null, status: 'online' });
  });

  it('ignores a redelivered message', async () => {
    const first = message('sim1/pzem', reading);
    await ingestMessage(db, first);

    expect(await ingestMessage(db, first)).toBe('duplicate');
    expect(await db.select().from(telemetry)).toHaveLength(1);
  });

  it('does not let an older message overwrite the current state', async () => {
    await ingestMessage(db, message('sim1/pzem', { ...reading, voltageB: 230 }, at(1)));
    await ingestMessage(db, message('sim1/pzem', { ...reading, voltageB: 210 }, at(60)));

    expect((await state())?.voltageB).toBe(230);
    expect(await db.select().from(telemetry)).toHaveLength(2);
  });

  it('heals a lost relay/state webhook', async () => {
    await sentCommand();
    await ingestMessage(
      db,
      message('sim1/pzem', { ...reading, relayState: 'ON', lastCommandId: COMMAND }),
    );

    expect((await state())?.relayState).toBe(true);
    expect(await getRelayCommand(db, COMMAND)).toMatchObject({
      status: 'executed',
      actualState: true,
    });
  });
});

describe('relay/state', () => {
  it('confirms a dashboard command', async () => {
    await sentCommand();
    await ingestMessage(
      db,
      message('sim1/relay/state', { commandId: COMMAND, state: 'ON', source: 'dashboard' }),
    );

    expect(await getRelayCommand(db, COMMAND)).toMatchObject({
      status: 'executed',
      actualState: true,
    });
    expect((await state())?.relayState).toBe(true);
  });

  it('accepts a confirmation that arrives after the timeout', async () => {
    await sentCommand('sent', at(120));
    expect((await getRelayCommand(db, COMMAND))?.status).toBe('timeout');

    await ingestMessage(
      db,
      message('sim1/relay/state', { commandId: COMMAND, state: 'ON', source: 'dashboard' }),
    );
    expect((await getRelayCommand(db, COMMAND))?.status).toBe('executed');
  });

  it('cannot be confirmed by another device', async () => {
    await sentCommand();
    await ingestMessage(db, message('sim2/relay/state', { commandId: COMMAND, state: 'ON' }));
    expect((await getRelayCommand(db, COMMAND))?.status).toBe('sent');
  });

  it('records a change made on the device once, even if redelivered', async () => {
    const tap = message('sim1/relay/state', { commandId: null, state: 'ON', source: 'rfid' });
    await ingestMessage(db, tap);
    await ingestMessage(db, tap);

    const history = await listRelayCommands(db, 'sim1', 10);
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ source: 'rfid', status: 'executed' });
  });

  it('keeps the relay state of a device that has not sent telemetry yet', async () => {
    await ingestMessage(
      db,
      message('sim1/relay/state', { commandId: null, state: 'OFF', source: 'boot' }),
    );
    expect((await state())?.relayState).toBe(false);
  });
});

describe('status', () => {
  it('goes offline from a last will', async () => {
    await ingestMessage(db, message('sim1/status', 'online', at(5)));
    await ingestMessage(db, message('$tenants/te91619f/sim1/status', 'offline', at(1)));
    expect((await state())?.status).toBe('offline');
  });

  it('ignores a last will that arrives after the device reconnected', async () => {
    await ingestMessage(db, message('sim1/status', 'online', at(1)));
    await ingestMessage(db, message('sim1/status', 'offline', at(10)));
    expect((await state())?.status).toBe('online');
  });

  it('counts a silent device as offline', async () => {
    await ingestMessage(db, message('sim1/pzem', reading, at(200)));
    expect((await state())?.status).toBe('offline');
  });
});

describe('rfid', () => {
  it('stores rejected scans too', async () => {
    await ingestMessage(db, message('sim1/rfid', { uid: '04a1b2c3', recognized: false }));
    expect(await listEvents(db, 10)).toMatchObject([
      { uid: '04A1B2C3', recognized: false, deviceId: 'sim1' },
    ]);
  });
});

describe('guards', () => {
  it.each([
    ['sim1/pzem', 'bukan json'],
    ['sim1/pzem', { ...reading, voltageB: '220' }],
    ['sim1/relay/state', { state: 'MAYBE' }],
    ['sim1/status', 'sleeping'],
    ['sim1/rfid', { uid: '04A1B2C3' }],
  ])('rejects an invalid %s payload', async (topic, payload) => {
    expect(await ingestMessage(db, message(topic, payload))).toBe('invalid');
    expect(await listDevices(db)).toHaveLength(0);
  });

  it('keeps preview and production devices apart', async () => {
    expect(await ingestMessage(db, message('terminal1/pzem', reading))).toBe('ignored');

    vi.stubEnv('VERCEL_ENV', 'production');
    expect(await ingestMessage(db, message('sim1/pzem', reading))).toBe('ignored');
    expect(await ingestMessage(db, message('terminal1/pzem', reading))).toBe('stored');
  });
});
