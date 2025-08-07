const socket = io();
let username = '';
let selectedUser = null;

while (!username) {
  username = prompt('Enter your username:');
}
socket.emit('new-user', username);

const form = document.getElementById('chat-form');
const input = document.getElementById('message');
const messages = document.getElementById('messages');
const searchInput = document.getElementById('search-user');
const onlineUsersContainer = document.getElementById('online-users');
const chatHeader = document.getElementById('chat-header');

// Receive public messages
socket.on('chat message', function(msg) {
  addMessage(msg);
});

// Receive private messages
socket.on('private message', ({ from, message, self }) => {
  const text = self
    ? `(Private to ${selectedUser}) ${from}: ${message}`
    : `(Private) ${from}: ${message}`;
  addMessage(text, true);
});

// Update user list
socket.on('users', (usernames) => {
  const filtered = usernames.filter(u => u !== username);
  displayUsers(filtered);
});

function addMessage(msg, isPrivate = false) {
  const item = document.createElement('li');
  item.textContent = msg;
  if (isPrivate) item.style.color = 'green';
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

form.addEventListener('submit', function(e) {
  e.preventDefault();
  if (input.value) {
    if (selectedUser) {
      socket.emit('private message', {
        to: selectedUser,
        message: input.value
      });
    } else {
      socket.emit('chat message', input.value);
    }
    input.value = '';
  }
});

function displayUsers(userList) {
  onlineUsersContainer.innerHTML = '';

  const publicChat = document.createElement('div');
  publicChat.textContent = '🌐 Public Chat';
  publicChat.className = 'user-entry';
  publicChat.onclick = () => {
    selectedUser = null;
    chatHeader.textContent = '🌐 Public Chat';
  };
  onlineUsersContainer.appendChild(publicChat);

  userList.forEach(user => {
    const div = document.createElement('div');
    div.className = 'user-entry';
    div.textContent = user;
    div.onclick = () => {
      selectedUser = user;
      chatHeader.textContent = `💬 Chatting with ${user}`;
    };
    onlineUsersContainer.appendChild(div);
  });
}

searchInput.addEventListener('input', () => {
  const query = searchInput.value.toLowerCase();
  const allUsers = [...onlineUsersContainer.getElementsByClassName('user-entry')];
  allUsers.forEach(userDiv => {
    userDiv.style.display = userDiv.textContent.toLowerCase().includes(query) ? 'block' : 'none';
  });
});
