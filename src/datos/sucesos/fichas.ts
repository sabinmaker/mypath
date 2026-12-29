import type { DeporteId } from '../deportes/deportes';
import type { Trato } from '../../sistemas/trato';
import type { Fechado } from '../epocas';
import type { Atributo, Habilidad } from '../caracter';
import type { Adiccion, Grado, Habito } from '../habitos';
import type { Especie } from '../mascotas';

/** Consecuencias duraderas. `cadaAnio` se aplica todos los años mientras la huella exista; `dura`, si está, son los años que tarda en irse. */
export const HUELLAS: Record<string, { nombre: string; cadaAnio?: { salud?: number; felicidad?: number; dinero?: [string, number]; reputacion?: number }; dura?: number }> = {
  guitarra: { nombre: 'Tocas la guitarra', cadaAnio: { felicidad: 0.5 } },
  huerto: { nombre: 'Cuidas un huerto', cadaAnio: { salud: 0.5, felicidad: 1 } },
  cicatriz: { nombre: 'Un dolor que vuelve con el frío', cadaAnio: { salud: -0.8, felicidad: -0.5 }, dura: 12 },
  heroe: { nombre: 'La gente recuerda lo que hiciste', cadaAnio: { felicidad: 1, reputacion: 1.5 }, dura: 10 },
  verguenza: { nombre: 'Algo que preferirías que se olvidara', cadaAnio: { felicidad: -1.5, reputacion: -1 }, dura: 5 },
  secreto: { nombre: 'Guardas un secreto incómodo', cadaAnio: { felicidad: -1 }, dura: 15 },
  ahijado: { nombre: 'Ayudas a alguien a estudiar', cadaAnio: { felicidad: 1.2, dinero: ['Ayuda a un estudiante', -600] }, dura: 4 },
  derechos: { nombre: 'Cobras derechos de autor', cadaAnio: { felicidad: 0.5, dinero: ['Derechos de autor', 900] }, dura: 12 },
  campeon: { nombre: 'Ganaste un título y todavía lo cuentas', cadaAnio: { felicidad: 1, reputacion: 0.5 }, dura: 6 },
  miedo: { nombre: 'Un susto que no se te quita', cadaAnio: { felicidad: -1.5 }, dura: 4 },
};

/** Con quién ocurre un suceso. `interes`: alguien con quien podría surgir algo. */
export type Compania =
  | 'amigo' | 'mejorAmigo' | 'conocido' | 'enemigo' | 'interes' | 'pareja' | 'ex'
  | 'hermano' | 'hijo' | 'hijoPequeno' | 'hijoAdulto' | 'nieto' | 'abuelo' | 'familiar'
  | 'progenitor' | 'hermanoLejos' | 'hermanastro' | 'hijoAdolescente' | 'politica'
  | 'gemelo' | 'gemeloIgual' | 'hijoGemelo'
  | 'creador'
  | 'companeroClase' | 'profesor' | 'companeroTrabajo' | 'jefe' | 'directivo' | 'cliente' | 'aCargo';

/** En qué momento de tu vida puede ocurrir. */
export type Situacion = 'mandas' | 'prestigioso' | 'autonomo' | 'militar' | 'politico' | 'deportePro' | 'enEquipo' | 'sinPartido' | 'empresaPrivada' | 'colegio' | 'superior' | 'trabaja' | 'paro' | 'jubilado' | 'casaPropia' | 'alquila' | 'conCoche' | 'conDinero' | 'apuros'
  | 'preso' | 'mili' | 'conAntecedentes' | 'crisis' | 'conNegocio' | 'buenaFama' | 'malaFama' | 'deportista' | 'artista' | 'sinPareja' | 'conPareja' | 'conHijos' | 'conviven' | 'padresSeparados' | 'conHermanos'
  | 'creador' | 'creadorConocido' | 'creadorGrande' | 'conocido' | 'famoso'
  | 'fuma' | 'noFuma' | 'bebe' | 'noBebe' | 'noApuesta' | 'noPantallas' | 'activo' | 'parado' | 'comeMal' | 'conPerro' | 'sinPerro' | 'conMascota' | 'enfermo' | 'lesionado';

/**
 * Dónde surge un imprevisto. Quien añada una actividad nueva solo tiene que decir qué momentos tiene;
 * quien añada un momento, escribir sus fichas y su frecuencia en `ritmo.ts`.
 */
export type Momento = 'viaje' | 'vacaciones' | 'restaurante' | 'deporte' | 'fiesta' | 'trabajo' | 'entrevista' | 'cultura' | 'arte' | 'estudio' | 'naturaleza' | 'casa' | 'solidario' | 'juego' | 'descanso' | 'mascota' | 'compras' | 'redes';
/** Los cotidianos dan ambiente, los importantes piden una decisión y los extraordinarios cambian una vida. */
export type Categoria = 'cotidiano' | 'importante' | 'extraordinario';

