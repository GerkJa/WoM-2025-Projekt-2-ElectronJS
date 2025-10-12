const { contextBridge } = require('electron');

//Loads url variables --> .env not working somehow
contextBridge.exposeInMainWorld('env', {
  SERVER_URL: 'https://wom-2025-projekt-2-backend.onrender.com',
  WS_URL: 'wss://wom-2025-projekt-2-backend.onrender.com',
});
