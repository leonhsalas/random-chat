const express = require('express');
const http = require('http');
const https = require('https');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;
const GIPHY_KEY = process.env.GIPHY_API_KEY || '';

app.use(express.static(path.join(__dirname, 'public')));

const io = new Server(server, {
  cors: { origin: '*' },
  pingInterval: 25000,
  pingTimeout: 20000
});

const waitingQueue = [];
const rooms = new Map();
const userSockets = new Map();
const MAX_MSG_LENGTH = 500;
const MAX_NICK_LENGTH = 20;
const MAX_ROOM_MESSAGES = 200;
const ROOM_TTL = 2 * 60 * 60 * 1000;

function giphyFetch(endpoint, params) {
  return new Promise((resolve, reject) => {
    if (!GIPHY_KEY) return reject(new Error('GIPHY_API_KEY not configured'));
    const qs = new URLSearchParams({ api_key: GIPHY_KEY, limit: '20', rating: 'g', ...params });
    https.get(`https://api.giphy.com/v1/gifs/${endpoint}?${qs}`, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          if (json.data) {
            resolve(json.data.map(g => ({
              id: g.id,
              thumb: (g.images.fixed_width_small || g.images.fixed_width).url,
              url: g.images.fixed_height.url,
              title: g.title || ''
            })));
          } else reject(new Error('Invalid response'));
        } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

setInterval(() => {
  const now = Date.now();
  for (const [id, room] of rooms) {
    if (now - room.lastActivity > ROOM_TTL) rooms.delete(id);
  }
}, 5 * 60 * 1000);

function genId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function sanitizeNick(nick) {
  if (typeof nick !== 'string') return 'Anonymous';
  nick = nick.trim().slice(0, MAX_NICK_LENGTH);
  return nick || 'Anonymous';
}

function broadcastOnline() {
  io.emit('online-count', io.engine.clientsCount);
}

function getPartnerInRoom(room, userId) {
  for (const uid of Object.keys(room.users)) {
    if (uid !== userId) {
      const s = userSockets.get(uid);
      if (s && s.connected && s.currentRoom === room.id) return s;
    }
  }
  return null;
}

function getPartnerIdInRoom(room, userId) {
  for (const uid of Object.keys(room.users)) {
    if (uid !== userId) return uid;
  }
  return null;
}

function leaveCurrentRoom(socket) {
  if (socket.currentRoom) {
    const room = rooms.get(socket.currentRoom);
    socket.currentRoom = null;
    if (socket.partner) {
      socket.partner.emit('partner-left');
      socket.partner.partner = null;
      socket.partner = null;
    }
    return room;
  }
  socket.partner = null;
  return null;
}

function getUserHistory(userId) {
  const result = [];
  for (const [id, room] of rooms) {
    if (!room.users[userId]) continue;
    const partnerId = getPartnerIdInRoom(room, userId);
    const partnerNick = partnerId ? room.users[partnerId] : 'Unknown';
    const partnerSocket = partnerId ? userSockets.get(partnerId) : null;
    const partnerOnline = !!(partnerSocket && partnerSocket.connected);
    const lastMsg = room.messages.length > 0
      ? room.messages[room.messages.length - 1]
      : null;
    result.push({
      roomId: id,
      partnerNick,
      partnerOnline,
      messageCount: room.messages.length,
      lastMessage: lastMsg ? lastMsg.text.slice(0, 50) : '',
      lastTime: lastMsg ? lastMsg.time : room.createdAt
    });
  }
  result.sort((a, b) => b.lastTime - a.lastTime);
  return result.slice(0, 10);
}

io.on('connection', (socket) => {
  socket.partner = null;
  socket.nick = 'Anonymous';
  socket.userId = null;
  socket.currentRoom = null;
  socket.ready = false;
  broadcastOnline();

  socket.on('set-nick', (data) => {
    if (typeof data === 'string') {
      socket.nick = sanitizeNick(data);
      socket.userId = null;
    } else {
      socket.nick = sanitizeNick(data.nick);
      socket.userId = typeof data.userId === 'string' ? data.userId.slice(0, 40) : null;
    }
    if (socket.userId) {
      userSockets.set(socket.userId, socket);
    }
    socket.ready = true;
    if (data && data.search) {
      leaveCurrentRoom(socket);
      const idx = waitingQueue.indexOf(socket);
      if (idx !== -1) waitingQueue.splice(idx, 1);
      findPartner();
    }
  });

  function findPartner() {
    while (waitingQueue.length > 0) {
      const candidate = waitingQueue.shift();
      if (candidate.connected && !candidate.partner && candidate.ready) {
        const roomId = genId();
        const room = {
          id: roomId,
          users: {},
          messages: [],
          createdAt: Date.now(),
          lastActivity: Date.now()
        };
        if (socket.userId) room.users[socket.userId] = socket.nick;
        if (candidate.userId) room.users[candidate.userId] = candidate.nick;
        rooms.set(roomId, room);

        socket.currentRoom = roomId;
        candidate.currentRoom = roomId;
        socket.partner = candidate;
        candidate.partner = socket;

        socket.emit('paired', { nick: candidate.nick, roomId });
        candidate.emit('paired', { nick: socket.nick, roomId });
        return;
      }
    }
    waitingQueue.push(socket);
    socket.emit('waiting');
  }

  socket.on('get-history', () => {
    if (!socket.userId) return socket.emit('history', []);
    socket.emit('history', getUserHistory(socket.userId));
  });

  socket.on('resume-room', (roomId) => {
    if (typeof roomId !== 'string') return;
    const room = rooms.get(roomId);
    if (!room || !socket.userId || !room.users[socket.userId]) {
      return socket.emit('resume-error', 'Chat no longer available');
    }

    leaveCurrentRoom(socket);
    const idx = waitingQueue.indexOf(socket);
    if (idx !== -1) waitingQueue.splice(idx, 1);

    room.users[socket.userId] = socket.nick;
    socket.currentRoom = roomId;

    const partnerSocket = getPartnerInRoom(room, socket.userId);
    const partnerId = getPartnerIdInRoom(room, socket.userId);
    const partnerNick = partnerId ? room.users[partnerId] : 'Unknown';

    if (partnerSocket) {
      socket.partner = partnerSocket;
      partnerSocket.partner = socket;
      socket.emit('resumed', {
        roomId,
        partnerNick,
        partnerOnline: true,
        messages: room.messages
      });
      partnerSocket.emit('partner-rejoined', socket.nick);
    } else {
      socket.emit('resumed', {
        roomId,
        partnerNick,
        partnerOnline: false,
        messages: room.messages
      });
    }
  });

  socket.on('message', (msg) => {
    if (typeof msg !== 'string') return;
    msg = msg.trim().slice(0, MAX_MSG_LENGTH);
    if (!msg) return;

    if (socket.currentRoom) {
      const room = rooms.get(socket.currentRoom);
      if (room) {
        const entry = {
          from: socket.userId,
          nick: socket.nick,
          text: msg,
          time: Date.now()
        };
        room.messages.push(entry);
        if (room.messages.length > MAX_ROOM_MESSAGES) room.messages.shift();
        room.lastActivity = Date.now();
      }
    }

    if (socket.partner && socket.partner.connected) {
      socket.partner.emit('message', { text: msg, nick: socket.nick });
    }
  });

  socket.on('typing', () => {
    if (socket.partner && socket.partner.connected) {
      socket.partner.emit('partner-typing');
    }
  });

  socket.on('new-chat', () => {
    socket.ready = true;
    leaveCurrentRoom(socket);
    const idx = waitingQueue.indexOf(socket);
    if (idx !== -1) waitingQueue.splice(idx, 1);
    findPartner();
  });

  socket.on('gif', (url) => {
    if (typeof url !== 'string') return;
    url = url.slice(0, 500);
    if (!/^https:\/\/(media[0-9]*\.giphy\.com|i\.giphy\.com)\//.test(url)) return;
    if (socket.currentRoom) {
      const room = rooms.get(socket.currentRoom);
      if (room) {
        const entry = { from: socket.userId, nick: socket.nick, type: 'gif', url, time: Date.now() };
        room.messages.push(entry);
        if (room.messages.length > MAX_ROOM_MESSAGES) room.messages.shift();
        room.lastActivity = Date.now();
      }
    }
    if (socket.partner && socket.partner.connected) {
      socket.partner.emit('gif', { url, nick: socket.nick });
    }
  });

  socket.on('gif-trending', (data, callback) => {
    if (typeof callback !== 'function') return;
    giphyFetch('trending', {})
      .then(gifs => callback({ gifs }))
      .catch(() => callback({ gifs: [], error: 'unavailable' }));
  });

  socket.on('gif-search', (data, callback) => {
    if (typeof callback !== 'function') return;
    const q = (data && typeof data.q === 'string') ? data.q.trim().slice(0, 50) : '';
    if (!q) return callback({ gifs: [] });
    giphyFetch('search', { q })
      .then(gifs => callback({ gifs }))
      .catch(() => callback({ gifs: [], error: 'unavailable' }));
  });

  socket.on('disconnect', () => {
    const idx = waitingQueue.indexOf(socket);
    if (idx !== -1) waitingQueue.splice(idx, 1);
    if (socket.partner) {
      socket.partner.emit('partner-left');
      socket.partner.partner = null;
    }
    socket.currentRoom = null;
    broadcastOnline();
  });
});

server.listen(PORT, () => {
  console.log(`Random Chat server listening on port ${PORT}`);
});
