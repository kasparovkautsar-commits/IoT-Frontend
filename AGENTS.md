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
| `app/devices/page.tsx` | Partially | ESP32 identity/status + MQTT/Postgres/Backend up-down ← real; the per-card sub-metrics (Signal, Messages/sec, latency, pool usage, etc.) are **hardcoded placeholders**, no backend source |
| `app/rfid/page.tsx` | **No** | fully mock (`data/rfidLogs.ts`) — backend has no RFID-event endpoint |
| `app/settings/page.tsx` | **No** | fully mock (`data/settingsData.ts`) — backend has no config/user-management endpoint |
| `SystemEventsPanel` (audit log on `/devices`) | **No** | mock — no audit-log endpoint |
| `UpcomingEventsPanel`, interlock/protection on `/relay` | **No** | mock — no scheduling/interlock concept in backend |

Full detail (hook-to-endpoint map, polling intervals, error handling): `docs/API_INTEGRATION.md`.
Per-page implementation status checklist: `docs/FRONTEND_STATUS.md`.

## Rules for touching backend-integration code

- **Relay control is never synchronous.** `POST /relay` only confirms the command was published
  to MQTT — never set UI state to "on/off" directly from that response. The real flow is:
  `POST /relay` → get `commandId` → poll `GET /commands/{id}` until `executed`/`failed`/`timeout`.
  This is implemented once in `hooks/useRelayControl.ts` — reuse it, don't re-implement the flow
  inline in a page/component.
- **No WebSocket/SSE exists.** All "live" data is SWR polling (`hooks/useDeviceState.ts`,
  `hooks/useDeviceTelemetry.ts`, `hooks/useHealth.ts`). Don't add a raw `setInterval`/`fetch` loop
  next to these — extend the existing hooks instead.
- **Numeric telemetry fields can be `null`** (`currentB`/`powerB`/`energyB` especially — firmware
  may not send them yet). Render `"–"` or hide, never assume a number and call `.toFixed()` on it
  without a null check — see `formatMetric()` in `app/page.tsx` for the pattern.
- **Don't invent endpoints.** If a page needs data the backend doesn't expose (see mock table
  above), leave it mock and flag it to the user — don't fabricate an endpoint path and assume it
  exists. Check `../clean-backend-dotnet/docs/API_REFERENCE.md` §8 ("Yang belum ada") first.
- Base URL comes from `NEXT_PUBLIC_API_BASE_URL` (see `.env.local.example`), read once in
  `lib/api/client.ts` — don't hardcode `http://localhost:5029` elsewhere.
