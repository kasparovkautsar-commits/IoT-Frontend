# Frontend Implementation Status

Per-page checklist of what's wired to the real backend (`../clean-backend-dotnet`) vs still
mock. Update this whenever a page's data source changes — same spirit as the backend's own
`CLAUDE.md` §9, so future sessions know where to pick up.

## Connected to backend

- [x] **Device selection** — `lib/deviceContext.tsx`, `GET /api/devices`, dropdown in
      `component/layout/Topbar.tsx` when >1 device registered
- [x] **Overview** (`app/page.tsx`) — voltage/current/power/energy/frequency metric cards from
      `GET /devices/{id}/state`; system health card from `GET /api/health`; quick relay toggle
      through `useRelayControl`
- [x] **Monitoring** (`app/monitoring/page.tsx`) — gauges from device state, area/step charts
      from `GET /devices/{id}/telemetry` (last 50 records)
- [x] **Relay control** (`app/relay/page.tsx`) — full async command flow (`POST /relay` → poll
      `GET /commands/{id}`) for both the standard toggle and the manual override modal; header
      node id/location/system-state and metric cards read from live device state
- [x] **Devices — infra status** (`app/devices/page.tsx`) — ESP32 card identity/status/last-seen
      from `GET /api/devices`; MQTT/Backend/Postgres card status from `GET /api/health`; Sync
      button triggers a real refetch of both

## Partially connected (real status, mock detail)

- [ ] **Devices — sub-metrics** — per-card `metrics` arrays (Signal dBm, Messages/sec, latency,
      error rate, connection-pool usage) are hardcoded placeholders; backend has no source for
      these yet

## Still fully mock (no backend endpoint exists)

- [ ] **RFID** (`app/rfid/page.tsx`) — `data/rfidLogs.ts`; needs an RFID scan-event endpoint
- [ ] **Settings** (`app/settings/page.tsx`) — `data/settingsData.ts`; needs config/user-management
      endpoints
- [ ] **System events / audit log** (`SystemEventsPanel` on `/devices`) — `data/deviceStatusData.ts`
      `SYSTEM_EVENTS`; needs an audit-log endpoint
- [ ] **Relay scheduling & interlock** (`UpcomingEventsPanel`, interlock/protection fields on
      `/relay`) — `data/relayData.ts`; no scheduling/interlock concept in the backend

## Known limitations to keep in mind

- Backend realistically has one device today (`terminal1`) — the multi-device selector works
  but is untested against >1 device in practice
- `currentB`/`powerB`/`energyB` can be `null` if firmware hasn't sent them — handled via
  `formatMetric()`-style null checks, not crashes
- No auth anywhere (frontend or backend) — PoC only, do not deploy publicly as-is
