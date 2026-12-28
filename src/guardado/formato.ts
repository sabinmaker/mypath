import { edadDe, nombreCompleto, protagonista } from '../motor/consultas';
import { de1a2 } from './de1a2';
import { de2a3 } from './de2a3';
import { de3a4 } from './de3a4';
import { de4a5 } from './de4a5';
import { de5a6 } from './de5a6';
import { de6a7 } from './de6a7';
import { de7a8 } from './de7a8';
import { de8a9 } from './de8a9';
import { de9a10 } from './de9a10';
import { de10a11 } from './de10a11';
import { de11a12 } from './de11a12';
import { de12a13 } from './de12a13';
import { de13a14 } from './de13a14';
import { de14a15 } from './de14a15';
import { de15a16 } from './de15a16';
import { de16a17 } from './de16a17';
import { de17a18 } from './de17a18';
import { de18a19 } from './de18a19';
import { de19a20 } from './de19a20';
import { de20a21 } from './de20a21';
import { de21a22 } from './de21a22';
import { de22a23 } from './de22a23';
import { de23a24 } from './de23a24';
import { de24a25 } from './de24a25';
import { de25a26 } from './de25a26';
import { de26a27 } from './de26a27';
import { de27a28 } from './de27a28';
import { de28a29 } from './de28a29';
import { de29a30 } from './de29a30';
import { de30a31 } from './de30a31';
import { de31a32 } from './de31a32';
import { de32a33 } from './de32a33';
import { de33a34 } from './de33a34';
import { de34a35 } from './de34a35';
import type { Mundo } from '../motor/tipos';

/** Sube en uno cada vez que cambian los datos guardados, junto con su entrada en CONVERSIONES. */
export const VERSION_ACTUAL = 35;

/** `CONVERSIONES[1]` convierte el mundo de la versión 1 a la 2, y así sucesivamente. */
export const CONVERSIONES: Record<number, (mundo: any) => any> = { 1: de1a2, 2: de2a3, 3: de3a4, 4: de4a5, 5: de5a6, 6: de6a7, 7: de7a8, 8: de8a9, 9: de9a10, 10: de10a11, 11: de11a12, 12: de12a13, 13: de13a14, 14: de14a15, 15: de15a16, 16: de16a17, 17: de17a18, 18: de18a19, 19: de19a20, 20: de20a21, 21: de21a22, 22: de22a23, 23: de23a24, 24: de24a25, 25: de25a26, 26: de26a27, 27: de27a28, 28: de28a29, 29: de29a30, 30: de30a31, 31: de31a32, 32: de32a33, 33: de33a34, 34: de34a35 };

export interface ResumenPartida {
  nombre: string;
  edad: number;
  anio: number;
  viva: boolean;
  guardadaEn: string;
}

export interface Partida {
  resumen: ResumenPartida;
  mundo: Mundo;
}

export class ErrorPartida extends Error {
  constructor(readonly motivo: 'danada' | 'futura') {
    super(motivo === 'danada'
      ? 'Esta partida está dañada y no se puede leer.'
      : 'Esta partida se guardó con una versión más nueva del juego.');
  }
}

/** Suma de comprobación FNV-1a: delata cualquier cambio accidental en el archivo. */
function suma(texto: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16);
}

export function aTexto(mundo: Mundo, fecha = new Date()): string {
  const yo = protagonista(mundo);
  const contenido = JSON.stringify({
    resumen: {
      nombre: nombreCompleto(yo), edad: edadDe(mundo, yo), anio: mundo.anio,
      viva: !yo.fallecimiento, guardadaEn: fecha.toISOString(),
    } satisfies ResumenPartida,
    mundo,
  });
  return JSON.stringify({ juego: 'mi-vida', version: VERSION_ACTUAL, suma: suma(contenido), contenido });
}

export function deTexto(texto: string): Partida {
  try {
    const { juego, version, suma: esperada, contenido } = JSON.parse(texto);
    if (juego !== 'mi-vida' || !Number.isInteger(version) || typeof contenido !== 'string') throw new ErrorPartida('danada');
    if (version > VERSION_ACTUAL) throw new ErrorPartida('futura');
    if (suma(contenido) !== esperada) throw new ErrorPartida('danada');
    const partida = JSON.parse(contenido) as Partida;
    for (let v = version; v < VERSION_ACTUAL; v++) partida.mundo = CONVERSIONES[v]!(partida.mundo);
    protagonista(partida.mundo);
    return partida;
  } catch (error) {
    throw error instanceof ErrorPartida ? error : new ErrorPartida('danada');
  }
}
