const { app, BrowserWindow, ipcMain, Menu, net, protocol } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { crearArchivos } = require('./archivos.cjs');

const JUEGO = path.join(__dirname, '..', '..', 'dist');

// Las partidas siguen en la carpeta del primer nombre del juego. MI_VIDA_DATOS solo lo usan las pruebas, para no tocar las reales.
app.setPath('userData', process.env.MI_VIDA_DATOS || path.join(app.getPath('appData'), 'Mi Vida'));

protocol.registerSchemesAsPrivileged([
  { scheme: 'mivida', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

let ventana = null;
let hayCambios = false;

function abrir() {
  ventana = new BrowserWindow({
    width: 1280, height: 820, minWidth: 380, minHeight: 600,
    title: 'MyPath', backgroundColor: '#16243f', show: false,
    webPreferences: { preload: path.join(__dirname, 'puente.cjs') },
  });
  ventana.once('ready-to-show', () => ventana.show());
  ventana.on('close', (evento) => {
    if (!hayCambios) return;
    evento.preventDefault();
    ventana.webContents.send('cierre-pedido');
  });
  // Si la pantalla falla, que la ventana se pueda cerrar.
  ventana.webContents.on('render-process-gone', () => { hayCambios = false; });
  ventana.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  ventana.webContents.on('will-navigate', (evento) => evento.preventDefault());
  ventana.loadURL('mivida://juego/index.html');
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (ventana?.isMinimized()) ventana.restore();
    ventana?.focus();
  });
  app.whenReady().then(() => {
    protocol.handle('mivida', (peticion) => {
      const archivo = path.join(JUEGO, decodeURIComponent(new URL(peticion.url).pathname));
      if (!archivo.startsWith(JUEGO + path.sep)) return new Response(null, { status: 404 });
      return net.fetch(pathToFileURL(archivo).toString());
    });
    const archivos = crearArchivos(path.join(app.getPath('userData'), 'partidas'));
    ipcMain.handle('partida:leer', (_e, espacio) => archivos.leer(espacio));
    ipcMain.handle('partida:leer-copia', (_e, espacio) => archivos.leerCopia(espacio));
    ipcMain.handle('partida:escribir', (_e, espacio, texto) => archivos.escribir(espacio, texto));
    ipcMain.handle('partida:borrar', (_e, espacio) => archivos.borrar(espacio));
    ipcMain.on('cambios', (_e, si) => { hayCambios = si === true; });
    ipcMain.on('salir', () => { hayCambios = false; app.quit(); });
    Menu.setApplicationMenu(null);
    abrir();
  });
  app.on('window-all-closed', () => app.quit());
}
