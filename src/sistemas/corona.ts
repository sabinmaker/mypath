/** Quién es de la familia real, qué título lleva y en qué orden se hereda. Solo lee, para que cualquier sistema pueda preguntar. */
import { ASIGNACION, tituloMonarca } from '../datos/realeza';
import { paisPorId } from '../datos/paises';
import { edadDe } from '../motor/consultas';
import { enPrision } from './ausencia';
import { redondo, renta } from './lugar';
import type { Mundo, Persona, Sexo } from '../motor/tipos';

/** Alguien de la Casa a quien no conoces: solo cuenta para heredar. */
export interface Lejano { nombre: string; sexo: Sexo; nacio: number }
export interface CasaReal {
  paisId: string; nombre: string;
  /** La persona de la que desciende toda la parte de la familia que conoces. */
  raiz: string;
  /** Quienes van antes que `raiz`: reina el primero. */
  delante: Lejano[];
  /** `raiz` reina o ha reinado. */
  abuelos: boolean;
}
declare module '../motor/tipos' {
  interface DatosSistemas {
    realeza: {
      casa: CasaReal | null;
      /** Han renunciado a reinar. */
      renuncias: string[];
      /** Has dejado la familia real. */
      fuera: boolean;
      reinas: number | null;
      popularidad: number;
      /** Con quién te casaste, para contar la boda una sola vez. */
      boda: string | null;
      vistas: Record<string, number>;
      /** Quién reinaba el año pasado. */
      ultimo: string;
      condena: number | null;
      abolida: number | null;
    };
  }
}

const casa = (mundo: Mundo) => mundo.datos.realeza?.casa ?? null;
const viva = (mundo: Mundo, id: string) => { const p = mundo.personas[id]; return !!p && !p.fallecimiento; };

/** Toda la descendencia, en el orden en que se hereda: cada hijo mayor con los suyos antes que el siguiente. */
export function descendencia(mundo: Mundo, raiz: string): string[] {
  const hijos = new Map<string, Persona[]>();
  for (const p of Object.values(mundo.personas)) for (const x of p.progenitores) hijos.set(x, [...(hijos.get(x) ?? []), p]);
  const lista: string[] = [], n = (p: Persona) => p.nacimiento.anio * 400 + p.nacimiento.mes * 32 + p.nacimiento.dia;
  const bajar = (id: string) => { if (lista.includes(id)) return; lista.push(id); for (const h of (hijos.get(id) ?? []).sort((a, b) => n(a) - n(b))) bajar(h.id); };
  bajar(raiz);
  return lista;
}
export const deSangre = (mundo: Mundo, id: string): boolean => {
  const c = casa(mundo);
  if (!c) return false;
  const sube = (x: string, pasos: number): boolean => x === c.raiz || (pasos < 8 && (mundo.personas[x]?.progenitores ?? []).some((y) => sube(y, pasos + 1)));
  return sube(id, 0);
};
export type Puesto = { id: string } | Lejano;
/** Quien reina, primero, y detrás todos los que podrían heredar. */
export function sucesion(mundo: Mundo): Puesto[] {
  const c = casa(mundo);
  if (!c) return [];
  const { renuncias } = mundo.datos.realeza;
  return [...c.delante, ...descendencia(mundo, c.raiz).filter((id) => viva(mundo, id) && !renuncias.includes(id)).map((id) => ({ id }))];
}
export const esPersona = (x: Puesto | undefined): x is { id: string } => !!x && 'id' in x;
export const lugarEnLinea = (mundo: Mundo, id = mundo.protagonistaId) => sucesion(mundo).findIndex((x) => esPersona(x) && x.id === id);
const casadoCon = (mundo: Mundo, id: string) => { const p = mundo.datos.parejas.find((x) => x.hasta === null && x.tipo === 'matrimonio' && (x.a === id || x.b === id)); return p ? (p.a === id ? p.b : p.a) : null; };

/** Lo que fue en la Casa quien ya no vive. */
export function fueReal(mundo: Mundo, id: string): string | null {
  const c = casa(mundo), p = mundo.personas[id];
  if (!c || !p?.fallecimiento || !deSangre(mundo, id)) return null;
  const h = p.sexo === 'hombre';
  return id === c.raiz && c.abuelos ? tituloMonarca(c.paisId, h) : h ? 'Príncipe' : 'Princesa';
}

