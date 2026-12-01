import { io } from "socket.io-client";
// Usage: node apps/web/scripts/smoke.mjs https://app-ata.atabuilderslab.pl  (posts a "smoke" message, expects it back over Socket.IO)
const base = process.argv[2];
const s = io(base, { path: "/api/socket.io" });
await new Promise((r, j) => { s.on("connect", r); setTimeout(() => j(new Error("no connect")), 5000); });
s.emit("join", "general");
const got = new Promise(r => s.on("event", r));
await new Promise(r => setTimeout(r, 200));
const res = await fetch(base + "/api/channels/general/messages", { method: "POST", headers: { "content-type": "application/json", "x-dev-user": "octocat" }, body: JSON.stringify({ text: "smoke" }) });
const evt = await Promise.race([got, new Promise((_, j) => setTimeout(() => j(new Error("no socket event")), 5000))]);
console.log("POST", res.status, "| socket:", s.io.engine.transport.name, evt.type, evt.payload.text);
s.close();
