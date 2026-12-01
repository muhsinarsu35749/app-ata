# Deployment

Live: **https://app-ata.atabuilderslab.pl** (instructor's Coolify server, behind Cloudflare, which does TLS).

```
browser ──HTTPS──▶ Cloudflare ──▶ Traefik ──▶ app-ata container :3000
                                               ├─ /            built PWA (apps/web/dist)
                                               ├─ /api/*       API routes
                                               └─ /api/socket.io  realtime
                                                     │
                                                     ▼
                                               Postgres (app-ata-db, internal network only)
```

- One container, built from the root `Dockerfile`: builds the PWA, runs the API with
  `API_PREFIX=/api` and `STATIC_DIR=apps/web/dist`.
- `DATABASE_URL` is set in Coolify (never in git). Migrations run at startup.
- Health check: `GET /api/health`.
- Smoke test after a deploy: `node apps/web/scripts/smoke.mjs https://app-ata.atabuilderslab.pl`
  (posts a "smoke" message to #general and expects it back over Socket.IO).

## Who deploys

For now the instructor triggers deploys after merges to `main`. Auto-deploy on merge is part of issue #23.

## Run the production container locally

```bash
docker build -t app-ata .
docker run --rm -p 3000:3000 app-ata        # in-memory store, http://localhost:3000
```
