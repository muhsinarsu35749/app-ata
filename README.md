# app-ata

Mobile messenger for ATA classes, built by the Event Driven Programming class.
Goal: replace Slack for our course — channels, threads, attendance, task submissions,
extra points and notifications — as an **event-driven system**.

```
 Expo app (phone)  ──HTTP──▶  Fastify API  ──append──▶  events table (Postgres, append-only)
        ▲                         │
        └──── Socket.IO ◀── event bus ◀── publish
```

## Quick start

Requirements: Node 22+, Docker, the **Expo Go** app on your phone, Git, a GitHub account.

```bash
git clone <this repo> && cd app-ata
npm install
npm run db:up                      # Postgres on localhost:5433
export DATABASE_URL=postgres://app:app@localhost:5433/app_ata
npm run dev:api                    # http://localhost:3000/health
```

Mobile (second terminal):

```bash
cp apps/mobile/.env.example apps/mobile/.env   # put your laptop's LAN IP there
npm run dev:mobile                             # scan the QR code with Expo Go
```

Phone and laptop must be on the same Wi-Fi. On a network that blocks it, use `npx expo start --tunnel` in `apps/mobile`.

Try the API without the app:

```bash
curl -X POST localhost:3000/channels/general/messages \
  -H 'x-dev-user: octocat' -H 'content-type: application/json' -d '{"text":"hello"}'
curl localhost:3000/channels/general/messages
```

Run everything CI runs: `npm run check`.

## Read next

- [AGENTS.md](AGENTS.md) — rules for you and your AI agent
- [CONTRIBUTING.md](CONTRIBUTING.md) — GitHub flow, PRs, reviews
- [docs/architecture.md](docs/architecture.md) — how the pieces fit
- [docs/events.md](docs/events.md) — the event catalog and its rules
- [docs/teams.md](docs/teams.md) — teams, ownership, backlog
- [docs/agents-setup.md](docs/agents-setup.md) — setting up Copilot / Cursor / Gemini
