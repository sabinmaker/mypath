/** Los equipos deportivos del centro en el que estudias. No se guardan: salen siempre iguales del nombre del centro. */
import { DEPORTES, type DeporteId } from '../datos/deportes/deportes';
import { costumbreDe, habitualEn, NIVEL_BECA, type EtapaDeporte } from '../datos/deportes/escolares';
import { paisPorId } from '../datos/paises';
import { tituloPorId } from '../datos/titulos';
import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import type { Curso } from './estudios';

/** De 0 a 1, siempre igual para ese centro. */
function propio(semilla: number, texto: string): number {
  let h = 2166136261 ^ semilla;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function etapaDeporte(c: Pick<Curso, 'etapa' | 'id' | 'adulto'>): EtapaDeporte | null {
  if (c.adulto || c.etapa === 'infantil' || c.etapa === 'oposicion') return null;
  if (c.etapa !== 'titulo') return c.etapa === 'primaria' ? 'primaria' : 'secundaria';
  return ['grado', 'master', 'doctorado'].includes(tituloPorId(c.id!).nivel) ? 'universidad' : 'profesional';
}
/** Los deportes con equipo en un centro. Casi nunca están todos: cada uno tiene los suyos. */
export function equiposDe(semilla: number, paisId: string, centro: Curso['centro'], etapa: EtapaDeporte): DeporteId[] {
  const { hay, cuantos: [min, max] } = costumbreDe(paisPorId(paisId)), clave = `${paisId}|${centro.nombre}`;
  if (propio(semilla, clave) * 100 >= hay[etapa][['publico', 'concertado', 'privado'].indexOf(centro.tipo)]!) return [];
  const cuantos = min + Math.floor(propio(semilla, `${clave}|n`) * (max - min + 1)), peso = habitualEn(paisId, centro.tipo);
  return DEPORTES.map((d) => ({ id: d.id, orden: propio(semilla, `${clave}|${d.id}`) ** (1 / peso[d.id]) })).sort((a, b) => b.orden - a.orden).slice(0, cuantos).map((x) => x.id);
}
/** Los colores de las camisetas de un centro. */
export function coloresDe(semilla: number, nombre: string): [string, string] {
  const tono = Math.floor(propio(semilla, `${nombre}|color`) * 360);
  return [`oklch(.5 .15 ${tono})`, propio(semilla, `${nombre}|claro`) < 0.5 ? '#ffffff' : `oklch(.85 .15 ${(tono + 160) % 360})`];
}
/** Lo que aporta tu centro a la suerte del equipo: hay sitios donde se entrena mejor. */
export const casta = (semilla: number, nombre: string) => propio(semilla, `${nombre}|casta`);
/** El centro en el que estudias ahora, si puede tener equipos. */
export function tuCentro(mundo: Mundo): { nombre: string; etapa: EtapaDeporte; equipos: DeporteId[]; exige: number; becas: boolean } | null {
  const c = mundo.datos.estudios.curso, etapa = c && etapaDeporte(c), yo = protagonista(mundo);
  if (!c || !etapa || yo.fallecimiento) return null;
  const { nivel } = costumbreDe(paisPorId(yo.paisId));
  return { nombre: c.centro.nombre, etapa, equipos: equiposDe(mundo.semilla, yo.paisId, c.centro, etapa), exige: nivel, becas: nivel >= 6 && etapa === 'universidad' };
}
/** Con quién juegas por tu centro, si es que juegas. */
export const equipoEscolar = (mundo: Mundo) => mundo.datos.atleta.equipo?.escolar ?? mundo.datos.atleta.individual?.escolar ?? null;
/** Donde el deporte universitario mueve dinero, a quien juega bien le pagan la matrícula. */
export function becaDeportiva(mundo: Mundo): boolean {
  const t = tuCentro(mundo);
  return !!t?.becas && equipoEscolar(mundo)?.centro === t.nombre && mundo.datos.atleta.nivel >= NIVEL_BECA;
}
