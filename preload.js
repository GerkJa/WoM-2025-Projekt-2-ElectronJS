const { contextBridge } = require('electron');

// Optional: read from .env or hardcode your backend server URL
const SERVER_URL = 'http://localhost:8081';
const HTTP_URL = 'http://localhost:8081';

contextBridge.exposeInMainWorld('env', {
  SERVER_URL,
  HTTP_URL,
});
