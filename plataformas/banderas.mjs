/** Copia a public/banderas la bandera de cada país del juego. Se ejecuta a mano al añadir países: node plataformas/banderas.mjs */
import fs from 'node:fs';
const de = 'node_modules/country-flag-icons', a = 'public/banderas';
const ids = fs.readdirSync('src/datos/lugares').flatMap((f) => [...fs.readFileSync(`src/datos/lugares/${f}`, 'utf8').matchAll(/^ *(?:p|golfo|norte|centro|sur|isla)\('([a-z]{2})', /gm)].map((m) => m[1]));
fs.mkdirSync(a, { recursive: true });
for (const id of ids) fs.copyFileSync(`${de}/3x2/${id.toUpperCase()}.svg`, `${a}/${id}.svg`);
fs.copyFileSync(`${de}/LICENSE`, `${a}/LICENCIA.txt`);
console.log(`${ids.length} banderas`);
