# Frontend Implementation Status

Per-page checklist of what's wired to the real backend (`../clean-backend-dotnet`) vs still
mock. Update this whenever a page's data source changes — same spirit as the backend's own
`CLAUDE.md` §9, so future sessions know where to pick up.

## Connected to backend

- [x] **Device selection** — `lib/deviceContext.tsx`, `GET /api/devices`, dropdown in
      `component/layout/TopbarNote.tsx` (the single shared topbar, used by every page via
      `DashboardLayout`) when >1 device registered
- [x] **Overview** (`app/page.tsx`) — voltage/current/power/energy/frequency metric cards from
      `GET /devices/{id}/state`; system health card from `GET /api/health`; quick relay toggle
      through `useRelayControl`
- [x] **Monitoring** (`app/monitoring/page.tsx`) — gauges from device state, area/step charts
      from `GET /devices/{id}/telemetry` (last 50 records)
- [x] **Relay control** (`app/relay/page.tsx`) — full async command flow (`POST /relay` → poll
      `GET /commands/{id}`) for both the standard toggle and the manual override modal; header
      node id/location/system-state and metric cards read from live device state
- [x] **Devices — infra status** (`app/devices/page.tsx`) — ESP32 card identity/status/last-seen
      from `GET /api/devices`; MQTT/Backend/Postgres card status from `GET /api/health`; Postgres
      card's "Active Conns" + progress bar from `health.postgresPool`; Sync button triggers a
      real refetch of both
- [x] **System events / audit log** (`SystemEventsPanel` on `/devices`) — real relay-command
      history from `GET /devices/{id}/relay-commands` (dashboard + RFID/boot-triggered events),
      mapped via `relayCommandToSystemEvent()` in `app/devices/page.tsx`
- [x] **Login** (`app/login/page.tsx`) — real `POST /api/auth/login` via `lib/auth/AuthProvider.tsx`
      + `lib/api/auth.ts`; token/expiry in `sessionStorage`
- [x] **RFID** (`app/rfid/page.tsx`) — table + live feed from `GET /api/rfid-events`, joined
      against `GET /api/rfid-cards` whitelist for display labels; Add UID modal calls
      `POST /api/rfid-cards` for real. `PATCH`/`DELETE /api/rfid-cards/{uid}` exist in
      `lib/api/rfid.ts` but have no UI yet (no revoke/deactivate control)
- [x] **Realtime push (partial)** — `lib/realtime/RealtimeStreamProvider.tsx` consumes
      `GET /api/stream` (SSE) alongside existing polling, not instead of it

## Hidden (confirmed no backend source at all — not shown, not mock)

Per-card `metrics` sub-arrays on `/devices` (Signal dBm for ESP32; Messages/sec, latency, uptime
for MQTT; response time, error rate, "Instances" for Backend; pool status/load for Postgres) are
**not rendered** (`metrics: []`, `DeviceStatusCard` skips the empty grid) rather than showing
invented numbers. Confirmed by reading the backend's actual source, not just its docs:
`Infrastructure/MqttClientService.cs` exposes only `IsConnected` (no counters), `Program.cs` has
no request-timing middleware, and no MQTT payload anywhere carries signal strength. Building
these for real would mean adding instrumentation to the backend — not just wiring existing data.
"Instances: 3/4" specifically should stay gone permanently — meaningless for a single-process PoC
(no clustering, and none planned — see backend `CLAUDE.md` §11).

## Still fully mock (no backend endpoint exists)

- [ ] **Settings** (`app/settings/page.tsx`) — `data/settingsData.ts`; needs config/user-management
      endpoints
- [ ] **Relay scheduling & interlock** (`UpcomingEventsPanel`, interlock/protection fields on
      `/relay`) — `data/relayData.ts`; no scheduling/interlock concept in the backend

## Backend ready, frontend not wired up yet (not the same as "mock" above)

- [ ] **RFID card management beyond "add"** — `updateRfidCard()`/`deleteRfidCard()`
      (`PATCH`/`DELETE /api/rfid-cards/{uid}`) are implemented in `lib/api/rfid.ts` but no page
      calls them — there's no way in the UI to deactivate or remove a whitelisted card yet.
- [ ] **Client-side route guarding** — `component/auth/AuthGuard.tsx` /
      `component/auth/ProtectedRoute.tsx` both exist, neither is mounted anywhere. Dashboard pages
      render their shell even when logged out (API calls still 401→redirect, but there's a flash
      of unauthenticated UI first). Pick one of the two duplicate components, wire it in
      (`app/layout.tsx` or `DashboardLayout.tsx`), delete the other.

## Known limitations to keep in mind

- Backend realistically has one device today (`terminal1`) — the multi-device selector works
  but is untested against >1 device in practice
- `currentB`/`powerB`/`energyB` can be `null` if firmware hasn't sent them — handled via
  `formatMetric()`-style null checks, not crashes
- Auth is real (JWT) end to end now, but routes aren't client-side gated (see "Backend ready,
  frontend not wired up yet" above) — do not deploy publicly as-is, and even once gated this is
  a single shared account, not multi-user
