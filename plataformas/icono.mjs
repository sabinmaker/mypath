// Dibuja el icono del juego, un dado con un corazón, para Windows y para el iPhone. Solo hace falta si cambia el dibujo.
import fs from 'node:fs';
import { chromium } from '@playwright/test';

const dibujo = (px, redondo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${px}" height="${px}" style="display:block">
<defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="#20c7a4"/><stop offset="1" stop-color="#0b6f86"/></linearGradient><linearGradient id="c" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dfeaf2"/></linearGradient></defs>
<rect width="512" height="512" rx="${redondo ? 114 : 0}" fill="url(#f)"/>
<g transform="rotate(-11 256 256)"><rect x="106" y="122" width="300" height="300" rx="66" fill="#074b5c" opacity=".45"/><rect x="106" y="102" width="300" height="300" rx="66" fill="url(#c)"/>
<g fill="#12384a"><circle cx="176" cy="172" r="27"/><circle cx="336" cy="332" r="27"/><circle cx="336" cy="172" r="27"/><circle cx="176" cy="332" r="27"/></g>
<path transform="translate(256 254) scale(.68)" fill="#ff4f6d" d="M0 92C-28 66 -96 24 -96 -30C-96 -66 -70 -88 -42 -88C-22 -88 -8 -78 0 -62C8 -78 22 -88 42 -88C70 -88 96 -66 96 -30C96 24 28 66 0 92Z"/></g></svg>`;

const navegador = await chromium.launch({ channel: 'chrome' });
const pagina = await navegador.newPage();
async function png(px, redondo) {
  await pagina.setViewportSize({ width: px, height: px });
  await pagina.setContent(`<style>body{margin:0}</style>${dibujo(px, redondo)}`);
  return pagina.screenshot({ omitBackground: true });
}
const TAMANOS = [16, 24, 32, 48, 64, 128, 256], imagenes = [];
for (const t of TAMANOS) imagenes.push(await png(t, true));
const web = new URL('../public/', import.meta.url);
fs.writeFileSync(new URL('icono-32.png', web), imagenes[2]);
// El iPhone redondea las esquinas por su cuenta: estos van cuadrados.
for (const t of [180, 192, 512]) fs.writeFileSync(new URL(`icono-${t}.png`, web), await png(t, false));
await navegador.close();

const cabeza = Buffer.alloc(6 + 16 * TAMANOS.length);
cabeza.writeUInt16LE(1, 2); cabeza.writeUInt16LE(TAMANOS.length, 4);
let donde = cabeza.length;
TAMANOS.forEach((t, i) => {
  const o = 6 + 16 * i;
  cabeza.writeUInt8(t % 256, o); cabeza.writeUInt8(t % 256, o + 1);
  cabeza.writeUInt16LE(1, o + 4); cabeza.writeUInt16LE(32, o + 6);
  cabeza.writeUInt32LE(imagenes[i].length, o + 8); cabeza.writeUInt32LE(donde, o + 12);
  donde += imagenes[i].length;
});
fs.writeFileSync(new URL('./pc/icono.ico', import.meta.url), Buffer.concat([cabeza, ...imagenes]));
