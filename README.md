# WebSocket 多人連線原型 | Multiplayer Node.js Example

This is a minimal Node.js + WebSocket multiplayer demo.

Quick start:

```powershell
npm install
npm start
```

Open http://localhost:3000 in your browser. Enter a name and color, click Join, then use the arrow keys to move your player. Multiple browser tabs can be used to simulate multiple players.

Notes:
- Server uses `express` to serve static files and `ws` for WebSocket messaging.
- This local learning prototype binds to `127.0.0.1`. Open multiple browser tabs to test join, movement and departure.
