// The only two things the page may ask from the computer: the app version and installing a checked update.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('bogUpdater', {
  version: () => ipcRenderer.invoke('update-version'),
  install: o => ipcRenderer.invoke('update-install', { url: String(o.url), sha256: String(o.sha256) }),
  progress: f => ipcRenderer.on('update-progress', (e, p) => f(p))
});
