/** Lo que duele perder a alguien, cuánto dura, y cuándo la tristeza se vuelve depresión. */
import type { Mundo } from '../motor/tipos';
import { graveDe } from './enfermedades';
import { estresDe } from './estres';
import { comoLlamas, parentesco } from './parentesco';
import { limitar } from './salud';
import { esFamilia, esMiPareja, vinculoCon } from './vinculos';

export interface Duelo {
  /** A quién se llora: la pérdida más honda. */
  de: string;
  desde: number;
  /** Lo que queda de duelo. */
  meses: number;
  /** Los meses que ya te ha quitado este año estar con tu gente. */
  compania: number;
  /** Quién ha muerto ese año y cuánta felicidad te quitó. */
  penas: { id: string; pena: number }[];
}

type Grado = 'lejano' | 'cercano' | 'intimo';
/** Lo que se pierde según la cercanía, de 0 a 100; entre dos puntos se reparte. */
const PENAS: Record<Grado, [cercania: number, pena: number][]> = {
  lejano: [[0, 0], [20, 3], [50, 15], [90, 35], [100, 38]],
  cercano: [[0, 1], [20, 5], [50, 20], [90, 45], [100, 50]],
  intimo: [[0, 4], [20, 10], [50, 30], [90, 60], [100, 66]],
};
const MEJOR_AMIGO = 72;

function gradoDe(mundo: Mundo, id: string, cercania: number): Grado {
  const yo = mundo.protagonistaId, que = parentesco(mundo, yo, id) ?? '';
  const viudez = mundo.datos.parejas.some((x) => x.fin === 'muerte' && x.hasta === mundo.anio && [x.a, x.b].includes(id) && [x.a, x.b].includes(yo));
  if (viudez || esMiPareja(mundo, id) || /^hij[oa]$/.test(que)) return 'intimo';
  if (/^(madre|padre)$|herman[oa]$/.test(que)) return 'cercano';
  return !esFamilia(mundo, id) && cercania >= MEJOR_AMIGO ? 'cercano' : 'lejano';
}

/** Puntos de felicidad que quita perder a alguien. */
export function penaPor(mundo: Mundo, id: string): number {
  const c = vinculoCon(mundo, id)?.cercania;
  if (c === undefined) return 0;
  const tabla = PENAS[gradoDe(mundo, id, c)], i = Math.max(1, tabla.findIndex(([x]) => c <= x)), [c0, p0] = tabla[i - 1]!, [c1, p1] = tabla[i]!;
  return Math.round(p0 + ((p1 - p0) * (c - c0)) / (c1 - c0));
}

export const mesesDeDuelo = (pena: number) => (pena >= 40 ? 36 : pena >= 25 ? 24 : pena >= 15 ? 12 : 0);
export const dueloDe = (mundo: Mundo): Duelo | undefined => mundo.datos.animo[mundo.protagonistaId]?.duelo;
/** Si todavía estás de duelo por alguien. */
export const enDuelo = (mundo: Mundo): Duelo | undefined => { const d = dueloDe(mundo); return d && d.meses > 0 ? d : undefined; };

/** Apunta la pérdida y devuelve lo que quita ahora mismo. */
export function llorar(mundo: Mundo, id: string): number {
  const estado = mundo.datos.animo[mundo.protagonistaId];
  const hondo = penaPor(mundo, id), pena = Math.round(Math.min(hondo, limitar(estado?.valor ?? 0)));
  if (!estado || !hondo) return 0;
  const antes = estado.duelo, meses = mesesDeDuelo(hondo), mayor = !antes || antes.meses <= meses;
  estado.duelo = {
    de: mayor ? id : antes.de, desde: mundo.anio, meses: Math.max(meses, antes?.meses ?? 0), compania: 0,
    penas: [...(antes?.desde === mundo.anio ? antes.penas : []), { id, pena }],
  };
  return pena;
}

/** Estar con tu gente acorta el duelo, hasta medio año cada año; la terapia, siempre. */
export function aliviarDuelo(mundo: Mundo, meses: number, porCompania: boolean) {
  const d = enDuelo(mundo);
  if (!d) return;
  const quita = porCompania ? Math.min(meses, Math.max(0, 6 - d.compania)) : meses;
  if (porCompania) d.compania += quita;
  d.meses = Math.max(0, d.meses - quita);
}

/** Probabilidad de caer en una depresión este año. Por encima de 35 es imposible. */
export const riesgoDepresion = (felicidad: number) => (felicidad > 35 ? 0 : felicidad >= 20 ? 0.1 : felicidad >= 10 ? 0.25 : 0.5);

/** Por qué has llegado hasta ahí, en una frase. */
export function causaDepresion(mundo: Mundo): string {
  const d = enDuelo(mundo), yo = mundo.protagonistaId;
  if (d && mundo.personas[d.de]) return `No levantas cabeza desde que murió ${comoLlamas(mundo, d.de)}.`;
  if (graveDe(mundo, yo)) return 'Tu enfermedad te ha ido quitando las ganas.';
  if (mundo.datos.vinculos.compania < 0) return 'Llevas demasiado tiempo sin nadie cerca.';
  if (estresDe(mundo, yo) >= 65) return 'Llevas demasiado tiempo con más estrés del que puedes aguantar.';
  return 'Llevas demasiado tiempo con la felicidad por los suelos.';
}
