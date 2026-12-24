const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('miVida', {
  leer: (espacio) => ipcRenderer.invoke('partida:leer', espacio),
  leerCopia: (espacio) => ipcRenderer.invoke('partida:leer-copia', espacio),
  escribir: (espacio, texto) => ipcRenderer.invoke('partida:escribir', espacio, texto),
  borrar: (espacio) => ipcRenderer.invoke('partida:borrar', espacio),
  hayCambios: (si) => ipcRenderer.send('cambios', si),
  alPedirCierre: (aviso) => {
    const oyente = () => aviso();
    ipcRenderer.on('cierre-pedido', oyente);
    return () => ipcRenderer.removeListener('cierre-pedido', oyente);
  },
  salir: () => ipcRenderer.send('salir'),
});
