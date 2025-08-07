const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');

app.use(express.static(path.join(__dirname, '../public')));

const users = {};       // socket.id -> username
const usernames = {};   // username -> socket.id

io.on('connection', (socket) => {
  socket.on('new-user', (username) => {
    users[socket.id] = username;
    usernames[username] = socket.id;
    socket.username = username;

    io.emit('users', Object.values(users));
    socket.broadcast.emit('chat message', `${username} joined the chat`);
  });

  socket.on('chat message', (msg) => {
    const username = users[socket.id] || 'Anonymous';
    io.emit('chat message', `${username}: ${msg}`);
  });

  socket.on('private message', ({ to, message }) => {
    const toSocketId = usernames[to];
    const fromUsername = socket.username;
    if (toSocketId) {
      io.to(toSocketId).emit('private message', {
        from: fromUsername,
        message,
      });
      socket.emit('private message', {
        from: fromUsername,
        message,
        self: true
      });
    }
  });

  socket.on('disconnect', () => {
    const username = users[socket.id];
    if (username) {
      delete usernames[username];
      delete users[socket.id];
      io.emit('users', Object.values(users));
      io.emit('chat message', `${username} left the chat`);
    }
  });
});

http.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
