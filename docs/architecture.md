# Architecture

## Big picture

```
┌──────────────┐  HTTP (commands, queries)   ┌──────────────────────────────┐
│  PWA         │ ──────────────────────────▶ │  API (Fastify)                │
│ phone/laptop │                             │   1. validate (zod)           │
│              │ ◀────── Socket.IO ───────── │   2. makeEvent()              │
└──────────────┘     pushed events           │   3. store.append()  ──────┐  │
                                             │   4. bus.publish()         │  │
                                             └────────────┬───────────────┼──┘
                                                          │               ▼
                         subscribers (handlers) ◀─────────┘     ┌───────────────────┐
                         - realtime push to rooms               │ events (Postgres) │
                         - projections (read models)            │  append-only log  │
                         - notifications, points, …             └───────────────────┘
```

## Flow of one message

1. Browser `POST /api/channels/general/messages` (Vite/reverse proxy strips `/api`) →
   API `POST /channels/general/messages` with `{ text }`.
2. API validates the body and builds a `message.posted` event (`packages/events`).
3. Event is appended to `events` (idempotent on event `id`).
4. Event is published on the in-process bus.
5. The realtime subscriber pushes it to Socket.IO room `channel:general`.
6. Every open app in that room appends the message to its list.

## Why events

- **Audit:** we know who did what and when (attendance, points, submissions).
- **Decoupling:** Points team can react to `reaction.added` without touching Messaging code.
- **Replay:** a new feature can build its read model from all past events.

## Known limits of the skeleton (they are backlog items)

- Bus is in-process: one API instance only. Next step: Postgres `LISTEN/NOTIFY` or Redis Streams.
- Event published after append, not in the same transaction: a crash between them loses the push. Next step: transactional outbox.
- Messages are read straight from the event log. Next step: projections (read models).
- Auth is a dev header. Next step: GitHub OAuth + roster.
- Channels are hard-coded.
- No offline support yet (service worker caches only the app shell).

## Folders

```
apps/api/            Fastify API, event store, bus, Socket.IO
  migrations/        SQL, run at startup in order
  src/app.ts         HTTP routes
  src/eventStore.ts  InMemoryEventStore + PgEventStore
  src/bus.ts         EventBus
  src/server.ts      wiring: DB, bus, Socket.IO
apps/web/            PWA (Vite + React)
packages/events/     event catalog (zod) — the contract
docs/                you are here
```
