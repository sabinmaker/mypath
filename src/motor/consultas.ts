import type { Mundo, Persona } from './tipos';

export function persona(mundo: Mundo, id: string): Persona {
  const encontrada = mundo.personas[id];
  if (!encontrada) throw new Error(`No existe la persona ${id}`);
  return encontrada;
}

export const protagonista = (mundo: Mundo): Persona => persona(mundo, mundo.protagonistaId);

/** Años cumplidos o, si ha fallecido, edad a la que murió. */
export const edadDe = (mundo: Mundo, p: Persona): number =>
  p.fallecimiento ? p.fallecimiento.edad : mundo.anio - p.nacimiento.anio;

export const nombreCompleto = (p: Persona): string => `${p.nombre} ${p.apellidos}`;

const progenitor = (sexo: Persona['sexo']) => (mundo: Mundo, p: Persona): Persona | null =>
  p.progenitores.map((id) => persona(mundo, id)).find((x) => x.sexo === sexo) ?? null;

export const madreDe = progenitor('mujer');
export const padreDe = progenitor('hombre');
