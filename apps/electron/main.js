// Windows app: one full screen window with the game. F11 switches full screen, saves stay in the user's app data folder.
const { app, BrowserWindow, Menu, shell } = require('electron');
const { join } = require('node:path');
const { writeFileSync } = require('node:fs');

const test = process.argv.includes('--smoke-test');
if (test) app.setPath('userData', join(app.getPath('temp'), 'bog-brawl-test'));
if (!test && !app.requestSingleInstanceLock()) app.quit();
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({ width: 1280, height: 720, minWidth: 640, minHeight: 360, title: 'Bog Brawl', backgroundColor: '#0b0908', fullscreen: !test, autoHideMenuBar: true, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && (k.key === 'F11' || k.alt && k.key === 'Enter')) { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  w.webContents.on('will-navigate', e => e.preventDefault());
  app.on('second-instance', () => { if (w.isMinimized()) w.restore(); w.focus(); });
  w.loadFile(join(__dirname, '..', 'www', 'index.html'));
  if (test) smoke(w);
});
app.on('window-all-closed', () => app.quit());

// Used by the build: starts a run, takes a picture and reports if the game really works.
async function smoke(w) {
  const out = process.argv[process.argv.indexOf('--smoke-test') + 1], errors = [], wait = ms => new Promise(r => setTimeout(r, ms));
  w.webContents.on('console-message', e => { if (e.level === 'error') errors.push(e.message); });
  try {
    await new Promise(r => w.webContents.once('did-finish-load', r)); await wait(9000);
    const info = await w.webContents.executeJavaScript(`(async () => { const d = dumpis; d.save.intro = 2; d.start(); await new Promise(r => setTimeout(r, 6000)); return { mode: d.mode, time: d.G.t, fonts: [...document.fonts].filter(f => f.status === 'loaded').length }; })()`);
    writeFileSync(join(out, 'smoke.png'), (await w.webContents.capturePage()).toPNG());
    writeFileSync(join(out, 'smoke.json'), JSON.stringify({ ...info, errors })); app.exit(info.time > 0 && !errors.length ? 0 : 1);
  } catch (e) { writeFileSync(join(out, 'smoke.json'), JSON.stringify({ failed: String(e), errors })); app.exit(1); }
}
