import {
  bigserial,
  boolean,
  doublePrecision,
  index,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

const timestamptz = (name: string) =>
  timestamp(name, { withTimezone: true, mode: 'date' });

// Every table enables RLS with no policy: the app connects to Postgres directly as the table
// owner, so this only shuts out Supabase's public Data API.

export const devices = pgTable('devices', {
  deviceId: text('device_id').primaryKey(),
  name: text('name'),
  location: text('location'),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
  updatedAt: timestamptz('updated_at').notNull().defaultNow(),
}).enableRLS();

export const telemetry = pgTable(
  'telemetry',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    // EMQX message id. Unique so a webhook retry cannot insert the same reading twice.
    mqttMessageId: text('mqtt_message_id').notNull().unique(),
    deviceId: text('device_id').notNull(),
    voltageB: doublePrecision('voltage_b'),
    currentB: doublePrecision('current_b'),
    powerB: doublePrecision('power_b'),
    energyB: doublePrecision('energy_b'),
    frequencyB: doublePrecision('frequency_b'),
    deviceTimestamp: timestamptz('device_timestamp'),
    receivedAt: timestamptz('received_at').notNull(),
  },
  (table) => [
    index('idx_telemetry_device_received').on(
      table.deviceId,
      table.receivedAt.desc(),
    ),
  ],
).enableRLS();

// Latest known state per device, merged from three topics. Each source keeps its own broker
// timestamp so a late or retried message never overwrites a newer one.
export const deviceCurrentState = pgTable('device_current_state', {
  deviceId: text('device_id').primaryKey(),
  status: text('status').notNull().default('unknown'),
  voltageB: doublePrecision('voltage_b'),
  currentB: doublePrecision('current_b'),
  powerB: doublePrecision('power_b'),
  energyB: doublePrecision('energy_b'),
  frequencyB: doublePrecision('frequency_b'),
  relayState: boolean('relay_state'),
  lastSeen: timestamptz('last_seen'),
  telemetryAt: timestamptz('telemetry_at'),
  relayAt: timestamptz('relay_at'),
  statusAt: timestamptz('status_at'),
}).enableRLS();

export const relayCommands = pgTable(
  'relay_commands',
  {
    // A UUID for dashboard commands, "{source}-{mqtt id}" for changes made on the device.
    commandId: text('command_id').primaryKey(),
    deviceId: text('device_id').notNull(),
    requestedState: boolean('requested_state').notNull(),
    actualState: boolean('actual_state'),
    source: text('source').notNull(),
    status: text('status').notNull().default('pending'),
    requestedAt: timestamptz('requested_at').notNull().defaultNow(),
    sentAt: timestamptz('sent_at'),
    acknowledgedAt: timestamptz('acknowledged_at'),
    errorMessage: text('error_message'),
  },
  (table) => [
    index('idx_relay_commands_device_requested').on(
      table.deviceId,
      table.requestedAt.desc(),
    ),
  ],
).enableRLS();

export const rfidCards = pgTable('rfid_cards', {
  uid: text('uid').primaryKey(),
  label: text('label'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamptz('created_at').notNull().defaultNow(),
  updatedAt: timestamptz('updated_at').notNull().defaultNow(),
}).enableRLS();

export const rfidEvents = pgTable(
  'rfid_events',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    mqttMessageId: text('mqtt_message_id').notNull().unique(),
    deviceId: text('device_id').notNull(),
    uid: text('uid').notNull(),
    recognized: boolean('recognized').notNull(),
    receivedAt: timestamptz('received_at').notNull(),
  },
  (table) => [index('idx_rfid_events_received').on(table.receivedAt.desc())],
).enableRLS();

// Single row (id = 'whitelist'). A failed publish means revoked cards still open the relay, so
// it has to survive page reloads rather than only being logged.
export const whitelistSync = pgTable('whitelist_sync', {
  id: text('id').primaryKey(),
  synced: boolean('synced').notNull(),
  updatedAt: timestamptz('updated_at').notNull().defaultNow(),
}).enableRLS();

export const loginAttempts = pgTable(
  'login_attempts',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    ipHash: text('ip_hash').notNull(),
    attemptedAt: timestamptz('attempted_at').notNull().defaultNow(),
  },
  (table) => [index('idx_login_attempts_ip').on(table.ipHash, table.attemptedAt)],
).enableRLS();
