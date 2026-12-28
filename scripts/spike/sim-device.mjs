// Simulated MIOTA terminal, mirroring the firmware (main.cpp) over MQTT.
//
//   npm run sim                                run until Ctrl+C
//   npm run sim -- --burst=200 --gap=200       send 200 numbered telemetry messages, then exit
//   npm run sim -- --kill-after=5              drop the connection without DISCONNECT (LWT test)
//   npm run sim -- --fault-ms=30000            one message the webhook rejects for 30 s
//   npm run sim -- --delay-ms=20000            one message the webhook answers after 20 s
//
// While running, type: tap <UID> | kill | quit
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';

import mqtt from 'mqtt';

const { values: args } = parseArgs({
  options: {
    device: { type: 'string', default: 'terminal1' },
    interval: { type: 'string', default: '60000' },
    burst: { type: 'string' },
    gap: { type: 'string', default: '200' },
    'kill-after': { type: 'string' },
    'fault-ms': { type: 'string' },
    'delay-ms': { type: 'string' },
  },
});

const { MQTT_HOST, MQTT_USERNAME, MQTT_PASSWORD } = process.env;
const MQTT_PORT = Number(process.env.MQTT_PORT || 8883);
const MQTT_PROTOCOL = process.env.MQTT_PROTOCOL || 'mqtts';

if (!MQTT_HOST || !MQTT_USERNAME || !MQTT_PASSWORD) {
  console.error('MQTT_HOST, MQTT_USERNAME, dan MQTT_PASSWORD wajib diisi di .env.local.');
  process.exit(1);
}

const PZEM_STARTUP_DELAY_MS = 2_000;
const CARD_UID = /^(?:[0-9A-F]{8}|[0-9A-F]{14}|[0-9A-F]{20})$/;

const id = args.device;
const topics = {
  pzem: `${id}/pzem`,
  rfid: `${id}/rfid`,
  relaySet: `${id}/relay/set`,
  relayState: `${id}/relay/state`,
  status: `${id}/status`,
  cards: 'rfid/cards',
};

let relayOn = false;
let relayChangedAt = 0;
let pendingRelay = null;
let whitelist = [];
let energyKwh = 1.234;
let seq = 0;
let started = false;

const log = (event, data = {}) =>
  console.log(JSON.stringify({ at: new Date().toISOString(), event, ...data }));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const round = (value, digits) => Number(value.toFixed(digits));

// Firmware format: local WIB time with an explicit offset.
const timestamp = () =>
  `${new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 19)}+07:00`;

const client = mqtt.connect({
  protocol: MQTT_PROTOCOL,
  host: MQTT_HOST,
  port: MQTT_PORT,
  servername: MQTT_HOST,
  username: MQTT_USERNAME,
  password: MQTT_PASSWORD,
  clientId: `miota-sim-${id}-${Math.random().toString(16).slice(2, 10)}`,
  keepalive: 30,
  reconnectPeriod: 5_000,
  protocolVersion: 4,
  will: { topic: topics.status, payload: 'offline', qos: 0, retain: true },
});

function publish(topic, payload, retain = false) {
  const text = typeof payload === 'string' ? payload : JSON.stringify(payload);

  return new Promise((resolve) => {
    client.publish(topic, text, { qos: 0, retain }, (error) => {
      log(error ? 'publish-error' : 'publish', {
        topic,
        payload: text,
        ...(error && { message: error.message }),
      });
      resolve(!error);
    });
  });
}

function telemetry(extra = {}) {
  const ready = relayOn && Date.now() - relayChangedAt >= PZEM_STARTUP_DELAY_MS;
  const voltage = 220 + Math.random() * 5;
  const current = 1 + Math.random() * 0.2;

  if (ready) energyKwh += 0.001;

  return {
    voltageB: ready ? round(voltage, 1) : null,
    currentB: ready ? round(current, 3) : null,
    powerB: ready ? round(voltage * current, 1) : null,
    energyB: ready ? round(energyKwh, 3) : null,
    freqB: ready ? round(49.9 + Math.random() * 0.2, 1) : null,
    timestamp: timestamp(),
    ...extra,
  };
}

const sendTelemetry = (extra) => publish(topics.pzem, telemetry(extra));

async function flushRelayState() {
  if (!pendingRelay || !client.connected) return;

  const state = pendingRelay;
  pendingRelay = null;
  await publish(topics.relayState, state, true);
}

