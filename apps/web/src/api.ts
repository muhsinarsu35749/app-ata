import { io, type Socket } from "socket.io-client";

/**
 * All API calls go to /api (same origin). In dev Vite proxies /api to the API (vite.config.ts);
 * in production the reverse proxy does the same. Override with VITE_API_URL if needed.
 */
export const API_URL: string = import.meta.env.VITE_API_URL ?? "/api";

export type Channel = { id: string; name: string };
export type Message = { messageId: string; author: string; text: string; occurredAt: string };
export type MessagePostedEvent = {
  type: string;
  actor: string;
  occurredAt: string;
  payload: { messageId: string; channelId: string; text: string };
};

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export const getChannels = () => fetch(`${API_URL}/channels`).then(json<Channel[]>);

export const getMessages = (channelId: string) =>
  fetch(`${API_URL}/channels/${channelId}/messages`).then(json<Message[]>);

/** DEV-ONLY auth: the x-dev-user header. Replaced by GitHub OAuth (issue #3). */
export const postMessage = (channelId: string, text: string, user: string) =>
  fetch(`${API_URL}/channels/${channelId}/messages`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-dev-user": user },
    body: JSON.stringify({ text }),
  }).then(json<unknown>);

export function connectRealtime(): Socket {
  const url = new URL(API_URL, window.location.href);
  return io(url.origin, { path: `${url.pathname.replace(/\/$/, "")}/socket.io` });
}
