import '@fontsource-variable/mona-sans/wdth.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { prepararCiudad } from './escenas/Ciudad';
import { ponerFondo } from './fondo';
import { escucharToques } from './sonidos';
import './estilos.css';
import './noche/noche.css';
import { pc } from './plataforma';

ponerFondo();
escucharToques();
createRoot(document.getElementById('raiz')!).render(<StrictMode><App /></StrictMode>);
setTimeout(prepararCiudad, 600);

// En la web, el juego se guarda en el dispositivo para jugar sin conexión, y se pide conservar las partidas.
if (import.meta.env.PROD && !pc && window.isSecureContext) {
  navigator.serviceWorker?.register('./sw.js').catch(() => undefined);
  void navigator.storage?.persist?.().catch(() => undefined);
}
