import type { EventType } from "@app-ata/events";
import type { StoredEvent } from "./eventStore";

type Handler = (event: StoredEvent) => void | Promise<void>;

/**
 * In-process event bus. Handlers subscribe to one event type or to "*".
 *
 * A failing handler is logged and does not break the publisher or other handlers.
 * Limitation (on purpose, see backlog): single process only. With several API
 * instances we need Postgres LISTEN/NOTIFY or Redis Streams.
 */
export class EventBus {
  private handlers = new Map<EventType | "*", Set<Handler>>();

  constructor(private onError: (err: unknown, event: StoredEvent) => void = console.error) {}

  subscribe(type: EventType | "*", handler: Handler): () => void {
    const set = this.handlers.get(type) ?? new Set();
    set.add(handler);
    this.handlers.set(type, set);
    return () => set.delete(handler);
  }

  async publish(event: StoredEvent): Promise<void> {
    const targets = [...(this.handlers.get(event.type) ?? []), ...(this.handlers.get("*") ?? [])];
    await Promise.all(
      targets.map(async (h) => {
        try {
          await h(event);
        } catch (err) {
          this.onError(err, event);
        }
      }),
    );
  }
}
