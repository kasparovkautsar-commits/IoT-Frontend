<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## What this project is

`miota-dashboard` — Next.js 16 / React 19 / Tailwind v4 dashboard for an IoT terminal
monitoring & control PoC (ESP32 + PZEM electrical sensor + RFID + relay). It consumes the
sibling backend project `../clean-backend-dotnet` (ASP.NET Core .NET 10) over REST.

**This file + `docs/` are the source of truth for the frontend/backend integration** — same
philosophy as the backend's own `CLAUDE.md`. When in doubt about the API contract, read
`../clean-backend-dotnet/docs/API_REFERENCE.md` directly rather than re-deriving field names —
that document is written specifically for frontend engineers/AI agents and is kept in sync by
the backend team.

## Backend integration — what's connected vs mock

| Page | Backend-backed? | Source |
|---|---|---|
| `app/page.tsx` (Overview) | Yes | `GET /devices/{id}/state`, `GET /api/health` |
| `app/monitoring/page.tsx` | Yes | `GET /devices/{id}/state`, `GET /devices/{id}/telemetry` |
| `app/relay/page.tsx` | Yes (relay control is async, see below) | `GET /devices/{id}/state`, `POST /devices/{id}/relay`, `GET /commands/{id}` |
| `app/devices/page.tsx` | Partially | ESP32 identity/status, MQTT/Postgres/Backend up-down, Postgres pool usage, and System Events (relay-command history) ← all real; the per-card `metrics` sub-arrays (Signal, Messages/sec, latency, error rate, "Instances") are **hidden** (`metrics: []`), not mock — confirmed no backend source exists at all |
| `app/rfid/page.tsx` | Yes | `GET /api/rfid-events` (scan log/table/live feed) + `GET/POST /api/rfid-cards` (whitelist — Add UID modal calls `POST`; `PATCH`/`DELETE` exist in `lib/api/rfid.ts` but no UI surfaces them yet, e.g. no revoke/deactivate button) |
| `app/settings/page.tsx` | **No** | fully mock (`data/settingsData.ts`) — backend has no config/user-management endpoint |
| `UpcomingEventsPanel`, interlock/protection on `/relay` | **No** | mock — no scheduling/interlock concept in backend |

Full detail (hook-to-endpoint map, polling intervals, error handling): `docs/API_INTEGRATION.md`.
Per-page implementation status checklist: `docs/FRONTEND_STATUS.md`.

## Auth — now wired to the real backend

Backend requires JWT everywhere except `GET /api/health` and `POST /api/auth/login`
(`API_REFERENCE.md` §1-2). `lib/auth/AuthProvider.tsx`'s `login()` calls the real endpoint (was a
hardcoded `admin`/`admin123` local check before — that's gone). Token + `expiresAt` are kept in
`sessionStorage` (`lib/auth/session.ts`), checked against `Date.now()` on mount so a stale expired
token doesn't silently look logged-in. `lib/api/client.ts`'s existing 401-interceptor (clear token,
redirect to `/login`) still applies for expiry/mid-session invalidation.

**Known gap, not yet fixed:** `component/auth/AuthGuard.tsx` and `component/auth/ProtectedRoute.tsx`
both exist but neither is mounted anywhere (`app/layout.tsx`, `DashboardLayout.tsx` don't use
either) — every dashboard route is reachable without logging in on the client side (API calls
will still 401 and bounce to `/login`, but the page shell renders first). Pick one of the two
duplicate guards, wire it in, delete the other — flag to the user before doing this, it's a
separate change from what added the real login call.

## Rules for touching backend-integration code

- **Relay control is never synchronous.** `POST /relay` only confirms the command was published
  to MQTT — never set UI state to "on/off" directly from that response. The real flow is:
  `POST /relay` → get `commandId` → poll `GET /commands/{id}` until `executed`/`failed`/`timeout`.
  This is implemented once in `hooks/useRelayControl.ts` — reuse it, don't re-implement the flow
  inline in a page/component.
- **SSE is wired up alongside polling, not instead of it.** `lib/realtime/RealtimeStreamProvider.tsx`
  (mounted once in `app/layout.tsx`) opens the one-per-session `GET /api/stream` connection via
  `@microsoft/fetch-event-source` (native `EventSource` can't attach `Authorization`). It pushes
  `device-state` events straight into the matching `useDeviceState` SWR cache, and triggers a REST
  re-fetch of `useRfidEvents`/`useDeviceState` on every reconnect and on `rfid-scan` events (the
  scan event payload has no row id, so it re-fetches instead of splicing a synthetic row). SWR
  polling in `hooks/useDeviceState.ts`, `hooks/useDeviceTelemetry.ts`, `hooks/useHealth.ts`,
  `hooks/useRfidEvents.ts` still runs underneath — per `API_REFERENCE.md` §5 SSE complements
  polling, it doesn't replace the mandatory initial REST fetch. Don't add a raw `setInterval`/
  `fetch` loop next to these — extend the existing hooks instead.
- **Numeric telemetry fields can be `null`** (`currentB`/`powerB`/`energyB` especially — firmware
  may not send them yet). Render `"–"` or hide, never assume a number and call `.toFixed()` on it
  without a null check — see `formatMetric()` in `app/page.tsx` for the pattern.
- **Don't invent endpoints.** If a page needs data the backend doesn't expose (see mock table
  above), leave it mock and flag it to the user — don't fabricate an endpoint path and assume it
  exists. Check `../clean-backend-dotnet/docs/API_REFERENCE.md` §8 ("Yang belum ada") first.
- **Mock vs hidden — not the same thing.** Data with no backend source at all (e.g. `/devices`
  card sub-metrics) is *hidden* (`metrics: []`), not rendered with invented numbers. Data whose
  backend endpoint plausibly doesn't exist yet but the feature is still meaningful to preview
  (RFID logs, Settings) stays *mock* and visible. Don't "fix" hidden data by putting fake numbers
  back — see `docs/API_INTEGRATION.md` for the reasoning behind each hidden item.
- Base URL comes from `NEXT_PUBLIC_API_BASE_URL` (see `.env.local.example`), read once in
  `lib/api/client.ts` — don't hardcode `http://localhost:5029` elsewhere.