export type Rango = 'monarca' | 'heredero' | 'consorte' | 'principe' | 'enlace';
export function rangoReal(mundo: Mundo, id = mundo.protagonistaId): Rango | null {
  if (!casa(mundo) || !mundo.personas[id]) return null;
  const { fuera } = mundo.datos.realeza, yo = mundo.protagonistaId;
  if (fuera && id === yo) return null;
  if (deSangre(mundo, id)) { const i = lugarEnLinea(mundo, id); return i === 0 ? 'monarca' : i === 1 ? 'heredero' : 'principe'; }
  const con = casadoCon(mundo, id);
  if (!con || (fuera && con === yo) || !deSangre(mundo, con)) return null;
  return lugarEnLinea(mundo, con) === 0 ? 'consorte' : 'enlace';
}
export const esReal = (mundo: Mundo, id = mundo.protagonistaId) => rangoReal(mundo, id) !== null;
/** Reinas de verdad: te toca y has aceptado. */
export const reinas = (mundo: Mundo) => mundo.datos.realeza?.reinas != null;
export function tituloReal(mundo: Mundo, id = mundo.protagonistaId): string | null {
  const r = rangoReal(mundo, id), c = casa(mundo);
  if (!r || !c) return null;
  const h = mundo.personas[id]!.sexo === 'hombre';
  if (r === 'monarca') return id === mundo.protagonistaId && !reinas(mundo) ? (h ? 'Príncipe heredero' : 'Princesa heredera') : tituloMonarca(c.paisId, h);
  return r === 'heredero' ? (h ? 'Príncipe heredero' : 'Princesa heredera') : r === 'consorte' ? `${tituloMonarca(c.paisId, h)} consorte` : r === 'enlace' ? `${h ? 'Príncipe' : 'Princesa'} consorte` : h ? 'Príncipe' : 'Princesa';
}
/** De dónde es la corona, con su artículo si lo lleva: «del Reino Unido», «de España». */
const DE_PAIS: Record<string, string> = { gb: 'del Reino Unido', nl: 'de los Países Bajos' };
/** «Es la princesa del Reino Unido, de la Casa de Arlén». */
export function descripcionReal(mundo: Mundo, id: string): string | null {
  const c = casa(mundo), p = mundo.personas[id], murio = fueReal(mundo, id), t = murio ?? tituloReal(mundo, id);
  return !c || !p || !t ? null : `${murio ? 'Fue' : 'Es'} ${p.sexo === 'hombre' ? 'el' : 'la'} ${t.toLowerCase()} ${DE_PAIS[c.paisId] ?? `de ${paisPorId(c.paisId).nombre}`}, de la Casa de ${c.nombre}`;
}
/** La fama que da ser de la familia. */
export const famaReal = (mundo: Mundo, id: string): number => { const r = rangoReal(mundo, id); return r ? { monarca: 84, heredero: 64, consorte: 66, principe: 44, enlace: 40 }[r] : 0; };
export const lineasReales = (mundo: Mundo) => { const n = enPrision(mundo) ? 0 : redondo(renta(mundo, asignacionReal(mundo))); return n ? [{ concepto: 'Asignación de la Casa Real', importe: n }] : []; };
/** Reinar no deja sitio para otro oficio. */
export const motivoReinar = (mundo: Mundo): string | null => (reinas(mundo) ? 'Mientras reinas no puedes' : null);
/** Lo que cobra de la Casa al año, en euros de España. */
export function asignacionReal(mundo: Mundo, id = mundo.protagonistaId): number {
  const r = rangoReal(mundo, id), p = mundo.personas[id];
  if (!r || !p || p.fallecimiento || edadDe(mundo, p) < 18 || p.paisId !== casa(mundo)!.paisId) return 0;
  return r === 'monarca' ? (id === mundo.protagonistaId && !reinas(mundo) ? ASIGNACION.heredero : ASIGNACION.monarca) : r === 'heredero' ? ASIGNACION.heredero : r === 'consorte' ? ASIGNACION.consorte : ASIGNACION.familia;
}
