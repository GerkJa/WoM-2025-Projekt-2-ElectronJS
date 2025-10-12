//Notes and comments in Web-version
const serverURL = window.env.SERVER_URL;
const wsServer = window.env.WS_URL;
const keyArea = document.getElementById("secret");
const pasteBin = document.getElementById("pastebin");
const connectionStatusEl = document.getElementById("status");
const secretBtn = document.getElementById("send-secret-btn");
const connectedUsers = document.getElementById("connectedUsers");
const disconnectBtn = document.getElementById("disconnect");
const reconnectArea = document.getElementById("reconnect");
const reconnectBtn = document.getElementById("re-connect-btn");
const connectedClients = document.getElementById("connected-clients");
let socket;
console.log(wsServer)
console.log(serverURL)
secretBtn.addEventListener('click', async () => {
  let key = document.getElementById("key").value;
  let username = document.getElementById("username").value;

  if (key.trim() === "" || username.trim() === "") {
    console.log("login details can not be empty");
    return;
  }

  const userDetails = await createConnection(key, username);
  if (userDetails != null) {
    localStorage.setItem('ws_token', userDetails);
    keyArea.classList.add("hide");
    connectedUsers.classList.remove("hide");
    pasteBin.classList.remove("hide");
    reconnectArea.classList.add("hide");
    connectWS();
  } else {
    console.log("key invalid");
  }
});

async function createConnection(secret, username) {
  const res = await fetch(`${serverURL}/create-connection?token=${secret}&user=${username}`);
  const data = await res.json();
  if (!data.valid) {
    console.log(data.error);
    return null;
  }
  return data.user;
}

async function verifyToken(token) {
  const res = await fetch(`${serverURL}/verify-token?token=${token}`);
  const data = await res.json();
  if (!data.valid) {
    console.log('Token invalid:', data.error);
    return;
  }
  reconnectArea.classList.remove("hide");
}

reconnectBtn.addEventListener('click', async () => {
  keyArea.classList.add("hide");
  connectedUsers.classList.remove("hide");
  pasteBin.classList.remove("hide");
  reconnectArea.classList.add("hide");
  connectWS();
});

async function connectWS() {
  const WS_TOKEN = localStorage.getItem('ws_token');
  socket = new WebSocket(`${wsServer}?token=${WS_TOKEN}`);

  socket.onopen = () => {
    console.log('Connected to WebSocket server');
    connectionStatusEl.innerHTML = "Connected";
    connectionStatusEl.style.color = "green";
    reconnectArea.classList.add("hide");
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === 'message') {
      if (data.status == 0) {
        document.querySelector('#out').innerHTML = data.msg;
        document.querySelector('#err').innerHTML = '';
      } else {
        document.querySelector('#err').innerHTML = data.msg;
      }
    }
    if (data.type === 'groupSize') {
      connectedClients.innerHTML = data.size.toString();
    }
  };

  socket.onclose = () => {
    console.log('Connection closed');
    connectionStatusEl.innerHTML = "Disconnected";
    connectionStatusEl.style.color = "red";
  };
}

document.querySelector('#in').addEventListener('input', (evt) => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(evt.target.value);
  }
});

disconnectBtn.addEventListener('click', () => {
  if (socket) {
    console.log("Disconnecting...");
    socket.close();
    keyArea.classList.remove("hide");
    connectedUsers.classList.add("hide");
    pasteBin.classList.add("hide");
    verifyToken(localStorage.getItem("ws_token"));
  }
});

if (localStorage.getItem("ws_token")) {
  verifyToken(localStorage.getItem("ws_token"));
}

connectionStatusEl.innerHTML = "Disconnected";
connectionStatusEl.style.color = "red";
