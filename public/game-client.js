(function(){
  const statusEl = document.getElementById('status');
  const joinBtn = document.getElementById('join');
  const nameInput = document.getElementById('name');
  const colorInput = document.getElementById('color');
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const playersDiv = document.getElementById('players');

  let ws = null;
  let myId = null;
  let players = {};
  let pos = { x: 100, y: 100 };

  function connect() {
    ws = new WebSocket(`ws://${location.host}`);
    ws.addEventListener('open', () => { statusEl.textContent = '連線中'; });
    ws.addEventListener('close', () => { statusEl.textContent = '離線'; });
    ws.addEventListener('message', (ev) => {
      const data = JSON.parse(ev.data);
      if (data.type === 'init') {
        myId = data.id;
        players = data.players || {};
        renderPlayersList();
      } else if (data.type === 'player_join') {
        players[data.player.id] = data.player;
        renderPlayersList();
      } else if (data.type === 'player_move') {
        if (players[data.id]) {
          players[data.id].x = data.x;
          players[data.id].y = data.y;
        }
      } else if (data.type === 'player_leave') {
        delete players[data.id];
        renderPlayersList();
      }
    });
  }

  function sendJoin() {
    if (!ws || ws.readyState !== WebSocket.OPEN) connect();
    const name = nameInput.value || 'Player';
    const color = colorInput.value || '#0077cc';
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({ type: 'join', name, color }));
      statusEl.textContent = '已加入';
    });
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'join', name, color }));
      statusEl.textContent = '已加入';
    }
  }

  function renderPlayersList() {
    const rows = Object.values(players).map(p => {
      const row = document.createElement('div');
      row.textContent = `${p.name} (${p.id})`;
      return row;
    });
    playersDiv.replaceChildren(...rows);
  }

  function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for (const id in players) {
      const p = players[id];
      ctx.fillStyle = p.color || '#0077cc';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 12, 0, Math.PI*2);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.fillText(p.name, p.x+16, p.y+4);
    }
    requestAnimationFrame(draw);
  }

  function sendMove() {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify({ type: 'move', x: pos.x, y: pos.y }));
  }

  document.addEventListener('keydown', (e) => {
    const step = 6;
    if (e.key === 'ArrowUp') pos.y -= step;
    if (e.key === 'ArrowDown') pos.y += step;
    if (e.key === 'ArrowLeft') pos.x -= step;
    if (e.key === 'ArrowRight') pos.x += step;
    sendMove();
    // local echo
    if (myId) {
      players[myId] = players[myId] || { id: myId, name: nameInput.value || 'Player', color: colorInput.value };
      players[myId].x = pos.x;
      players[myId].y = pos.y;
    }
  });

  joinBtn.addEventListener('click', sendJoin);
  draw();
})();
