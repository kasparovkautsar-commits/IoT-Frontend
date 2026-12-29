# API Integration

The dashboard and its API are one Next.js project. The browser calls `app/api/*` on the same
origin; ESP32 messages reach the same API through an EMQX webhook.

```
ESP32 ⇄ EMQX ── webhook ──> POST /api/ingest/mqtt ──> Postgres (Supabase)
          ↑                                               ↑
          └── REST publish ── relay and RFID whitelist ───┤
Browser ── httpOnly session cookie ── /api/* ─────────────┘
```

Request and response types: `type/api.ts`, imported by both sides.

## Layers

| Path | Responsibility |
|---|---|
| `app/api/**/route.ts` | HTTP only: validation, session check, response shape |
| `lib/server/services/` | Business rules and queries |
| `lib/server/{auth,http,emqx,scope}.ts` | Session, error format, broker client, preview/production split |
| `lib/server/db/schema.ts`, `drizzle/` | Schema and generated migrations |
| `lib/api/` | Browser-side fetch functions |
| `hooks/` | SWR wrappers; pages only use these |

Errors are always `{ title, status }`. `lib/api/client.ts` turns them into `ApiError`, and sends the
user to `/login` on 401.

## Polling intervals

Sized for Vercel Hobby (1M invocations per month). SWR stops polling while the tab is hidden. Check
the quota before lowering any of these.

| Data | Interval |
|---|---|
| Device state, RFID scans | 10 s |
| Relay command history | 30 s |
| Telemetry, health, devices, cards, whitelist sync, today's scans | 60 s |
| Relay command while waiting | 0.8 s, at most 35 s |

## MQTT topics

| Topic | Direction | Payload |
|---|---|---|
| `{id}/pzem` | in | `voltageB, currentB, powerB, energyB, freqB, timestamp`, optional `relayState`, `lastCommandId` |
| `{id}/relay/state` | in | `commandId, state, source, executedAt` |
| `{id}/status` | in | `online` or `offline` as plain text (`offline` is the last will) |
| `{id}/rfid` | in | `uid, recognized` |
| `{id}/relay/set` | out | `commandId, state, source` |
| `rfid/cards` (`dev/rfid/cards` outside production) | out, retained | array of active UIDs |

Messages can arrive twice, late or out of order. Ingest deduplicates on the EMQX message id and
never lets an older message overwrite a newer state.

## Relay flow

1. `POST /api/devices/{id}/relay` stores the command, publishes it and returns `202` with a
   `commandId`. This does not mean the relay moved. Without a connected device it is `failed` at once.
2. `hooks/useRelayControl.ts` polls `GET /api/commands/{id}` until `executed`, `failed` or `timeout`.
3. The device confirms on `relay/state`. If that webhook is lost, `lastCommandId` in the next
   telemetry message confirms it.

`timeout` (30 s) and `offline` (165 s of silence) are computed on read, so there is no cron job.

## RFID whitelist

The firmware rejects the entire list when one UID is invalid or there are more than 100 cards, and
keeps honouring the old one. `lib/rfidUid.ts` therefore mirrors the firmware's rules. `synced: false`
means the last change did not reach the broker; the RFID page shows a warning with a resend button.

## Environments

Preview and production share one broker. `lib/server/scope.ts` lets production handle only real
devices and every other environment only `sim*` devices, each with its own whitelist topic.
