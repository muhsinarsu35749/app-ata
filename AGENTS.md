# AGENTS.md — rules for AI coding agents (and humans)

This file is read by GitHub Copilot, Cursor, Gemini CLI, Claude Code, Codex and others.
It is the single source of truth. Tool-specific files only point here.

## What this project is

**app-ata**: a mobile messenger for ATA classes that replaces Slack: channels, threads,
attendance, task submissions, extra points, notifications. Built by the Event Driven
Programming class. It is an **event-driven system**: every state change is an event.

- `apps/api`: Node + TypeScript, Fastify, Socket.IO, Postgres. Event store + event bus.
- `apps/mobile`: Expo (React Native + TypeScript). Has its own `AGENTS.md` with Expo rules: read it before touching mobile code.
- `packages/events`: the event catalog (zod schemas). The contract between teams.
- `docs/`: architecture, event catalog rules, teams and backlog.

## Commands

```bash
npm install                 # once, from the repo root
npm run db:up               # Postgres in Docker on localhost:5433
npm run dev:api             # API on :3000 (in-memory store if DATABASE_URL is unset)
npm run dev:mobile          # Expo dev server, scan QR with Expo Go
npm run check               # typecheck + tests in every workspace. MUST pass before a PR.
```

`DATABASE_URL=postgres://app:app@localhost:5433/app_ata` for a real database.

## Architecture rules (do not break)

1. **Events are the source of truth.** State changes = `makeEvent(...)` → `store.append(...)` → `bus.publish(...)`. Never write state anywhere else first.
2. **The `events` table is append-only.** No `UPDATE`, no `DELETE`. Read models (projections) are built from events and may be rebuilt.
3. **New event or changed payload = change in `packages/events` first**, in its own PR, reviewed by the Platform team. Never change an existing payload in a breaking way: add a new version.
4. **Teams don't touch each other's code or tables.** Communicate through events and HTTP APIs. Ownership is in `.github/CODEOWNERS`.
5. **Handlers are idempotent.** The same event delivered twice must not do the work twice.
6. **Validate at the edge.** Every request body and every event is parsed with zod.
7. **Authentication** is a dev stub (`x-dev-user` header). Never use real student data until GitHub OAuth lands.

## How to work (agents included)

1. Start from a GitHub issue. One issue = one branch = one PR.
2. Branch name: `<type>/<issue-number>-<short-name>`, e.g. `feat/12-attendance-checkin`. Types: feat, fix, docs, refactor, test, chore.
3. **Plan first.** Before editing, write a short plan (files to change, events involved, tests to add). Wait for the human to approve it.
4. Write or update tests with the change. Prefer a failing test first.
5. Keep PRs small: aim for under 300 changed lines. Split bigger work.
6. Run `npm run check` before saying you are done. Paste the result in the PR.
7. Commit messages: Conventional Commits (`feat(attendance): add check-in endpoint`).
8. Do not add dependencies without saying why in the PR. In `apps/mobile` use `npx expo install`.

## Never

- Never commit secrets, `.env` files, tokens or real student data.
- Never push to `main`. Never force-push a shared branch.
- Never disable a test or a type check to make CI green.
- Never edit generated folders (`node_modules/`, `apps/mobile/ios`, `apps/mobile/android`).

## Code style

- TypeScript strict. No `any` unless explained in a comment.
- Small functions, clear names, comments explain *why*.
- API errors: `{ "error": "message" }` with the right HTTP status.
