import { AFRICA } from './lugares/africa';
import { AMERICA } from './lugares/america';
import { ASIA } from './lugares/asia';
import { EUROPA } from './lugares/europa';
import { OCEANIA } from './lugares/oceania';
import type { Ciudad, Continente, Entorno, Pais } from './lugares/tipos';

export type { Ciudad, Continente, Entorno, Pais } from './lugares/tipos';

/** Para añadir un país basta con escribir su ficha en el archivo de su continente. */
export const PAISES: Pais[] = [...EUROPA, ...AMERICA, ...ASIA, ...AFRICA, ...OCEANIA].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
export const CONTINENTES: Continente[] = ['Europa', 'América del Norte', 'América Central y Caribe', 'América del Sur', 'Asia', 'África', 'Oceanía'];

const paises = new Map(PAISES.map((p) => [p.id, p]));
const ciudades = new Map(PAISES.flatMap((p) => p.ciudades.map((c) => [c.id, c] as const)));

export function paisPorId(id: string): Pais {
  const pais = paises.get(id);
  if (!pais) throw new Error(`No existe el país ${id}`);
  return pais;
}

/** Cuánto cuesta vivir en una ciudad que escribe el jugador, frente a una corriente de su país. */
export const NIVELES_CIUDAD = { barata: { nombre: 'Barata', coste: 0.7 }, normal: { nombre: 'Como la mayoría', coste: 1 }, cara: { nombre: 'Cara', coste: 1.45 } } as const;
export const TAMANOS_CIUDAD = { pueblo: { nombre: 'Pueblo', poblacion: 4 }, pequena: { nombre: 'Ciudad pequeña', poblacion: 45 }, mediana: { nombre: 'Ciudad mediana', poblacion: 220 }, grande: { nombre: 'Ciudad grande', poblacion: 1200 } } as const;
export const ENTORNOS: Record<Entorno, string> = { interior: 'Interior', costa: 'Costa', montana: 'Montaña' };
export interface CiudadPropia { paisId: string; nombre: string; tamano: keyof typeof TAMANOS_CIUDAD; entorno: Entorno; nivel: keyof typeof NIVELES_CIUDAD }

const MARCA = 'mia';
export const limpiarCiudad = (nombre: string) => nombre.replace(/[^\p{L}\p{M}\d .,'’()-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 32).trim().replace(/^\p{Ll}/u, (c) => c.toUpperCase());

/** Una ciudad escrita a mano lleva su ficha en el propio identificador, así que se guarda con la partida sin nada más. */
export const idCiudadPropia = (c: CiudadPropia) => [MARCA, c.paisId, c.tamano, c.entorno, c.nivel, limpiarCiudad(c.nombre)].join('|');

export function motivoNoCiudad(c: CiudadPropia): string | null {
  const nombre = limpiarCiudad(c.nombre);
  if (nombre.length < 2 || !/\p{L}{2}/u.test(nombre)) return 'Escribe el nombre de la ciudad';
  return paisPorId(c.paisId).ciudades.some((x) => x.nombre.localeCompare(nombre, 'es', { sensitivity: 'base' }) === 0) ? 'Esa ciudad ya está en la lista' : null;
}

export function ciudadPorId(id: string): Ciudad {
  const conocida = ciudades.get(id);
  if (conocida) return conocida;
  const [marca, paisId = '', tamano, entorno, nivel, nombre] = id.split('|');
  const t = TAMANOS_CIUDAD[tamano as CiudadPropia['tamano']], n = NIVELES_CIUDAD[nivel as CiudadPropia['nivel']];
  if (marca !== MARCA || !paises.has(paisId) || !t || !n || !ENTORNOS[entorno as Entorno] || !nombre) throw new Error(`No existe la ciudad ${id}`);
  const ciudad: Ciudad = { id, nombre, paisId, poblacion: t.poblacion, coste: n.coste, entorno: entorno as Entorno, propia: true };
  ciudades.set(id, ciudad);
  return ciudad;
}

/** Lo mismo que la ficha, con los valores de otro año si el país los tiene. */
export function paisEnAnio(id: string, anio: number): Pais {
  const pais = paisPorId(id), antes = pais.cambios?.find((c) => anio <= c.hasta);
  return antes ? { ...pais, ...antes.valores } : pais;
}

export const describirTamano = (c: Ciudad) => (c.poblacion < 12 ? 'Pueblo' : c.poblacion < 100 ? 'Ciudad pequeña' : c.poblacion < 500 ? 'Ciudad mediana' : c.poblacion < 3000 ? 'Ciudad grande' : 'Gran metrópoli');
