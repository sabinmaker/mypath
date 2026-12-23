import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

/** Crea `sw.js`, que guarda el juego entero en el dispositivo para poder jugar sin conexión. */
export function sinConexion(): Plugin {
  return {
    name: 'sin-conexion',
    apply: 'build',
    writeBundle({ dir }) {
      const raiz = dir!, archivos = (fs.readdirSync(raiz, { recursive: true }) as string[])
        .map((x) => x.replaceAll('\\', '/'))
        .filter((x) => x !== 'sw.js' && !x.endsWith('.txt') && fs.statSync(path.join(raiz, x)).isFile()).sort();
      const huella = createHash('sha256');
      for (const x of archivos) huella.update(x).update(fs.readFileSync(path.join(raiz, x)));
      fs.writeFileSync(path.join(raiz, 'sw.js'), guion(huella.digest('hex').slice(0, 12), archivos));
    },
  };
}

const guion = (version: string, archivos: string[]) => `const CAJA = 'mi-vida-${version}';
const ARCHIVOS = ${JSON.stringify(['./', ...archivos])};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CAJA).then((c) => c.addAll(ARCHIVOS.map((x) => new Request(x, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Solo se borran las cajas de versiones anteriores del juego, nunca las partidas.
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((x) => Promise.all(x.filter((n) => n.startsWith('mi-vida-') && n !== CAJA).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const guardado = () => caches.match(e.request, { ignoreSearch: true });
  // La página, primero de internet para recibir las mejoras; lo demás, de lo guardado.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(async () => (await guardado()) ?? caches.match('./')));
  else e.respondWith(guardado().then((r) => r ?? fetch(e.request)));
});
`;
