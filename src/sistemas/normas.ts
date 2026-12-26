/** Las normas en vigor de cada país y a quién afectan. Solo lee, para que cualquier sistema pueda preguntar. */
import { AFICIONES_VETADAS, DESDE_CASA, EDAD_SOLTERAS, ESTUDIOS_DESDE, NORMAS, NORMAS_DE, PERMISO_VIAJAR, PLANES_VETADOS, SECTORES_ABIERTOS, TEXTOS_VETADOS, type Norma } from '../datos/lugares/normas';
import type { Oficio } from '../datos/oficios';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo, Persona } from '../motor/tipos';
import { elOtro, parejaActual } from './parentesco';

/** Para que alguien de tu familia te dé el visto bueno o te acompañe. */
export const CONFIANZA = 45;

export const hayNorma = (mundo: Mundo, paisId: string, n: Norma): boolean => !!NORMAS_DE[paisId]?.includes(n) && !mundo.datos.limites?.cambios[paisId]?.[n]?.levantada;
export const normasDe = (mundo: Mundo, paisId: string): Norma[] => (NORMAS_DE[paisId] ?? []).filter((n) => hayNorma(mundo, paisId, n));
/** Si esa norma limita a alguien allí donde vive. */
export const leAfecta = (mundo: Mundo, p: Pick<Persona, 'paisId' | 'sexo'>, n: Norma): boolean => (NORMAS[n].para === 'todos' || p.sexo === 'mujer') && hayNorma(mundo, p.paisId, n);
export const teAfecta = (mundo: Mundo, n: Norma): boolean => leAfecta(mundo, protagonista(mundo), n);

export const SIN_ESTUDIOS = 'Aquí las mujeres no pueden seguir estudiando después de primaria';
/** Quien tenía edad de instituto antes de que existiera la norma sí pudo estudiar. */
export const sinEstudios = (mundo: Mundo, p: Persona, edadInstituto: number): boolean => leAfecta(mundo, p, 'estudios') && p.nacimiento.anio + edadInstituto >= ESTUDIOS_DESDE;
/** Donde no hay música en público, alcohol ni partidos, tampoco hay salas así. */
export const sinSalas = (mundo: Mundo, paisId: string): boolean => (['musica', 'alcohol', 'partidos'] as const).some((n) => hayNorma(mundo, paisId, n));
export const oficioVetado = (mundo: Mundo, p: Persona, o: Oficio): boolean => (!!o.desde && (p.fallecimiento?.edad ?? edadDe(mundo, p)) < o.desde) || (o.id === 'exotico' && sinSalas(mundo, p.paisId)) || leAfecta(mundo, p, 'empleo') && (!SECTORES_ABIERTOS.has(o.sector) || !!o.aparte);

const vive = (p?: Persona) => !!p && !p.fallecimiento;
/** Tu marido si estás casada y, si no, tu padre o un hermano adulto. */
function quienDecide(mundo: Mundo, casada: boolean): Persona | null {
  const yo = protagonista(mundo), pareja = parejaActual(mundo, yo.id);
  if (casada) { const el = pareja?.tipo === 'matrimonio' ? persona(mundo, elOtro(pareja, yo.id)) : null; return el?.sexo === 'hombre' && vive(el) ? el : null; }
  return yo.progenitores.map((id) => mundo.personas[id]).find((p) => vive(p) && p!.sexo === 'hombre')
    ?? Object.values(mundo.personas).find((p) => p.id !== yo.id && p.sexo === 'hombre' && vive(p) && edadDe(mundo, p) >= 18 && p.progenitores.some((x) => yo.progenitores.includes(x))) ?? null;
}
const seLleva = (mundo: Mundo, p: Persona) => (mundo.datos.vinculos.con[p.id]?.cercania ?? 0) >= CONFIANZA;

/** Por qué no puedes salir del país o viajar lejos, según las normas de donde vives. */
export function motivoViaje(mundo: Mundo): string | null {
  const yo = protagonista(mundo), marido = quienDecide(mundo, true), el = marido ?? quienDecide(mundo, false);
  if (teAfecta(mundo, 'cerrado')) return 'Aquí no se puede salir del país sin permiso del Gobierno, y no lo dan';
  if (teAfecta(mundo, 'viajar')) return el && seLleva(mundo, el) ? null : `Aquí una mujer no puede viajar lejos sin un familiar${el ? `, y ${el.nombre} no quiere acompañarte` : ' que la acompañe'}`;
  if (!teAfecta(mundo, 'permisoViajar')) return null;
  const quienes = PERMISO_VIAJAR[yo.paisId];
  if (!el || (quienes === 'casadas' && !marido) || (quienes === 'solteras' && (marido || edadDe(mundo, yo) >= EDAD_SOLTERAS))) return null;
  return seLleva(mundo, el) ? null : `Aquí ${el.nombre} puede impedir que salgas del país, y no te da permiso`;
}
export function motivoEmpleo(mundo: Mundo): string | null {
  const marido = teAfecta(mundo, 'permisoTrabajar') ? quienDecide(mundo, true) : null;
  return marido && !seLleva(mundo, marido) ? `Aquí tu marido puede oponerse a que trabajes, y ${marido.nombre} lo ha hecho` : null;
}
export const motivoProfesion = (mundo: Mundo, id: string): string | null => motivoEmpleo(mundo) ?? (teAfecta(mundo, 'empleo') && !DESDE_CASA.has(id) ? 'Aquí una mujer solo puede hacerlo si es desde casa' : null);
export function motivoCasarse(mundo: Mundo): string | null {
  const el = teAfecta(mundo, 'permisoBoda') ? quienDecide(mundo, false) : null;
  return el && !seLleva(mundo, el) ? `Aquí hace falta el visto bueno de ${el.nombre}, y no lo da` : null;
}

const veta = (mundo: Mundo, de: Partial<Record<Norma, { has(id: string): boolean }>>, id: string): string | null => {
  const n = (Object.keys(de) as Norma[]).find((x) => de[x]!.has(id) && teAfecta(mundo, x));
  return n ? (NORMAS[n].para === 'mujeres' ? 'Aquí las mujeres no pueden' : 'Aquí no está permitido') : null;
};
export const planVetado = (mundo: Mundo, id: string) => veta(mundo, PLANES_VETADOS, id);
export const aficionVetada = (mundo: Mundo, id: string) => veta(mundo, AFICIONES_VETADAS, id);
/** Si lo que cuenta un suceso no podría pasar aquí. */
export const noPega = (mundo: Mundo, texto: string): boolean => !!NORMAS_DE[protagonista(mundo).paisId] && (Object.keys(TEXTOS_VETADOS) as Norma[]).some((n) => teAfecta(mundo, n) && TEXTOS_VETADOS[n]!.test(texto));
