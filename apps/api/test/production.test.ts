import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app";
import { EventBus } from "../src/bus";
import { InMemoryEventStore } from "../src/eventStore";

// Production mode: one server serves the PWA at / and the API under /api.
async function setup() {
  const dir = await mkdtemp(join(tmpdir(), "app-ata-web-"));
  await writeFile(join(dir, "index.html"), "<!doctype html><title>app-ata</title>");
  return buildApp({ store: new InMemoryEventStore(), bus: new EventBus(), prefix: "/api", staticDir: dir });
}

describe("production mode (prefix + static)", () => {
  it("serves the API under /api", async () => {
    const app = await setup();
    expect((await app.inject("/api/health")).json()).toEqual({ ok: true });
    expect((await app.inject("/api/channels")).statusCode).toBe(200);
  });

  it("serves index.html at / and for client-side routes, without caching", async () => {
    const app = await setup();
    for (const url of ["/", "/channels/general"]) {
      const res = await app.inject(url);
      expect(res.statusCode).toBe(200);
      expect(res.body).toContain("<title>app-ata</title>");
      expect(res.headers["cache-control"]).toBe("no-cache");
    }
  });

  it("returns JSON 404 for unknown API routes", async () => {
    const app = await setup();
    const res = await app.inject("/api/nope");
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: "not found" });
  });
});
