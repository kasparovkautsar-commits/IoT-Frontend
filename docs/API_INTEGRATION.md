# API Integration

How `IoT-Frontend` talks to `../clean-backend-dotnet`. This is the frontend-side companion to
the backend's own `docs/API_REFERENCE.md` — that file is the contract; this file is how we
consume it. If the two ever disagree, the backend doc wins (it's maintained by whoever owns the
API) and this file should be updated to match, not the other way around.

## Configuration

| Var | Default | File |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:5029` | copy `.env.local.example` → `.env.local` |

Read once in `lib/api/client.ts`. No auth headers — backend has none in PoC stage (CORS is
`AllowAnyOrigin`, calls go straight from the browser).

## Layers

```
type/api.ts          TS types mirroring backend Contracts/ DTOs (camelCase, matches JSON exactly)
lib/api/client.ts     fetch wrapper — base URL, JSON in/out, ProblemDetails -> ApiError
lib/api/devices.ts    one function per endpoint (getHealth, getDevices, getDeviceState,
                       getDeviceTelemetry, postRelay, getCommand)
lib/deviceContext.tsx DeviceProvider — SWR device list + selectedDeviceId (localStorage),
                       wraps DashboardLayout's children
hooks/useDeviceState.ts       SWR wrapper, GET /devices/{id}/state
hooks/useDeviceTelemetry.ts   SWR wrapper, GET /devices/{id}/telemetry
hooks/useHealth.ts            SWR wrapper, GET /api/health
hooks/useRelayControl.ts      POST /relay + commandId polling (the one non-trivial hook)
```

Pages call the hooks; hooks call `lib/api/devices.ts`; nothing below `lib/api/` knows about
React. `type/api.ts` is the single place field names are defined — if the backend contract
changes, update that file first and let TypeScript find every call site that needs adjusting.

## Polling intervals

No WebSocket/SSE on the backend (see API_REFERENCE.md §5) — everything below is SWR
`refreshInterval` polling.

| Hook | Interval | Why |
|---|---|---|
| `useDeviceState` | 4s | Firmware publishes ~1/min, but relay changes triggered by RFID/manual override on the device itself should still feel responsive |
| `useDeviceTelemetry` | 30s | Chart history — no need to refetch faster than the polling UI redraws |
| `useHealth` | 15s | Backend/Postgres/MQTT status badge, cheap and infrequent |
| device list (`DeviceProvider`) | 30s | Rarely changes — new device registration only |
| `useRelayControl` command poll | 1.5s, 35s local timeout | Matches backend's own `Relay:CommandTimeoutSeconds` (~30s) with headroom, per API_REFERENCE.md §3 |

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

## Known-mock list — do not "fix" these without backend work first

These render from `data/*.ts` static fixtures because the backend has no matching endpoint yet
(see `../clean-backend-dotnet/docs/API_REFERENCE.md` §8 "Yang belum ada"):

- `/rfid` — no RFID scan-event endpoint
- `/settings` — no config/user-management endpoint
- `SystemEventsPanel` audit log on `/devices` — no audit-log endpoint
- `UpcomingEventsPanel` and interlock/protection fields on `/relay` — no scheduling/interlock
  concept in the backend
- Per-device sub-metrics on `/devices` cards (Signal dBm, Messages/sec, latency, error rate,
  connection-pool usage) — device identity/status/last-seen on those cards is real, the specific
  numeric sub-metrics are not

If any of these become needed, coordinate with whoever owns the backend before assuming an
endpoint exists — check `API_REFERENCE.md` first, it's explicit about what's out of scope for
the PoC.