export interface Efecto {
  energia?: number;
  /** Lo que se dice de ti. */
  reputacion?: number;
  /** Lo conocido que eres. */
  popularidad?: number;
  /** Seguidores que ganas o pierdes, en tanto por uno, en tu cuenta principal. */
  seguidores?: number;
  /** Una marca paga una campaña: 1 es lo que vale hoy, `{campana}` en el texto. */
  campana?: number;
  /** Publicáis algo juntos. */
  colabora?: true;
  /** Te llega una oferta de trabajo mejor de lo normal, o la de un oficio concreto. */
  oferta?: true | string;
  /** Lo que gana o pierde tu nombre en la profesión y ante los votantes. */
  prestigio?: number;
  apoyo?: number;
  /** Has cometido ese delito: puede descubrirse más adelante. */
  delito?: string;
  /** Te detienen en el acto por ese delito, que sí has cometido. */
  detenido?: string;
  /** Señala más o menos hacia ti por el delito del que viene el suceso. */
  rastro?: number;
  /** Se descubre ese delito. */
  descubren?: true;
  /** Te acusan de algo que no has hecho. */
  acusado?: string;
  /** Otra empresa te hace una oferta. */
  externa?: true;
  /** Entras en un partido. */
  partido?: true;
  /** Consecuencia aplazada: ese suceso llega entre tantos y tantos años después. */
  luego?: [sucesoId: string, min: number, max: number];
  salud?: number;
  felicidad?: number;
  /** Añade una huella. */
  deja?: string;
  /** Elimina una huella. */
  quita?: string;
  atributos?: Partial<Record<Atributo, number>>;
  habilidad?: [Habilidad, number];
  /** Empuja tu forma de ser hacia un rasgo. Con 5 puntos, se queda. */
  caracter?: [rasgo: string, puntos: number];
  /** Cambia el vínculo con la persona del suceso. */
  cercania?: number;
  /** Lo que deja en vuestra confianza, el respeto o los enfados. */
  trato?: Partial<Trato>;
  /** Concepto e importe en precios de España; negativo si lo pagas tú. */
  dinero?: [string, number];
  rendimiento?: number;
  romance?: 'empezar' | 'casarse' | 'romper' | /** Os vais juntos de la fiesta. */ 'noche';
  /** Empieza o aumenta una dependencia, o la deja. */
  adiccion?: [Adiccion, number];
  supera?: Adiccion;
  habito?: [Habito, Grado];
  mascota?: Especie;
  /** Te quedas con un recuerdo que no se vende. Si hay alguien en el suceso y `suyo`, era de esa persona. */
  recuerdo?: string;
  suyo?: true;
  /** Presenta a alguien nuevo, con esa cercanía, que pasa a ser `{persona}`. */
  conoce?: number;
  /** Con `conoce`: alguien sin pareja que te gusta y a quien le gustas. */
  flechazo?: true;
}

export interface Resultado extends Efecto {
  peso: number;
  texto: string;
}

export interface Opcion {
  id: string;
  texto: string;
  /** Solo aparece si tienes ese rasgo. */
  solo?: string;
  /** Si existe, el primer resultado es el éxito y el segundo, el fracaso. */
  prueba?: { de: Atributo | Habilidad; dificultad: number };
  resultados: Resultado[];
}

export interface FichaSuceso extends Efecto, Fechado {
  /** Solo le pasa a quien vive de ese deporte; `solo`, a quien compite sin equipo. */
  deporte?: DeporteId | 'solo';
  id: string;
  /** Edad mínima y máxima. */
  edad: [number, number];
  texto: string;
  peso: number;
  /** Se apunta como recuerdo importante. */
  importante?: boolean;
  /** Sin este dato: importante si hay que decidir, cotidiano si no. */
  categoria?: Categoria;
  /** Solo surge mientras haces algo de esta clase. */
  momentos?: Momento[];
  /** Y, además, solo con esas actividades concretas. */
  claves?: string[];
  /** Solo llega como consecuencia aplazada de otro. */
  encadenado?: true;
  /** La persona del suceso puede vivir en otra ciudad. */
  aDistancia?: true;
  /** Exige haber tomado antes esa decisión, hace al menos tantos años. */
  tras?: [sucesoId: string, opciones: string, anios: number];
  /** Sin este dato, solo puede ocurrir una vez en la vida. */
  repetirTras?: number;
  necesita?: string;
  impide?: string;
  /** Exige que esa persona siga viva. */
  familiar?: 'madre' | 'padre';
  con?: Compania;
  /** Si son varias, hacen falta todas. */
  si?: Situacion | Situacion[];
  /** Quien tiene alguno de estos rasgos lo vive más a menudo. */
  atrae?: string[];
  /** Si las tiene, es una decisión del jugador. */
  opciones?: Opcion[];
}

type Extra = Partial<Omit<FichaSuceso, 'id' | 'edad' | 'texto' | 'opciones'>>;
type TextoOpcion = string | Pick<Opcion, 'texto' | 'solo' | 'prueba'>;

export const categoriaDe = (s: FichaSuceso): Categoria => s.categoria ?? (s.opciones ? 'importante' : 'cotidiano');

export const pasa = (id: string, min: number, max: number, texto: string, extra: Extra = {}): FichaSuceso => ({
  id, edad: [min, max], texto, peso: 1, ...extra,
});

export const elige = (
  id: string, min: number, max: number, texto: string,
  opciones: [TextoOpcion, ...resultados: [peso: number, texto: string, efecto?: Efecto][]][],
  extra: Extra = {},
): FichaSuceso => ({
  id, edad: [min, max], texto, peso: 1, ...extra,
  opciones: opciones.map(([t, ...resultados], i) => ({
    id: String.fromCharCode(97 + i), ...(typeof t === 'string' ? { texto: t } : t),
    resultados: resultados.map(([peso, r, efecto]) => ({ peso, texto: r, ...efecto })),
  })),
});
