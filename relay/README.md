# Hot Laps private relay

Optional. By default "Ride with friends" uses free public servers (MQTT brokers). They need no account but promise no uptime.
This relay is your own server for rooms: a Cloudflare Worker with a Durable Object per room. It stores nothing.

## Deploy from a phone (about 5 minutes, free plan)
1. These files must be in the public `hot-laps` repo under `relay/` (`node tools/web.js` copies them into `dist/web/relay/`, so a normal web deploy puts them there).
2. On the phone, open:
   `https://deploy.workers.cloudflare.com/?url=https://github.com/MichaelSilvestri/hot-laps/tree/main/relay`
3. Sign in to Cloudflare (or make a free account). Connect GitHub when asked. Keep the name `hotlaps-relay`. Tap **Deploy**.
4. When it finishes, copy the address it shows, like `https://hotlaps-relay.<your-name>.workers.dev`. Open it: it should say "Hot Laps relay is running."
5. In the game: **Ride with friends** > **Private server** > paste the address with `wss://` in place of `https://` > **Save**.
6. Make a room and share the link. The link carries the server, so friends who open it use your relay too.

To go back to the public servers: clear the field and tap **Save**.

## Notes
- Limits: 12 sockets a room, 4 KB a frame, 40 frames a second a socket. A room of 8 sends about 100 frames a second in all.
- Cost: the Workers free plan covers casual sessions (Durable Objects on SQLite are on the free plan). Heavy use could need the paid plan.
- Local test: `npx wrangler dev --port 8799` in this folder, then `RELAY=ws://127.0.0.1:8799 node test/v8_multi.js`.
