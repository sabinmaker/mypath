/** Si estás en prisión o haciendo el servicio militar, y qué no puedes hacer mientras tanto. Solo lee, para que cualquier sistema pueda preguntar. */
import { ACCIONES, PASOS_PRESENCIALES } from '../datos/acciones';
import { SERVICIO_DE } from '../datos/lugares/servicio';
import { edadDe, persona } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';

export const condenaDe = (mundo: Mundo) => mundo.datos.justicia?.condena ?? null;
export const enPrision = (mundo: Mundo) => !!condenaDe(mundo);
export const enFilas = (mundo: Mundo) => mundo.datos.servicio?.actual ?? null;
/** Otra persona que cumple condena. */
export const estaPreso = (mundo: Mundo, id: string) => (id === mundo.protagonistaId ? enPrision(mundo) : (mundo.datos.justicia?.otros[id]?.hasta ?? 0) > mundo.anio);

const DENTRO = (mundo: Mundo) => (condenaDe(mundo)?.centro === 'menores' ? 'En el centro de menores no puedes' : 'En prisión no puedes');
/** Te has fugado y te buscan: no puedes dar tu nombre en ningún sitio. */
export const enFuga = (mundo: Mundo) => !!mundo.datos.prision?.fuga;
export const motivoPrision = (mundo: Mundo): string | null => (enPrision(mundo) ? DENTRO(mundo) : null);
/** Para lo que exige estar disponible: trabajar, estudiar, mudarse, competir… */
export const motivoAusente = (mundo: Mundo): string | null => motivoPrision(mundo) ?? (enFuga(mundo) ? 'Te están buscando' : enFilas(mundo) ? 'Estás haciendo el servicio militar' : null);

const AFICIONES_DENTRO = new Set(['escritura', 'musica', 'lectura', 'ajedrez', 'dibujo', 'yoga', 'gimnasio', 'idiomas', 'debate', 'manualidades', 'teatro']);
const PERMITIDO_DENTRO = /^(descansar|consulta|cuidado:|operacion:|rehabilitacion:|seguimiento:|prueba:|dar:|prestar:|pedir:|prision:)/;
const PERMITIDO_MENORES = /^(estudio:|examen:|acceso)/;
const FUERA_EN_FILAS = /^(viaje:|buscarSector|candidatura|entrevista|trabajo:|proyecto|autonomo:|curso:|examen:|estudio:|acceso|atleta:|politica:|marcharse|asilo|mudanza|fuera|centro|subasta|coleccion|concurso|realeza:)/;
export const enPersona = (accion: string) => !!ACCIONES.find((a) => a.id === accion)?.presencial || PASOS_PRESENCIALES.has(accion);

/** Por qué no puedes hacer algo por estar donde estás. `clave` es la de `Requisitos`. */
export function motivoDondeEstas(mundo: Mundo, clave: string): string | null {
  const c = condenaDe(mundo);
  if (c) {
    const [que, a, accion] = clave.split(':');
    const puede = PERMITIDO_DENTRO.test(clave) || (que === 'aficion' && AFICIONES_DENTRO.has(a!)) || (que === 'con' && (!enPersona(accion ?? '') || mundo.datos.vinculos.con[a!]?.papel === 'celda')) || (c.centro === 'menores' && PERMITIDO_MENORES.test(clave));
    return puede ? null : DENTRO(mundo);
  }
  return enFilas(mundo) && FUERA_EN_FILAS.test(clave) ? 'Estás haciendo el servicio militar' : null;
}

/** Un número fijo entre 0 y 1 para cada persona: así no cambia de un año a otro. */
const suerteFija = (id: string) => { let n = 2166136261; for (const c of `mili${id}`) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return ((n >>> 0) % 1000) / 1000; };
/** Si otra persona está ahora en el servicio militar de su país. */
export function haceServicio(mundo: Mundo, id: string): boolean {
  const p = persona(mundo, id), s = SERVICIO_DE[p.paisId];
  if (!s || p.origen || s.meses < 5) return false;
  const meses = p.sexo === 'hombre' ? s.meses : s.ellas;
  if (!meses || suerteFija(id) >= ((p.sexo === 'hombre' ? s.sorteo : s.sorteoEllas) ?? 1)) return false;
  const edad = edadDe(mundo, p), desde = Math.max(s.edad ?? 18, mundo.datos.ocupaciones.de[id]?.plan.fin ?? 0);
  return desde <= 27 && edad >= desde && edad < desde + (s.indefinido ? 6 : Math.max(1, Math.round(meses / 12)));
}

/** Antecedentes que siguen contando, de esa gravedad o más. */
export const antecedentesDe = (mundo: Mundo, desde: 1 | 2 | 3 = 1, categorias?: string[]) => (mundo.datos.justicia?.antecedentes ?? []).filter((a) => a.hasta > mundo.anio && a.gravedad >= desde && (!categorias || categorias.includes(a.categoria)));
export const motivoAntecedentes = (mundo: Mundo, desde: 1 | 2 | 3 = 2, categorias?: string[]): string | null => {
  const suyos = antecedentesDe(mundo, desde, categorias);
  return suyos.length ? `Con tus antecedentes no puedes hasta ${Math.max(...suyos.map((a) => a.hasta))}` : null;
};