async function setRelay(on, commandId, source) {
  const changed = relayOn !== on;
  relayOn = on;
  if (changed) relayChangedAt = Date.now();

  pendingRelay = {
    commandId: commandId || null,
    state: on ? 'ON' : 'OFF',
    source,
    executedAt: timestamp(),
  };
  await flushRelayState();

  // Agreed behaviour: report as soon as the relay changes, not only every interval.
  if (changed && started) {
    if (on) await sleep(PZEM_STARTUP_DELAY_MS);
    if (relayOn === on) await sendTelemetry();
  }
}

function updateWhitelist(text) {
  let cards;
  try {
    cards = JSON.parse(text);
  } catch {
    return log('whitelist-rejected', { reason: 'bukan JSON' });
  }

  if (!Array.isArray(cards) || cards.length > 100) {
    return log('whitelist-rejected', { reason: 'bukan array atau lebih dari 100' });
  }

  const normalized = cards.map((uid) => String(uid).trim().toUpperCase());
  const invalid = normalized.find((uid) => !CARD_UID.test(uid));
  if (invalid !== undefined) {
    return log('whitelist-rejected', { reason: `UID tidak valid: ${invalid}` });
  }

  whitelist = [...new Set(normalized)];
  log('whitelist-updated', { count: whitelist.length });
}

function handleRelaySet(text) {
  let command;
  try {
    command = JSON.parse(text);
  } catch {
    return log('command-rejected', { reason: 'bukan JSON' });
  }

  const state = String(command?.state ?? '').trim().toUpperCase();
  if (state !== 'ON' && state !== 'OFF') {
    return log('command-rejected', { reason: 'state tidak valid' });
  }

  return setRelay(state === 'ON', command.commandId, command.source ?? 'dashboard');
}

async function tap(rawUid) {
  const uid = rawUid.trim().toUpperCase();
  const recognized = whitelist.includes(uid);

  await publish(topics.rfid, { uid, recognized });
  if (recognized) await setRelay(!relayOn, null, 'rfid');
}

// No DISCONNECT packet, so the broker must publish the last will.
function kill() {
  log('kill');
  client.options.reconnectPeriod = 0;
  client.stream.destroy();
  setTimeout(() => process.exit(0), 200);
}

// A clean exit skips the last will, so report offline explicitly.
async function quit() {
  await publish(topics.status, 'offline', true);
  await client.endAsync();
  process.exit(0);
}

async function runScenario() {
  if (args.burst) {
    const run = Date.now().toString(36);
    const total = Number(args.burst);

    log('burst-start', { run, total });
    for (seq = 1; seq <= total; seq += 1) {
      await sendTelemetry({ spikeRun: run, spikeSeq: seq });
      await sleep(Number(args.gap));
    }
    log('burst-done', { run, total });
    return quit();
  }

  if (args['fault-ms']) {
    const failUntil = Date.now() + Number(args['fault-ms']);
    await sendTelemetry({ spikeFault: { failUntil } });
  }

  if (args['delay-ms']) {
    await sendTelemetry({ spikeFault: { delayMs: Number(args['delay-ms']) } });
  }

  if (args['kill-after']) {
    setTimeout(kill, Number(args['kill-after']) * 1_000);
  }

  setInterval(() => {
    if (client.connected) void sendTelemetry();
  }, Number(args.interval));
}

client.on('connect', async () => {
  log('connected', { host: MQTT_HOST, device: id });

  // Rejected subscriptions (ACL) surface as an error or as granted QoS 128.
  try {
    const granted = await client.subscribeAsync([topics.relaySet, topics.cards], { qos: 0 });
    log('subscribed', { granted: granted.map(({ topic, qos }) => ({ topic, qos })) });
  } catch (error) {
    log('subscribe-error', { message: error.message });
    process.exit(1);
  }

  await publish(topics.status, 'online', true);
  await flushRelayState();

  if (!started) {
    started = true;
    await runScenario();
  }
});

client.on('message', (topic, payload, packet) => {
  const text = payload.toString();
  log('message', { topic, payload: text, retained: packet.retain });

  if (topic === topics.cards) updateWhitelist(text);
  else if (topic === topics.relaySet) void handleRelaySet(text);
});

client.on('error', (error) => log('error', { message: error.message }));
client.on('close', () => log('closed'));

process.on('SIGINT', () => void quit());

createInterface({ input: process.stdin }).on('line', (line) => {
  const [command, value = ''] = line.trim().split(/\s+/);

  if (command === 'tap') void tap(value);
  else if (command === 'kill') kill();
  else if (command === 'quit') void quit();
});

// Boot: relay always starts OFF; reported once connected.
void setRelay(false, null, 'boot');
