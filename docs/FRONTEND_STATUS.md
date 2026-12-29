# Frontend Status

| Page | Data |
|---|---|
| Overview, Monitoring, Devices, RFID | Real |
| Relay | Real, except schedule and interlock (`data/relayData.ts`) |
| Settings | Mock (`data/settingsData.ts`) |
| Topbar notifications and activity | Mock (`data/topbarNoteData.ts`) |

Hidden instead of mocked, because nothing measures them: signal strength, message rate, latency,
error rate and similar per-card metrics on `/devices` (`metrics: []`). Do not fill them with invented
numbers.

The login is a single shared account, not multi-user.
