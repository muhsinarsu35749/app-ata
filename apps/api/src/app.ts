import cors from "@fastify/cors";
import { makeEvent } from "@app-ata/events";
import Fastify, { type FastifyRequest } from "fastify";
import { z } from "zod";
import type { EventBus } from "./bus";
import type { EventStore } from "./eventStore";

export type Deps = { store: EventStore; bus: EventBus; logger?: boolean };

/** Hard-coded for the skeleton. Channels as events = Messaging backlog. */
export const CHANNELS = [
  { id: "general", name: "general" },
  { id: "lab-01", name: "lab-01" },
  { id: "random", name: "random" },
];

/**
 * DEV-ONLY authentication: the user's GitHub login comes from the `x-dev-user`
 * header. Replace with GitHub OAuth (Platform backlog) before any real data.
 */
function currentUser(req: FastifyRequest): string | null {
  const login = req.headers["x-dev-user"];
  return typeof login === "string" && /^[A-Za-z0-9-]{1,39}$/.test(login) ? login : null;
}

const PostMessage = z.object({ text: z.string().trim().min(1).max(4000) });

export async function buildApp({ store, bus, logger = false }: Deps) {
  const app = Fastify({ logger });
  await app.register(cors, { origin: true });

  app.get("/health", async () => ({ ok: true }));

  app.get("/channels", async () => CHANNELS);

  app.get<{ Params: { channelId: string } }>("/channels/:channelId/messages", async (req, reply) => {
    const { channelId } = req.params;
    if (!CHANNELS.some((c) => c.id === channelId)) return reply.code(404).send({ error: "no such channel" });
    const events = await store.list({ type: "message.posted", channelId });
    return events.map((e) => ({
      seq: e.seq,
      author: e.actor,
      occurredAt: e.occurredAt,
      ...(e.payload as object),
    }));
  });

  app.post<{ Params: { channelId: string } }>("/channels/:channelId/messages", async (req, reply) => {
    const user = currentUser(req);
    if (!user) return reply.code(401).send({ error: "missing x-dev-user header" });
    const { channelId } = req.params;
    if (!CHANNELS.some((c) => c.id === channelId)) return reply.code(404).send({ error: "no such channel" });
    const body = PostMessage.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: z.prettifyError(body.error) });

    // 1. Decide: build the event. 2. Persist: append to the log. 3. Notify: publish on the bus.
    const event = makeEvent(
      "message.posted",
      { messageId: crypto.randomUUID(), channelId, text: body.data.text },
      user,
    );
    const stored = await store.append(event);
    await bus.publish(stored);
    return reply.code(201).send(stored);
  });

  return app;
}
