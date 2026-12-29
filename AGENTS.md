<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->


## What this project is

`miota-dashboard` is a full-stack Next.js 16 / React 19 / Tailwind v4 app for monitoring and
controlling an IoT terminal (ESP32, PZEM power meter, RFID, relay). It runs on Vercel with Supabase
Postgres (Drizzle) and EMQX Cloud Serverless. It replaced a separate ASP.NET backend.

- API contract, MQTT topics, relay flow, polling intervals: `docs/API_INTEGRATION.md`
- What is real, mock or hidden per page: `docs/FRONTEND_STATUS.md`

## Commands

| Command | Purpose |
|---|---|
| `npm test` | Service and route tests against in-memory Postgres |
| `npm run sim` | Simulated device over real MQTT |
| `npm run db:generate` | Create a migration after changing `lib/server/db/schema.ts` |
| `npm run db:migrate -- preview\|production` | Apply migrations |
| `npm run auth:hash` | Create the login hash and session secret |

## Rules

- **Every route handler except health, login, logout, session and ingest uses `protectedRoute()`.**
  `proxy.ts` only redirects pages and is not a security boundary.
- **Relay control is asynchronous.** `POST /relay` only means the broker accepted the command. Use
  `hooks/useRelayControl.ts`; never set the relay state from the POST response.
- **Ingest must stay idempotent and order-safe**, and answer 503 only for temporary failures: EMQX
  retries 503 but drops a message on 500.
- **Keep `lib/rfidUid.ts` identical to the firmware rules.** One invalid UID makes the device reject
  the whole whitelist and keep honouring revoked cards.
- **Go through `lib/server/scope.ts`** for anything that reaches a device. Preview and production
  share one broker.
- **New tables need `.enableRLS()`** and no policy, otherwise Supabase exposes them publicly.
- **Telemetry fields can be `null`.** Show "–", never 0.
- **Do not invent data.** Mock pages stay mock and unmeasured metrics stay hidden until a source exists.
- **The repository is public.** Secrets only go in `.env.local` and Vercel.
