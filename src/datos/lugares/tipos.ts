import type { IdCultura } from './culturas';
import type { IdEscuela } from './escuelas';

export type Continente = 'Europa' | 'América del Norte' | 'América Central y Caribe' | 'América del Sur' | 'Asia' | 'África' | 'Oceanía';
export type Entorno = 'costa' | 'montana' | 'interior';

export interface Ciudad {
  id: string;
  nombre: string;
  paisId: string;
  /** Miles de habitantes. También decide cuánta gente nace en ella. */
  poblacion: number;
  /** Lo que cuesta vivir en ella respecto a una ciudad corriente de su país. */
  coste: number;
  entorno: Entorno;
  /** La ha escrito el jugador. */
  propia?: true;
  /** Precio de venta por metro, si no sigue la relación habitual con el alquiler. */
  venta?: number;
}

/** Cuánto se parece la sanidad a «gratis para todos». */
export interface Sanidad {
  tipo: 'publica' | 'mixta' | 'privada';
  /** De 0 a 1: lo que cura respecto a lo mejor. */
  calidad: number;
  /** Seguro médico al año de un adulto, en dinero del país. */
  seguro: number;
  /** Parte del precio de una clínica privada que se paga incluso en la vía normal. */
  copago: number;
}

export interface Leyes {
  trabajar: number;
  conducir: number;
  /** Hasta cuándo es obligatorio estudiar. */
  escolar: number;
  jubilacion: number;
  /** Dos personas del mismo sexo pueden casarse. */
  bodaIgualitaria: boolean;
  /** De 1 (abierto) a 3 (muy exigente) con quien viene de fuera. */
  visado: 1 | 2 | 3;
  /** Años de residencia para pedir la nacionalidad. */
  nacionalidad: number;
}

/**
 * Todo lo que distingue a un país. España vale 1: `precios: 1.4` es un 40 % más caro.
 * Las cantidades se expresan en la moneda del país, pero en la escala del euro: no hay cambio de divisas (D-25).
 */
export interface Pais {
  id: string;
  nombre: string;
  continente: Continente;
  moneda: string;
  simbolo: string;
  idioma: string;
  culturas: Partial<Record<IdCultura, number>>;
  precios: number;
  sueldos: number;
  /** Alquiler mensual y venta por metro cuadrado en una ciudad corriente. */
  alquiler: number;
  venta: number;
  /** Distancia entre los sueldos altos y los bajos. */
  abanico: number;
  /** Paro habitual, en tanto por ciento. */
  paro: number;
  esperanza: number;
  /** Cuánto se queda por el camino entre el sueldo de referencia de un puesto y lo que de verdad se cobra, respecto a España. Solo sirve para fijar los sueldos. */
  recorte: number;
  pension: number;
  ayudas: number;
  sanidad: Sanidad;
  escuela: IdEscuela;
  /** Curso universitario en un centro público y en uno privado. */
  universidad: [publica: number, privada: number];
  leyes: Leyes;
  /** Quien es de un país puede vivir sin permiso en los demás de su zona. */
  zonas: string[];
  ciudades: Ciudad[];
  /** Valores distintos en otros años. Vacío mientras solo exista la época actual (D-22). */
  cambios?: { hasta: number; valores: Partial<Omit<Pais, 'id' | 'cambios' | 'ciudades'>> }[];
}

type Extras = Partial<Pick<Pais, 'recorte' | 'pension' | 'ayudas' | 'escuela' | 'universidad' | 'zonas'>> & {
  sanidad?: [tipo: Sanidad['tipo'], calidad: number, seguro?: number, copago?: number];
  leyes?: Partial<Leyes>;
};

export const idDeNombre = (nombre: string) => nombre.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** «París 2100 1.5; Niza 340 1.15 c»: miles de habitantes, coste y, si toca, costa (c) o montaña (m). */
export function leerCiudades(paisId: string, texto: string): Ciudad[] {
  return texto.split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
    const m = /^(.+?) (\d+) ([\d.]+)(?: ([cm]))?$/.exec(x);
    if (!m) throw new Error(`Ciudad mal escrita: ${x}`);
    return { id: `${paisId}-${idDeNombre(m[1]!)}`, nombre: m[1]!, paisId, poblacion: Number(m[2]), coste: Number(m[3]), entorno: m[4] === 'c' ? 'costa' : m[4] === 'm' ? 'montana' : 'interior' };
  });
}

/** Cada continente aporta sus valores corrientes; la ficha solo dice en qué es distinto el país. */
export const fichero = (continente: Continente, corriente: Extras) => (
  id: string, nombre: string, [moneda, simbolo]: [string, string], idioma: string, culturas: Pais['culturas'],
  [precios, sueldos, alquiler, venta, abanico, paro, esperanza]: [number, number, number, number, number, number, number],
  propio: Extras, ciudades: string | Ciudad[],
): Pais => {
  const { sanidad: s, leyes, ...e } = { ...corriente, ...propio };
  const [tipo, calidad, seguro = 0, copago = 0] = s ?? ['publica', 0.95];
  return {
    id, nombre, continente, moneda, simbolo, idioma, culturas, precios, sueldos, alquiler, venta, abanico, paro, esperanza,
    recorte: 1, pension: 1, ayudas: 1, escuela: 'general', universidad: [1150, 9000], zonas: [], ...e,
    sanidad: { tipo, calidad, seguro, copago },
    leyes: { trabajar: 16, conducir: 18, escolar: 16, jubilacion: 65, bodaIgualitaria: false, visado: 2, nacionalidad: 5, ...corriente.leyes, ...leyes },
    ciudades: typeof ciudades === 'string' ? leerCiudades(id, ciudades) : ciudades,
  };
};
