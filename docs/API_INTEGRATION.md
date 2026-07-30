# API Integration

How `IoT-Frontend` talks to `../clean-backend-dotnet`. This is the frontend-side companion to
the backend's own `docs/API_REFERENCE.md` — that file is the contract; this file is how we
consume it. If the two ever disagree, the backend doc wins (it's maintained by whoever owns the
API) and this file should be updated to match, not the other way around.

## Configuration

| Var | Default | File |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:5029` | copy `.env.local.example` → `.env.local` |

Read once in `lib/api/client.ts`. CORS is `AllowAnyOrigin`, calls go straight from the browser.

**Auth (backend now requires it — this section used to say "none").** Every endpoint except
`GET /api/health` and `POST /api/auth/login` needs `Authorization: Bearer <token>`
(`API_REFERENCE.md` §1-2). `lib/api/client.ts` attaches the stored token to every request and
redirects to `/login` on `401`. `lib/auth/AuthProvider.tsx`'s `login()` calls the real
`POST /api/auth/login` (via `lib/api/auth.ts`'s `postLogin()`) and stores `{ token, expiresAt }`
in `sessionStorage` (`lib/auth/session.ts`) — checked against `Date.now()` on mount so an expired
token isn't treated as a valid session. Note: `component/auth/AuthGuard.tsx` /
`component/auth/ProtectedRoute.tsx` exist but neither is mounted in `app/layout.tsx` or
`DashboardLayout.tsx` — routes aren't client-side gated yet (API calls still 401→redirect, but the
page shell renders first). Separate follow-up, not done as part of wiring login itself.

## Layers

```
type/api.ts          TS types mirroring backend Contracts/ DTOs (camelCase, matches JSON exactly)
lib/api/client.ts     fetch wrapper — base URL, JSON in/out, ProblemDetails -> ApiError, handles
                       204/empty-body responses (rfid-cards PATCH/DELETE/POST)
