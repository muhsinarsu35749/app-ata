# One container: Fastify serves the built PWA at / and the API + Socket.IO under /api.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/events/package.json packages/events/
RUN npm ci
COPY . .
RUN npm run build:web

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    API_PREFIX=/api \
    STATIC_DIR=/app/apps/web/dist
COPY package.json package-lock.json .npmrc ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/events/package.json packages/events/
RUN npm ci --omit=dev -w @app-ata/api -w @app-ata/events --include-workspace-root=false && npm cache clean --force
COPY packages/events packages/events
COPY apps/api apps/api
COPY --from=build /app/apps/web/dist apps/web/dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "--import", "tsx", "apps/api/src/server.ts"]
