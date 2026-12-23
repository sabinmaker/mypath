import type { Pais } from './tipos';

/**
 * Las condiciones de trabajo de cada país, simplificadas: horas semanales habituales, días laborables de vacaciones,
 * días de permiso pagado, años cotizados para tener pensión y parte de la pensión que se conserva si se sigue trabajando.
 */
export interface Laboral { horas: number; vacaciones: number; permisos: number; minimo: number; compatible: number }
const l = (horas: number, vacaciones: number, permisos: number, minimo: number, compatible: number): Laboral => ({ horas, vacaciones, permisos, minimo, compatible });

const PROPIOS: Record<string, Laboral> = {
  es: l(40, 22, 6, 15, 0.5), pt: l(40, 22, 5, 15, 1), fr: l(35, 25, 5, 5, 1), it: l(40, 20, 5, 20, 1), de: l(39, 26, 5, 5, 1), gb: l(38, 28, 4, 10, 1), ie: l(39, 20, 5, 10, 1), nl: l(37, 24, 6, 5, 1),
  be: l(38, 20, 10, 5, 1), lu: l(40, 26, 8, 10, 1), ch: l(42, 21, 4, 5, 1), at: l(39, 25, 6, 15, 1), dk: l(37, 25, 6, 5, 1), se: l(40, 25, 7, 5, 1), no: l(37.5, 25, 7, 5, 1), fi: l(37.5, 25, 6, 5, 1), is: l(37, 24, 5, 5, 1),
  pl: l(40, 24, 6, 5, 1), gr: l(40, 21, 5, 15, 0.7), ru: l(40, 20, 4, 15, 1), tr: l(45, 14, 4, 20, 0.7),
  us: l(41, 11, 3, 10, 1), ca: l(40, 12, 4, 10, 1), mx: l(48, 13, 3, 17, 1), ar: l(46, 15, 4, 30, 1), cl: l(44, 15, 3, 20, 1), co: l(44, 15, 3, 25, 1), pe: l(47, 22, 3, 20, 1), br: l(44, 22, 4, 15, 1), uy: l(46, 20, 5, 30, 0.5),
  jp: l(41, 15, 3, 10, 0.8), kr: l(42, 15, 3, 10, 0.8), cn: l(45, 9, 3, 15, 1), in: l(48, 15, 4, 10, 1), sg: l(44, 11, 4, 10, 1), hk: l(46, 11, 2, 10, 1), il: l(42, 14, 4, 10, 1),
  au: l(38, 20, 10, 10, 1), nz: l(40, 20, 10, 10, 1), za: l(43, 15, 3, 10, 1),
};
const POR_CONTINENTE: Record<Pais['continente'], Laboral> = {
  Europa: l(40, 22, 5, 15, 1), 'América del Norte': l(42, 12, 3, 10, 1), 'América Central y Caribe': l(45, 13, 3, 20, 1), 'América del Sur': l(46, 16, 3, 20, 1),
  Asia: l(46, 13, 3, 15, 1), África: l(44, 18, 4, 15, 1), Oceanía: l(41, 15, 4, 10, 1),
};
export const laboralDe = (p: Pais): Laboral => PROPIOS[p.id] ?? POR_CONTINENTE[p.continente];
/** Donde casi nadie tiene título, los oficios de manos se aprenden trabajando. */
export const seAprendeTrabajando = (p: Pais) => p.sueldos < 0.4;

/** Países que no tienen fuerzas armadas propias. */
const SIN_EJERCITO = new Set(['cr', 'pa', 'is', 'li', 'ad', 'mc', 'sm', 'va', 'mu', 'ki', 'mh', 'fm', 'pw', 'nr', 'ws', 'sb', 'tv', 'vu', 'dm', 'gd', 'kn', 'lc', 'vc', 'pr', 'hk', 'ht']);
export const tieneEjercito = (paisId: string) => !SIN_EJERCITO.has(paisId);
/** Los que no tienen costa no tienen marina. */
export const SIN_MAR = new Set(['ch', 'at', 'cz', 'sk', 'hu', 'rs', 'mk', 'by', 'md', 'lu', 'xk', 'bo', 'py', 'mn', 'np', 'bt', 'la', 'af', 'am', 'kg', 'uz', 'tj', 'ml', 'ne', 'td', 'bf', 'cf', 'ss', 'et', 'ug', 'rw', 'bi', 'zm', 'zw', 'mw', 'bw', 'ls', 'sz']);

/**
 * Cómo se llega al gobierno, muy simplificado. En una monarquía la jefatura del Estado no se elige; en un país presidencial va
 * unida al gobierno; con `designada`, el gobierno no sale de unas elecciones.
 */
export type Gobierno = 'monarquia' | 'parlamentaria' | 'presidencial' | 'designada';
const DE_GOBIERNO: Record<Exclude<Gobierno, 'parlamentaria'>, string> = {
  monarquia: 'es gb nl be lu dk se no jp th my kh ma jo ca au nz jm bz bs ag gd kn vc lc pg sb tv to ls bt ad li mc kw bh',
  presidencial: 'us mx gt hn sv ni cr pa do pr ar uy py cl br bo pe ec co ve gy sr kr ph id tw cy tr lk mv iq kz uz tj tm az kg ge ng gh sn ci cm gq cd ao mz ke tz ug rw za tn dz eg ly mr td gn gw gm sl lr tg bj cv st ga cg cf bi dj so mg sc km zm zw mw bw na fm mh pw ki nr by ru tl',
  designada: 'sa qa ae om bn va kp cn cu vn la sz sy ye hk mm af er ss sd ml bf ne',
};
const gobiernos = new Map(Object.entries(DE_GOBIERNO).flatMap(([g, ids]) => ids.split(' ').map((id) => [id, g as Gobierno] as const)));
export const gobiernoDe = (paisId: string): Gobierno => gobiernos.get(paisId) ?? 'parlamentaria';
/** Cada cuántos años hay elecciones generales. */
export const LEGISLATURA: Record<string, number> = { gb: 5, fr: 5, it: 5, ie: 5, in: 5, za: 5, mx: 6, us: 4, pe: 5, uy: 5, au: 3, nz: 3, ph: 6, ve: 6, bo: 5, kr: 5 };
