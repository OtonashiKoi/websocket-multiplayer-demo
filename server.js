const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server, maxPayload: 4096 });

let players = {}; // id -> {id, name, x, y, color}

function broadcast(data, except) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN && client !== except) {
      client.send(msg);
    }
  });
}

wss.on('connection', (ws) => {
  ws.id = Math.random().toString(36).slice(2,9);

  ws.on('message', (msg) => {
    let data;
    try { data = JSON.parse(msg); } catch (e) { return; }

    if (!data || typeof data !== 'object') return;
    if (data.type === 'join') {
      const name = typeof data.name === 'string' ? data.name.slice(0, 40) : 'Player';
      const color = typeof data.color === 'string' && /^#[0-9a-f]{6}$/i.test(data.color) ? data.color : '#0077cc';
      players[ws.id] = { id: ws.id, name: name || 'Player', x: 100, y: 100, color };
      ws.send(JSON.stringify({ type: 'init', id: ws.id, players }));
      broadcast({ type: 'player_join', player: players[ws.id] }, ws);
    } else if (data.type === 'move') {
      if (players[ws.id] && Number.isFinite(data.x) && Number.isFinite(data.y)) {
        players[ws.id].x = data.x;
        players[ws.id].y = data.y;
        broadcast({ type: 'player_move', id: ws.id, x: data.x, y: data.y }, ws);
      }
    }
  });

  ws.on('close', () => {
    if (players[ws.id]) {
      delete players[ws.id];
      broadcast({ type: 'player_leave', id: ws.id });
    }
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
