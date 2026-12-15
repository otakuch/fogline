// FOGLINE 0.1.0-alpha.2 : coque desktop Electron. Sert la page publiée et ses ressources depuis le paquet
// (protocole app://), sans aucun accès réseau : le solo fonctionne hors ligne. Le moteur du jeu ne change pas.
const { app, BrowserWindow, protocol, net, session, shell, Menu } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, 'app');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch('disable-component-update');
if (process.platform === "win32" && !app.requestSingleInstanceLock()) app.quit();
let win = null;
function create() {
  win = new BrowserWindow({ width: 1600, height: 900, minWidth: 1280, minHeight: 720, backgroundColor: '#10191D', title: 'FOGLINE ' + app.getVersion(),
    autoHideMenuBar: true, show: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false } });
  win.once('ready-to-show', () => win.show());
  win.loadURL('app://fogline/index.html');
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://fogline/')) e.preventDefault() });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' } });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault() } });
  win.on('page-title-updated', e => e.preventDefault());
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus() } });
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', req => {
    const u = new URL(req.url); const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    const f = path.normalize(path.join(ROOT, rel));
    if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return new Response('', { status: 404 });
    return net.fetch(pathToFileURL(f).toString());
  });
  // hors ligne : toute requête qui ne vise pas le paquet est refusée
  const rootURL = pathToFileURL(ROOT + path.sep).toString();
  session.defaultSession.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !(/^(app|data|blob|devtools):/.test(d.url) || d.url.startsWith(rootURL)) }));
  session.defaultSession.setPermissionRequestHandler((_wc, _p, cb) => cb(false));
  create();
});
app.on('window-all-closed', () => app.quit());
