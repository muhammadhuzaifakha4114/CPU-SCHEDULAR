// Electron main process.
// Security: contextIsolation ON, nodeIntegration OFF, sandbox ON.
// The renderer only talks to this process through the small API in preload.cjs.
const { app, BrowserWindow, ipcMain, dialog, shell, session, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const DEV_URL = process.env.VITE_DEV_SERVER_URL;
const isDev = Boolean(DEV_URL) && !app.isPackaged;
const APP_NAME = 'CPU Scheduling Simulator';

app.setName(APP_NAME);

// Allow only one running copy of the application.
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 840,
    minWidth: 1000,
    minHeight: 640,
    title: APP_NAME,
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    backgroundColor: '#0f172a',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());

  if (isDev) {
    mainWindow.loadURL(DEV_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // Never let the app window navigate away or open new windows.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const allowed = isDev ? url.startsWith(DEV_URL) : url.startsWith('file://');
    if (!allowed) event.preventDefault();
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Strict Content-Security-Policy in the packaged app.
  // (Skipped in development because Vite injects inline scripts for hot reload.)
  if (!isDev) {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          'Content-Security-Policy': [
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'",
          ],
        },
      });
    });
    Menu.setApplicationMenu(null);
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ---- IPC handlers (validated, minimal) -------------------------------------

// Shows a native "Save As" dialog and writes a text file (used for CSV export).
ipcMain.handle('save-text-file', async (_event, payload) => {
  const defaultName = typeof payload?.defaultName === 'string' ? payload.defaultName : 'results.csv';
  const content = typeof payload?.content === 'string' ? payload.content : '';
  if (content.length > 5_000_000) return { ok: false, error: 'File is too large.' };

  const safeName = path.basename(defaultName).replace(/[^\w.\- ]/g, '_');
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Save results',
    defaultPath: path.join(app.getPath('documents'), safeName),
    filters: [{ name: 'CSV file', extensions: ['csv'] }],
  });
  if (canceled || !filePath) return { ok: false, canceled: true };

  try {
    // BOM so that Excel opens UTF-8 CSV correctly.
    fs.writeFileSync(filePath, '\uFEFF' + content, 'utf8');
    return { ok: true, path: filePath };
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
});

ipcMain.handle('get-app-info', () => ({
  name: APP_NAME,
  version: app.getVersion(),
  platform: process.platform,
  electron: process.versions.electron,
}));
