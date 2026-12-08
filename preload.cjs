// Preload script: the ONLY bridge between the web page and Electron/Node.
// It exposes a tiny, explicit API as window.desktop.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  platform: process.platform,
  saveTextFile: (defaultName, content) =>
    ipcRenderer.invoke('save-text-file', { defaultName, content }),
  getAppInfo: () => ipcRenderer.invoke('get-app-info'),
});