lib/api/auth.ts       postLogin() -- POST /api/auth/login, bypasses lib/api/client.ts's 401
                       interceptor deliberately (a login 401 is "wrong password", not "session
                       expired", so it shouldn't redirect to /login while already there)
lib/api/devices.ts    one function per endpoint (getHealth, getDevices, getDeviceState,
                       getDeviceTelemetry, postRelay, getCommand, getRelayCommandHistory)
lib/api/rfid.ts       getRfidCards/addRfidCard/updateRfidCard/deleteRfidCard, getRfidEvents
lib/api/stream.ts     subscribeToStream() -- GET /api/stream via @microsoft/fetch-event-source
lib/realtime/RealtimeStreamProvider.tsx  mounts subscribeToStream() once (app/layout.tsx),
                       pipes device-state/rfid-scan events into the matching SWR caches
lib/deviceContext.tsx DeviceProvider — SWR device list + selectedDeviceId (localStorage),
                       wraps the root layout (app/layout.tsx) — must be an ancestor of every
                       page, not nested inside DashboardLayout (see git history for why: pages
                       call useDeviceContext() before rendering DashboardLayout, so a provider
                       nested there is never actually an ancestor of the page itself)
hooks/useDeviceState.ts          SWR wrapper, GET /devices/{id}/state
hooks/useDeviceTelemetry.ts      SWR wrapper, GET /devices/{id}/telemetry
hooks/useHealth.ts               SWR wrapper, GET /api/health
hooks/useRelayCommandHistory.ts  SWR wrapper, GET /devices/{id}/relay-commands
hooks/useRelayControl.ts         POST /relay + commandId polling (the one non-trivial hook)
hooks/useRfidCards.ts            SWR wrapper, GET /api/rfid-cards
hooks/useRfidEvents.ts           SWR wrapper, GET /api/rfid-events
```

Pages call the hooks; hooks call `lib/api/devices.ts`; nothing below `lib/api/` knows about
React. `type/api.ts` is the single place field names are defined — if the backend contract
changes, update that file first and let TypeScript find every call site that needs adjusting.

## Polling intervals

Backend has SSE (`GET /api/stream`, `device-state`/`rfid-scan` events — API_REFERENCE.md §2), now
consumed by `lib/realtime/RealtimeStreamProvider.tsx` — but it runs *alongside* the polling below,
not instead of it (see the note at the end of this section for why). Intervals were tightened as
a PoC of a "faster" data stream before SSE was adopted; they're left as-is now since polling is
still the mandatory initial-load/reconcile path per API_REFERENCE.md §5.

| Hook | Interval | Why |
|---|---|---|
| `useDeviceState` | 1.5s | Firmware publishes ~1/min, so this won't surface new *telemetry* faster than that — but relay changes triggered by RFID/manual override on the device itself, and the dashboard's general "live" feel, benefit from a tight poll |
| `useDeviceTelemetry` | 10s | Chart history — tightened from 30s so charts fill in a bit sooner |
| `useHealth` | 5s | Backend/Postgres/MQTT status badge, cheap and infrequent, still tightened for snappier status flips |
| `useRelayCommandHistory` | 4s | Event log (System Events panel on `/devices`) — a bit behind `useDeviceState` since new events are rarer than a state tick |
| device list (`DeviceProvider`) | 30s | Left untouched — rarely changes (new device registration only), tightening it wouldn't be visible |
| `useRelayControl` command poll | 800ms, 35s local timeout | Timeout still matches backend's own `Relay:CommandTimeoutSeconds` (~30s) with headroom, per API_REFERENCE.md §3; the poll interval itself was tightened from 1.5s |

**On going faster than polling allows:** SSE (`lib/realtime/RealtimeStreamProvider.tsx`) now
pushes `device-state` updates straight into `useDeviceState`'s SWR cache as they happen, so relay
changes and status flips can show up between poll ticks. It does **not** replace polling: SSE only
sends deltas (never a replay of what was missed while disconnected), so the initial REST fetch
and a forced re-fetch on every reconnect stay mandatory — `RealtimeStreamProvider`'s `onReconnect`
handler does exactly that. `useRfidEvents` similarly gets a forced re-fetch on `rfid-scan` events
rather than the stream trying to splice a row in directly (the event payload has no row id — see
`lib/api/stream.ts`). Don't push `useDeviceState` below a second or so without checking in — it
starts being more requests than it's worth for a device that only reports every 60s, and SSE
already covers the "instant" case polling can't.

## The relay control flow (read this before touching relay code)

`POST /devices/{id}/relay` returns `202` with a `commandId` — that is **not** confirmation the
relay changed. `hooks/useRelayControl.ts` implements the full flow from API_REFERENCE.md §3 and
§7:

1. `setRelay(nextState)` → `POST /relay` → get `commandId`
2. Poll `GET /commands/{commandId}` every 1.5s
3. Stop when `status` is `executed` (success), `failed`/`timeout` (surface `error`), or the local
   35s timeout elapses
4. On stop, call the `onSettled` callback passed into the hook — pages use this to `mutate()` the
   `useDeviceState` SWR cache so `relayState` reflects the confirmed value

Any UI that lets the user flip the relay (Overview quick toggle, `/relay` main panel, manual
override) must go through this hook. Don't set relay UI state directly from the `POST` response.

## Error handling

`lib/api/client.ts` throws `ApiError` (has `.status`) on any non-2xx response, parsed from the
backend's `ProblemDetails` body (`title` becomes the error message). `getDeviceState` is the one
exception — a `404` there means "device never sent data," which is expected/normal, so it
resolves to `null` instead of throwing (mirrors the `getDeviceState` example fetch function in
API_REFERENCE.md §7).

## Relay command history → System Events panel

`GET /devices/{id}/relay-commands` (added specifically to back this panel — see backend
`API_REFERENCE.md` §2) returns every relay change for a device, dashboard-initiated and
device-initiated (RFID tap / boot) alike, via the `source` field. `app/devices/page.tsx` maps
each item to a `SystemEvent` with `relayCommandToSystemEvent()`: `status` → `level` (`failed`/
`timeout` → `error`, `executed` → `info`, else `warning`). Note `commandId` here is a `string`,
not necessarily a UUID — device-initiated rows use synthetic IDs (`"rfid-<guid>"`,
`"boot-<guid>"`) that don't parse as GUIDs. Don't feed this `commandId` into `getCommand()` (which
requires a real UUID and 404s otherwise) without checking the format first.

## Known-mock list — do not "fix" these without backend work first

These render from `data/*.ts` static fixtures because the backend has no matching endpoint yet
(see `../clean-backend-dotnet/docs/API_REFERENCE.md` §8 "Yang belum ada"):

- `/settings` — no config/user-management endpoint
- `UpcomingEventsPanel` and interlock/protection fields on `/relay` — no scheduling/interlock
  concept in the backend

## RFID — wired to the real backend now

`app/rfid/page.tsx` uses `hooks/useRfidCards.ts` (`GET /api/rfid-cards`, the whitelist) and
`hooks/useRfidEvents.ts` (`GET /api/rfid-events`, the raw scan log incl. rejected scans) instead
of the old `data/rfidLogs.ts` fixture (deleted). Table rows and the live-feed panel are built by
joining `rfid-events` (`uid`, `recognized`, `receivedAt`) against the `rfid-cards` whitelist
(`uid` -> `label`) for a display name, since events themselves carry no user/label. `AddUidModal`'s
submit now calls `addRfidCard()` (`POST /api/rfid-cards`) for real instead of appending a fake
local row — errors (e.g. `409` duplicate UID) surface in the modal instead of silently succeeding.

`updateRfidCard()`/`deleteRfidCard()` (`PATCH`/`DELETE /api/rfid-cards/{uid}`) exist in
`lib/api/rfid.ts` but nothing in the UI calls them yet — there's no revoke/deactivate/delete
button on the page. Add one if card management needs to go beyond "add".

Note: firmware hasn't been updated to send `recognized`/cache the whitelist yet
(API_REFERENCE.md §2, §8) — the endpoints work today (backend-tested via manual MQTT publish),
but won't show real scans until firmware catches up.

## Hidden (not mock, not shown) list

Per-card `metrics` sub-arrays on `/devices` (`esp32`/`mqtt`/`backend`/`postgresql`) render as
`metrics: []` — `DeviceStatusCard` skips the sub-grid entirely when empty rather than showing
invented numbers. This was a deliberate downgrade from earlier hardcoded placeholders, after
confirming — by reading the backend's actual source, not just its docs — that there's no signal
strength, message-rate, latency, response-time, or error-rate data anywhere in the backend
(`Infrastructure/MqttClientService.cs` only exposes `IsConnected`; `Program.cs` has no
request-timing middleware). If backend work adds real instrumentation for any of these later,
wire it in and remove it from this list — don't restore the old placeholder numbers.

If any of the still-mock items above become needed, coordinate with whoever owns the backend
before assuming an endpoint exists — check `API_REFERENCE.md` first, it's explicit about what's
out of scope for the PoC.
