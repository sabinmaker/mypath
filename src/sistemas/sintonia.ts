import type { ClaseAccion } from '../datos/acciones';
import { GUSTOS_TRATO } from '../datos/gustosTrato';
import type { Mundo } from '../motor/tipos';
import { caracterDe } from './caracter';
import { limitar } from './salud';

/**
 * Lo que hay entre dos personas porque sí. Sale de la semilla de la partida y de quiénes son: es siempre lo mismo
 * para ellas, distinto en cada vida, y ni se guarda ni gasta azar.
 */
function entre(mundo: Mundo, a: string, b: string, clave: string): number {
  let h = mundo.semilla ^ 0x9e3779b9;
  for (const c of `${a < b ? `${a}|${b}` : `${b}|${a}`}|${clave}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return ((h >>> 0) / 4294967295) * 2 - 1;
}

/** Lo bien o mal que se caen de entrada, de −1 a 1. Los extremos no son raros. */
export const sintonia = (mundo: Mundo, id: string, yo = mundo.protagonistaId): number => entre(mundo, yo, id, 'cae') * 0.8 + entre(mundo, yo, id, 'trato') * 0.2;

/** Cuánto le gusta que hagas eso con ella, de −1 a 1: su carácter y sus manías. */
export function gustoPor(mundo: Mundo, id: string, clase: ClaseAccion, accion: string): number {
  const porCaracter = caracterDe(mundo, id).rasgos.reduce((n, r) => n + (GUSTOS_TRATO[r]?.[clase] ?? 0), 0);
  return limitar((porCaracter + entre(mundo, id, id, `gusto:${accion}`) * 0.55 + entre(mundo, id, id, `clase:${clase}`) * 0.25) * 100, -100, 100) / 100;
}

const ABRE: Record<string, number> = { sociable: 0.18, extrovertido: 0.14, alegre: 0.1, generoso: 0.08, desconfiado: -0.22, timido: -0.12, introvertido: -0.12, pesimista: -0.08, egoista: -0.1 };
const porRasgos = (mundo: Mundo, id: string) => caracterDe(mundo, id).rasgos.reduce((n, r) => n + (ABRE[r] ?? 0), 0);
/** Lo deprisa que coge confianza contigo: hay quien se abre enseguida y quien necesita años, y tu carácter también cuenta. */
export const abre = (mundo: Mundo, id: string): number =>
  limitar((1 + porRasgos(mundo, id) + porRasgos(mundo, mundo.protagonistaId) * 0.6 + entre(mundo, id, id, 'abre') * 0.25) * 100, 50, 155) / 100;
const HIERE: Record<string, number> = { rencoroso: 0.35, melancolico: 0.2, impulsivo: 0.15, tranquilo: -0.25, paciente: -0.2, leal: -0.1, optimista: -0.1 };
/** Lo que le duele un mal rato. */
export const sentida = (mundo: Mundo, id: string): number => limitar((1 + caracterDe(mundo, id).rasgos.reduce((n, r) => n + (HIERE[r] ?? 0), 0) + entre(mundo, id, id, 'hiere') * 0.25) * 100, 50, 170) / 100;
