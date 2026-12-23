import { nombreCompleto, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { tituloDeVida, TITULOS_VIDA } from '../sistemas/titulosVida';

/** Los títulos conseguidos en este aparato, entre todas las partidas. */
const CLAVE = 'mi-vida-titulos';
export type Conseguidos = Record<string, { nombre: string; quien: string; anio: number }>;

export function titulosConseguidos(): Conseguidos {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
    if (!x || typeof x !== 'object') return {};
    return Object.fromEntries(Object.entries(x as Conseguidos).filter(([id, v]) => TITULOS_VIDA.some((t) => t.id === id) && typeof v?.nombre === 'string' && typeof v.quien === 'string'));
  } catch { return {}; }
}
/** Apunta el título de la vida que acaba de terminar. Dice si es la primera vez que sale. */
export function apuntarTitulo(mundo: Mundo): boolean {
  const t = tituloDeVida(mundo), ya = titulosConseguidos(), yo = protagonista(mundo);
  if (ya[t.id]) return false;
  try { localStorage.setItem(CLAVE, JSON.stringify({ ...ya, [t.id]: { nombre: t.nombre, quien: nombreCompleto(yo), anio: yo.fallecimiento!.anio } })); } catch { /* Sin sitio, el título se ve igual pero no se colecciona. */ }
  return true;
}
