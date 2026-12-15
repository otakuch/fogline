// Expose seulement des informations de build, en lecture seule. Aucun accès Node à la page.
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('FOGLINE_DESKTOP', Object.freeze({ platform: process.platform, versions: { electron: process.versions.electron, chrome: process.versions.chrome } }));
