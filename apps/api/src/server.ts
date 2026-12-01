import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import pg from "pg";
import { Server as SocketServer } from "socket.io";
import { buildApp } from "./app";
import { EventBus } from "./bus";
import { InMemoryEventStore, PgEventStore, type EventStore } from "./eventStore";

const PORT = Number(process.env.PORT ?? 3000);
const DATABASE_URL = process.env.DATABASE_URL;
// Production (Dockerfile): API_PREFIX=/api and STATIC_DIR=<built PWA>, one container serves both.
const API_PREFIX = process.env.API_PREFIX ?? "";
const STATIC_DIR = process.env.STATIC_DIR;

async function migrate(pool: pg.Pool) {
  const dir = join(import.meta.dirname, "..", "migrations");
  for (const file of (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort()) {
    await pool.query(await readFile(join(dir, file), "utf8"));
  }
}

async function main() {
  let store: EventStore;
  if (DATABASE_URL) {
    const pool = new pg.Pool({ connectionString: DATABASE_URL });
    await migrate(pool);
    store = new PgEventStore(pool);
  } else {
    console.warn("DATABASE_URL not set: using in-memory event store (data lost on restart)");
    store = new InMemoryEventStore();
  }

  const bus = new EventBus();
  const app = await buildApp({ store, bus, logger: true, prefix: API_PREFIX, staticDir: STATIC_DIR });

  // Realtime: clients join a channel room, every event with a channelId is pushed to that room.
  const io = new SocketServer(app.server, { cors: { origin: true }, path: `${API_PREFIX}/socket.io` });
  io.on("connection", (socket) => {
    socket.on("join", (channelId: string) => socket.join(`channel:${channelId}`));
    socket.on("leave", (channelId: string) => socket.leave(`channel:${channelId}`));
  });
  bus.subscribe("*", (event) => {
    const channelId = (event.payload as { channelId?: string }).channelId;
    if (channelId) io.to(`channel:${channelId}`).emit("event", event);
  });

  await app.listen({ port: PORT, host: "0.0.0.0" });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
