const express = require('express');
const http = require('http');
const path = require('path');
const { WebSocketServer } = require('ws');

const app = express();
app.disable('x-powered-by');
app.get('/healthz', (_q, r) => r.send('ok'));
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 512 });
const rooms = new Map(); // code -> Map(id -> state)
const MAX_PLAYERS = 8;
let nextId = 1;
const num = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://localhost');
  const code = (url.searchParams.get('room') || 'LOBBY1').toUpperCase()
    .replace(/[^A-Z0-9]/g, '').slice(0, 12) || 'LOBBY1';
  let room = rooms.get(code);
  if (!room) { room = new Map(); rooms.set(code, room); }
  if (room.size >= MAX_PLAYERS) { ws.close(1013, 'room full'); return; }

  const id = String(nextId++);
  ws.room = code; ws.alive = true;
  room.set(id, { id, n: 'Driver', z: 0, l: 0, a: true, b: 0 });
  ws.send(JSON.stringify({ t: 'hi', id }));
  ws.on('pong', () => { ws.alive = true; });

  let last = 0;
  ws.on('message', (buf) => {
    const now = Date.now();
    if (now - last < 40) return; // rate limit
    last = now;
    let m; try { m = JSON.parse(buf); } catch { return; }
    const p = room.get(id); if (!p) return;
    p.n = String(m.n || 'Driver').replace(/[^\w \-]/g, '').slice(0, 12) || 'Driver';
    p.z = num(m.z, 0, 1e6); p.l = num(m.l, -3, 3);
    p.a = !!m.a; p.b = num(m.b, 0, 1e6);
  });
  ws.on('close', () => { room.delete(id); if (!room.size) rooms.delete(code); });
});

// broadcast each room's state ~12x per second
setInterval(() => {
  for (const [code, room] of rooms) {
    const msg = JSON.stringify({ t: 'peers', p: [...room.values()] });
    for (const c of wss.clients) if (c.room === code && c.readyState === 1) c.send(msg);
  }
}, 80);

// drop dead connections
setInterval(() => {
  for (const c of wss.clients) {
    if (!c.alive) { c.terminate(); continue; }
    c.alive = false; c.ping();
  }
}, 30000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Night Drive server on port ' + PORT));
