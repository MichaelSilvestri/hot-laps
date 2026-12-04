// Hot Laps private relay: a Cloudflare Worker with one Durable Object per room.
// The game connects with a WebSocket to wss://<your-worker>/room/<ROOM CODE> and sends the same binary frames it sends over MQTT
// (src/multi.js: [1 version][type][sender id, 4 bytes] then the payload). The relay passes each frame to everyone else in the room,
// never back to the sender, and tells the room when a rider's socket goes away (a "bye" frame in that rider's name).
// It stores nothing: no messages, no names. Limits: 12 sockets a room, 4 KB a frame, 40 frames a second a socket.
// Deploy: tools/relay/README.md.

const MAX_SOCKETS = 12, MAX_FRAME = 4096, MAX_RATE = 40;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = /^\/room\/([ABCDEFGHJKMNPQRSTUVWXYZ2-9]{6})\/?$/.exec(url.pathname);
    if (!m) return new Response('Hot Laps relay is running.\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket.\n', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(request);
  }
};

export class Room {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.rate = new Map(); // socket -> { t, n } (kept in memory only; a room that hibernates starts counting again)
    // the game pings with the text 'ping' every 10 s; answered without waking the room
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  async fetch(request) {
    if (this.ctx.getWebSockets().length >= MAX_SOCKETS) return new Response('This room is full.\n', { status: 429 });
    const pair = new WebSocketPair(), client = pair[0], server = pair[1];
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id: 0 });
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg === 'string') return;
    const u8 = new Uint8Array(msg);
    if (u8.length < 6 || u8.length > MAX_FRAME || u8[0] !== 1) return;
    const now = Date.now();
    let r = this.rate.get(ws); if (!r) { r = { t: now, n: 0 }; this.rate.set(ws, r); }
    if (now - r.t > 1000) { r.t = now; r.n = 0; }
    if (++r.n > MAX_RATE) return;
    const id = (u8[2] | (u8[3] << 8) | (u8[4] << 16) | (u8[5] << 24)) >>> 0, a = ws.deserializeAttachment() || {};
    if (a.id !== id) ws.serializeAttachment({ id }); // (remembered across hibernation, for the bye)
    for (const s of this.ctx.getWebSockets()) if (s !== ws) { try { s.send(msg); } catch (e) {} }
  }
  webSocketClose(ws, code) { this.gone(ws); try { ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); } catch (e) {} }
  webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    this.rate.delete(ws);
    const a = ws.deserializeAttachment(); if (!a || !a.id) return;
    const body = new TextEncoder().encode('{"k":"bye","q":0}'), f = new Uint8Array(6 + body.length), id = a.id;
    f[0] = 1; f[1] = 4; f[2] = id & 255; f[3] = (id >>> 8) & 255; f[4] = (id >>> 16) & 255; f[5] = (id >>> 24) & 255; f.set(body, 6);
    for (const s of this.ctx.getWebSockets()) if (s !== ws) { try { s.send(f); } catch (e) {} }
  }
}
