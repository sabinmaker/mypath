import type { Atributo, Habilidad } from './caracter';
import type { Sector } from './oficios';

/**
 * Los delitos y la justicia de cada país, simplificados. Aquí solo hay nombres, gravedad y consecuencias: nunca cómo se
 * hace nada (D-71). Las cantidades van en euros de España y se ajustan al país. Las penas, en años.
 */
export type CategoriaDelito = 'economicos' | 'estafas' | 'robos' | 'atracos' | 'empresas' | 'sustancias' | 'agresiones' | 'propiedad' | 'graves';
export const CATEGORIAS_DELITO: Record<CategoriaDelito, string> = {
  economicos: 'Económicos', estafas: 'Estafas', robos: 'Robos', atracos: 'Atracos', empresas: 'De empresa', sustancias: 'Sustancias ilegales', agresiones: 'Agresiones', propiedad: 'Contra la propiedad', graves: 'Muy graves',
};
/** Contra quién o contra qué. `conocida`: alguien de tu vida. */
export type Objetivo = 'azar' | 'conocida' | 'empresa' | 'bien' | 'nadie';
export const GRAVEDAD = { 1: 'Leve', 2: 'Grave', 3: 'Muy grave' } as const;
export type Gravedad = keyof typeof GRAVEDAD;
/** Lo que hace falta para poder cometerlo. */
export type Exige = 'trabaja' | 'empresa' | 'inversiones';

export interface Delito {
  id: string;
  nombre: string;
  categoria: CategoriaDelito;
  gravedad: Gravedad;
  detalle: string;
  edad: number;
  objetivos: Objetivo[];
  exige?: Exige;
  /** Que salga bien, de 0 a 1, antes de contar tu habilidad. */
  sale: number;
  habilidad?: Habilidad;
  /** Lo que se saca si sale bien. */
  gana?: [number, number];
  /** Que te pillen en el momento, y que lo descubran cada año después. */
  enElActo: number;
  despues: number;
  /** Cuánto señala hacia ti, de 0 a 100. */
  pruebas: [number, number];
  multa: number;
  prision: [number, number];
  /** Lo que se cuenta en el diario. `{victima}` es a quién. */
  cuenta: string;
  /** Lo mismo, si es alguien de tu vida y no vale la frase de siempre. */
  aConocida?: string;
  /** Daña a una persona en su cuerpo o en su tranquilidad. */
  personal?: true;
  /** Lo robado no es dinero: hay que venderlo después. */
  botin?: string;
  /** No se elige: llega por otra vía. */
  oculto?: true;
}
const d = (categoria: CategoriaDelito, gravedad: Gravedad, id: string, nombre: string, detalle: string, x: Omit<Delito, 'id' | 'nombre' | 'categoria' | 'gravedad' | 'detalle'>): Delito => ({ id, nombre, categoria, gravedad, detalle, ...x });

export const DELITOS: Delito[] = [
  d('economicos', 2, 'caja', 'Quedarte dinero de tu empresa', 'Dinero de donde trabajas', { edad: 18, objetivos: ['empresa'], exige: 'trabaja', sale: 0.75, habilidad: 'negocios', gana: [3000, 18_000], enElActo: 0.1, despues: 0.3, pruebas: [50, 85], multa: 6000, prision: [0.5, 4], cuenta: 'Te has quedado dinero de {victima}. Has dormido mal toda la semana.' }),
  d('economicos', 2, 'privilegiada', 'Invertir con información secreta', 'Saber antes que nadie lo que va a pasar', { edad: 18, objetivos: ['nadie'], exige: 'inversiones', sale: 0.7, habilidad: 'negocios', gana: [8000, 60_000], enElActo: 0.02, despues: 0.12, pruebas: [30, 75], multa: 40_000, prision: [0.5, 4], cuenta: 'Has invertido sabiendo algo que no deberías saber.' }),
  d('economicos', 2, 'blanqueo', 'Mover dinero de origen dudoso', 'Para alguien que no hace preguntas ni las quiere', { edad: 18, objetivos: ['nadie'], sale: 0.8, habilidad: 'negocios', gana: [5000, 30_000], enElActo: 0.04, despues: 0.16, pruebas: [35, 80], multa: 30_000, prision: [1, 6], cuenta: 'Has movido un dinero que no era tuyo ni querías saber de quién era.' }),
  d('estafas', 1, 'timo', 'Vender algo que no existe', 'Cobrar por adelantado y no enviar nada', { edad: 14, objetivos: ['azar', 'conocida'], sale: 0.7, habilidad: 'social', gana: [80, 900], enElActo: 0.03, despues: 0.2, pruebas: [40, 80], multa: 900, prision: [0, 1], cuenta: 'Le has cobrado a {victima} por algo que no existe.' }),
  d('estafas', 2, 'inversionfalsa', 'Montar una inversión falsa', 'Prometer ganancias que no llegarán', { edad: 18, objetivos: ['azar', 'conocida'], sale: 0.55, habilidad: 'social', gana: [10_000, 90_000], enElActo: 0.05, despues: 0.3, pruebas: [50, 90], multa: 20_000, prision: [1, 6], cuenta: 'Has convencido a {victima} para poner dinero en un negocio que no existe.' }),
  d('estafas', 2, 'seguro', 'Fingir un accidente para cobrar', 'El seguro paga, si se lo cree', { edad: 18, objetivos: ['empresa'], sale: 0.55, habilidad: 'social', gana: [1500, 12_000], enElActo: 0.12, despues: 0.15, pruebas: [35, 75], multa: 4000, prision: [0.3, 3], cuenta: 'Has contado a {victima} un accidente que no ocurrió.' }),
  d('robos', 1, 'hurto', 'Llevarte algo de una tienda', 'Algo pequeño', { edad: 14, objetivos: ['empresa'], sale: 0.72, gana: [15, 180], enElActo: 0.26, despues: 0.03, pruebas: [30, 80], multa: 300, prision: [0, 0.5], cuenta: 'Te has llevado algo de {victima} sin pagar.' }),
  d('robos', 1, 'cartera', 'Quitarle la cartera a alguien', 'Entre la gente', { edad: 14, objetivos: ['azar', 'conocida'], sale: 0.6, gana: [20, 260], enElActo: 0.3, despues: 0.05, pruebas: [30, 75], multa: 500, prision: [0, 1], cuenta: 'Le has quitado la cartera a {victima}. Dentro había fotos.' }),
  d('robos', 2, 'casa', 'Entrar a robar en una casa', 'Cuando no hay nadie', { edad: 16, objetivos: ['azar', 'conocida'], sale: 0.6, gana: [500, 9000], enElActo: 0.2, despues: 0.14, pruebas: [30, 80], multa: 2500, prision: [1, 5], cuenta: 'Has entrado a robar en casa de {victima}.' }),
  d('robos', 2, 'coche', 'Robar un coche', 'Y venderlo después', { edad: 16, objetivos: ['bien', 'conocida'], sale: 0.55, botin: 'Un coche', gana: [1200, 9000], enElActo: 0.24, despues: 0.14, pruebas: [35, 80], multa: 2500, prision: [0.5, 4], aConocida: 'Has robado el coche de {victima}.', cuenta: 'Has robado un coche.' }),
  d('robos', 1, 'paquetes', 'Llevarte paquetes de los portales', 'Pedidos que esperaban a su dueño', { edad: 14, objetivos: ['azar', 'conocida'], sale: 0.7, gana: [20, 400], enElActo: 0.2, despues: 0.08, pruebas: [35, 85], multa: 400, prision: [0, 0.6], cuenta: 'Te has llevado un paquete a nombre de {victima}. Era un regalo.' }),
  d('robos', 1, 'bici', 'Robar una bicicleta', 'Alguien la echará de menos', { edad: 14, objetivos: ['bien', 'conocida'], sale: 0.68, gana: [90, 900], enElActo: 0.2, despues: 0.05, pruebas: [30, 75], multa: 500, prision: [0, 0.8], aConocida: 'Has robado la bicicleta de {victima}. Llevaba un timbre con forma de rana.', cuenta: 'Has robado una bicicleta. Llevaba un timbre con forma de rana.', botin: 'Una bicicleta' }),
  d('robos', 2, 'moto', 'Robar una moto', 'Se vende rápido y se busca igual de rápido', { edad: 16, objetivos: ['bien', 'conocida'], sale: 0.55, gana: [900, 6000], enElActo: 0.24, despues: 0.14, pruebas: [35, 80], multa: 2000, prision: [0.4, 3], aConocida: 'Has robado la moto de {victima}.', cuenta: 'Has robado una moto.', botin: 'Una moto' }),
  d('robos', 2, 'almacen', 'Vaciar un almacén', 'Mucha mercancía y mucha prisa', { edad: 18, objetivos: ['empresa'], sale: 0.5, gana: [3000, 26_000], enElActo: 0.24, despues: 0.2, pruebas: [35, 85], multa: 6000, prision: [1, 5], cuenta: 'Has robado en un almacén de {victima}.', botin: 'Cajas de mercancía' }),
  d('robos', 3, 'museo', 'Robar una obra de arte', 'Vale una fortuna, si encuentras a quien la quiera', { edad: 18, objetivos: ['empresa'], sale: 0.25, habilidad: 'ingenio', gana: [60_000, 700_000], enElActo: 0.42, despues: 0.3, pruebas: [40, 90], multa: 30_000, prision: [3, 10], cuenta: 'Has robado una obra de arte en {victima}. Ha salido en todas partes.', botin: 'Un cuadro muy famoso' }),
  d('atracos', 2, 'asalto', 'Asaltar a alguien en la calle', 'Por lo que lleve encima', { edad: 18, objetivos: ['azar', 'conocida'], sale: 0.62, gana: [30, 900], enElActo: 0.28, despues: 0.2, pruebas: [40, 85], multa: 2500, prision: [1, 4], aConocida: 'Has asaltado a {victima} en la calle. Te ha reconocido la voz enseguida.', cuenta: 'Has asaltado a {victima} en la calle. Te ha dado lo que llevaba, temblando.', personal: true }),
  d('atracos', 2, 'tienda', 'Atracar una tienda', 'Lo que haya en la caja', { edad: 18, objetivos: ['empresa'], sale: 0.55, gana: [200, 3500], enElActo: 0.3, despues: 0.25, pruebas: [45, 90], multa: 4000, prision: [1.5, 5], cuenta: 'Has atracado {victima}. Quien estaba en la caja no te ha mirado a la cara.' }),
  d('atracos', 2, 'gasolinera', 'Atracar una gasolinera', 'De noche y con cámaras', { edad: 18, objetivos: ['empresa'], sale: 0.5, gana: [400, 6000], enElActo: 0.32, despues: 0.28, pruebas: [50, 92], multa: 4500, prision: [1.5, 5], cuenta: 'Has atracado {victima}. No ha habido heridos.' }),
  d('atracos', 3, 'joyeria', 'Atracar una joyería', 'Mucho valor en muy poco sitio', { edad: 18, objetivos: ['empresa'], sale: 0.4, gana: [12_000, 120_000], enElActo: 0.4, despues: 0.32, pruebas: [50, 93], multa: 9000, prision: [3, 9], cuenta: 'Has atracado {victima}. No ha habido heridos.', botin: 'Un puñado de joyas' }),
  d('atracos', 3, 'atraco', 'Atracar un banco', 'Mucho dinero y mucho peligro', { edad: 18, objetivos: ['empresa'], sale: 0.35, gana: [15_000, 160_000], enElActo: 0.45, despues: 0.35, pruebas: [55, 95], multa: 10_000, prision: [4, 12], cuenta: 'Has atracado {victima}. No ha habido heridos.' }),
  d('atracos', 3, 'furgon', 'Asaltar un furgón de dinero', 'Va mucho dentro, y muy vigilado', { edad: 18, objetivos: ['empresa'], sale: 0.26, gana: [60_000, 500_000], enElActo: 0.5, despues: 0.42, pruebas: [58, 96], multa: 15_000, prision: [5, 14], cuenta: 'Has asaltado un furgón de {victima}. No ha habido heridos.' }),
  d('atracos', 3, 'casino', 'Atracar un casino', 'El golpe del que todo el mundo hablaría', { edad: 18, objetivos: ['empresa'], sale: 0.18, habilidad: 'ingenio', gana: [150_000, 1_400_000], enElActo: 0.55, despues: 0.45, pruebas: [55, 97], multa: 20_000, prision: [5, 15], cuenta: 'Has atracado {victima}. No ha habido heridos, y ya hay quien quiere hacer la película.' }),
  d('empresas', 2, 'soborno', 'Pagar a un funcionario', 'Para que tu empresa consiga un contrato', { edad: 18, objetivos: ['nadie'], exige: 'empresa', sale: 0.6, habilidad: 'negocios', gana: [15_000, 90_000], enElActo: 0.08, despues: 0.15, pruebas: [35, 80], multa: 30_000, prision: [1, 5], cuenta: 'Has pagado para que un contrato fuera para tu empresa.' }),
  d('empresas', 1, 'sincontrato', 'Tener trabajadores sin contrato', 'Más barato para ti y peor para ellos', { edad: 18, objetivos: ['nadie'], exige: 'empresa', sale: 0.92, gana: [4000, 20_000], enElActo: 0.05, despues: 0.25, pruebas: [55, 90], multa: 12_000, prision: [0, 1.5], cuenta: 'Tienes a gente trabajando sin contrato en tu empresa.' }),
  d('empresas', 2, 'imitaciones', 'Vender imitaciones como auténticas', 'Desde tu negocio', { edad: 18, objetivos: ['nadie'], exige: 'empresa', sale: 0.75, habilidad: 'negocios', gana: [5000, 35_000], enElActo: 0.08, despues: 0.2, pruebas: [45, 85], multa: 12_000, prision: [0.3, 3], cuenta: 'Tu negocio ha vendido imitaciones como si fueran auténticas.' }),
  d('sustancias', 1, 'posesion', 'Llevar sustancias ilegales', 'Para ti', { edad: 15, objetivos: ['nadie'], sale: 0.9, enElActo: 0.12, despues: 0.01, pruebas: [60, 95], multa: 600, prision: [0, 1], cuenta: 'Has comprado algo ilegal para probarlo con unos conocidos.' }),
  d('sustancias', 2, 'vender', 'Vender sustancias ilegales', 'A pequeña escala', { edad: 16, objetivos: ['nadie'], sale: 0.78, habilidad: 'negocios', gana: [1500, 14_000], enElActo: 0.14, despues: 0.25, pruebas: [40, 88], multa: 5000, prision: [1, 5], cuenta: 'Has empezado a vender sustancias ilegales en el barrio.' }),
  d('sustancias', 3, 'trafico', 'Trabajar para una red de tráfico', 'Es muy difícil salir', { edad: 18, objetivos: ['nadie'], sale: 0.6, gana: [20_000, 130_000], enElActo: 0.2, despues: 0.35, pruebas: [55, 95], multa: 50_000, prision: [4, 14], cuenta: 'Has hecho un trabajo para una red de tráfico. Ahora saben tu nombre.' }),
  d('agresiones', 1, 'pelea', 'Buscar pelea', 'Un altercado en la calle', { edad: 14, objetivos: ['azar', 'conocida'], sale: 0.55, enElActo: 0.3, despues: 0.1, pruebas: [35, 85], multa: 700, prision: [0, 0.8], cuenta: 'Te has peleado con {victima}.', personal: true }),
  d('agresiones', 1, 'amenazas', 'Amenazar a alguien', 'Que te tenga miedo', { edad: 14, objetivos: ['azar', 'conocida'], sale: 0.7, enElActo: 0.08, despues: 0.25, pruebas: [30, 75], multa: 800, prision: [0, 1], cuenta: 'Has amenazado a {victima}.', personal: true }),
  d('agresiones', 2, 'agresion', 'Agredir a alguien', 'Le harás daño de verdad', { edad: 16, objetivos: ['azar', 'conocida'], sale: 0.65, enElActo: 0.3, despues: 0.4, pruebas: [50, 92], multa: 5000, prision: [1, 5], cuenta: 'Has agredido a {victima}, que ha acabado en el hospital.', personal: true }),
  d('propiedad', 1, 'pintadas', 'Hacer pintadas', 'En una pared que no es tuya', { edad: 14, objetivos: ['bien', 'conocida'], sale: 0.85, habilidad: 'dibujo', enElActo: 0.16, despues: 0.03, pruebas: [30, 80], multa: 400, prision: [0, 0.2], aConocida: 'Has llenado de pintadas la puerta de {victima}.', cuenta: 'Has llenado una pared de pintadas.' }),
  d('propiedad', 1, 'destrozos', 'Romper algo de alguien', 'Por rabia', { edad: 14, objetivos: ['bien', 'conocida'], sale: 0.8, enElActo: 0.18, despues: 0.1, pruebas: [30, 80], multa: 900, prision: [0, 0.6], cuenta: 'Has roto algo que era de {victima}.' }),
  d('propiedad', 3, 'incendio', 'Provocar un incendio', 'Nadie sabe hasta dónde llegará', { edad: 18, objetivos: ['bien', 'conocida'], sale: 0.6, enElActo: 0.18, despues: 0.3, pruebas: [40, 90], multa: 25_000, prision: [3, 12], aConocida: 'Has provocado un incendio en casa de {victima}. No había nadie dentro.', cuenta: 'Has provocado un incendio. Se veía el humo desde todo {ciudad}.' }),
  d('graves', 3, 'secuestro', 'Secuestrar a alguien', 'Para pedir dinero', { edad: 18, objetivos: ['azar', 'conocida'], sale: 0.3, gana: [20_000, 120_000], enElActo: 0.5, despues: 0.55, pruebas: [65, 98], multa: 20_000, prision: [6, 16], aConocida: 'Has secuestrado a {victima}. Dos días después ha vuelto a su casa sin heridas, y sabe perfectamente quién ha sido.', cuenta: 'Has secuestrado a {victima}. Dos días después ha vuelto a su casa sin heridas.', personal: true }),
  d('graves', 3, 'homicidio', 'Quitarle la vida a alguien', 'No tiene vuelta atrás', { edad: 18, objetivos: ['azar', 'conocida'], sale: 0.55, enElActo: 0.4, despues: 0.6, pruebas: [60, 98], multa: 60_000, prision: [12, 28], cuenta: 'Has matado a {victima}. Nada va a volver a ser como antes.', personal: true }),
  // No se eligen: llegan por lo que pasa en tu vida.
  d('graves', 2, 'insumision', 'Negarte al servicio militar', '', { edad: 17, objetivos: ['nadie'], sale: 1, enElActo: 1, despues: 1, pruebas: [95, 95], multa: 3000, prision: [0.3, 2], cuenta: '', oculto: true }),
  d('graves', 2, 'banda', 'Pertenecer a una banda', '', { edad: 18, objetivos: ['nadie'], sale: 1, enElActo: 1, despues: 1, pruebas: [45, 88], multa: 15_000, prision: [2, 8], cuenta: '', oculto: true }),
  d('graves', 2, 'salida', 'Intentar salir del país sin permiso', '', { edad: 14, objetivos: ['nadie'], sale: 0, enElActo: 1, despues: 1, pruebas: [90, 90], multa: 0, prision: [2, 8], cuenta: '', oculto: true }),
];

export interface JusticiaPais {
  /** De 0 a 1: lo que se investiga y se descubre. */
  eficacia: number;
  /** Lo largas que son las penas, respecto a España. */
  dureza: number;
  /** Lo mismo, para las sustancias ilegales. */
  sustancias: number;
  /** Tope de años de una condena. */
  maxima: number;
  /** De 0 a 100: lo buena que es la defensa gratuita. */
  oficio: number;
}
const DUREZA: [number, string][] = [[0.65, 'no se fi dk is nl'], [0.8, 'de ch at be lu ie pt si hr'], [1.3, 'us sg cn vn my id th sa ae qa kw bh om ir iq eg ru by tr ph'], [1.6, 'kp er tm']];
const SUSTANCIAS: [number, string][] = [[0.35, 'nl pt uy ca ch cz de lu mt'], [0.8, 'es it be at'], [1.8, 'sg id my cn vn th sa ae qa kw bh om ir jp kr tw ph kp eg']];
const MAXIMA: [number, string][] = [[21, 'no'], [25, 'pt hr at se fi'], [30, 'it be fr ro bo pe co'], [50, 'us sg cn in ru ph tr sv kp']];
const segun = (tabla: [number, string][], id: string, normal: number) => tabla.find(([, ids]) => ids.split(' ').includes(id))?.[0] ?? normal;
export function justiciaDe({ id, sueldos }: { id: string; sueldos: number }): JusticiaPais {
  const rico = Math.min(1, sueldos);
  return { eficacia: 0.45 + rico * 0.4, dureza: segun(DUREZA, id, 1), sustancias: segun(SUSTANCIAS, id, 1.1), maxima: segun(MAXIMA, id, 40), oficio: Math.round(26 + rico * 24) };
}

/** Años que tarda en prescribir y años que duran los antecedentes, por gravedad. */
export const PRESCRIBE: Record<Gravedad, number> = { 1: 3, 2: 9, 3: 25 };
export const ANTECEDENTES: Record<Gravedad, number> = { 1: 2, 2: 6, 3: 15 };
/** Donde miran los antecedentes antes de contratar. */
export const SECTORES_VIGILADOS = new Set<Sector>(['seguridad', 'educacion', 'finanzas', 'derecho', 'publico', 'cuidados', 'sanidad']);
export const PROFESIONES_VIGILADAS = new Set(['medico', 'abogado', 'psicologo', 'profesor', 'asesor']);

/** Los tres abogados que se ofrecen, de menos a más. El coste va en euros de España, por gravedad 1. */
export const ABOGADOS: { calidad: [number, number]; experiencia: [number, number]; coste: [number, number] }[] = [
  { calidad: [38, 55], experiencia: [1, 6], coste: [900, 1800] },
  { calidad: [55, 74], experiencia: [6, 18], coste: [2600, 5200] },
  { calidad: [76, 95], experiencia: [14, 35], coste: [8000, 18_000] },
];

export type Rutina = 'estudiar' | 'trabajar' | 'discreto';
export const RUTINAS: Record<Rutina, { nombre: string; detalle: string }> = {
  estudiar: { nombre: 'Estudiar', detalle: 'Aprendes y mejora tu conducta. Puedes sacarte el título básico' },
  trabajar: { nombre: 'Trabajar en el taller', detalle: 'Un poco de dinero y buena conducta' },
  discreto: { nombre: 'Pasar desapercibido', detalle: 'Menos problemas con los demás' },
};
/** A partir de esta conducta se puede salir antes, cumplida esa parte de la condena. */
export const SALIR_ANTES = { conducta: 65, parte: 0.65 };

/** Robos y atracos se preparan: cuánto arriesgas, con quién vas y qué haces si algo se tuerce. Sin explicar nunca cómo se hacen. */
export const ES_GOLPE = new Set<CategoriaDelito>(['robos', 'atracos']);
export type Modo = 'poco' | 'normal' | 'todo';
export const MODOS: Record<Modo, { nombre: string; detalle: string; sale: number; pillan: number; gana: number }> = {
  poco: { nombre: 'Llevarte poco', detalle: 'Menos dinero y menos peligro', sale: 0.1, pillan: 0.7, gana: 0.5 },
  normal: { nombre: 'Lo justo', detalle: '', sale: 0, pillan: 1, gana: 1 },
  todo: { nombre: 'Ir a por todo', detalle: 'Mucho más dinero y mucho más peligro', sale: -0.12, pillan: 1.4, gana: 1.8 },
};
/** Ir con alguien ayuda, pero hay que repartir y esa persona sabe lo que hiciste. */
export const COMPLICE = { sale: 0.14, pillan: 0.9, parte: 0.5, cercania: 40, hablaCadaAnio: 0.03, delatar: 0.7 };
/** Qué atributos ayudan a que no te pillen en cada clase de delito. */
export const MANA: Record<CategoriaDelito, Atributo[]> = {
  robos: ['inteligencia', 'disciplina', 'fisico'], atracos: ['fisico', 'disciplina'], estafas: ['carisma', 'inteligencia'], economicos: ['inteligencia', 'disciplina'], empresas: ['inteligencia', 'carisma'],
  sustancias: ['carisma', 'disciplina'], agresiones: ['fisico', 'disciplina'], propiedad: ['fisico', 'disciplina'], graves: ['inteligencia', 'disciplina'],
};
/** Que te pillen: cuánto pesan tu maña y la suerte de esta vida, y cuánto suma cada delito que ya llevas este año, según su gravedad. */
export const PILLAR = { mana: 1.25, suerte: 0.85, minimo: 0.12, maximo: 2.6, repetir: { 1: 0.06, 2: 0.2, 3: 0.55 } as Record<Gravedad, number>, tope: 3.5 };
/** Cada golpe que sale bien enseña un poco, hasta un tope. */
export const OFICIO = { cada: 0.012, tope: 0.12 };
export type Reaccion = 'seguir' | 'irse' | 'dejarlo';
export interface Imprevisto { id: string; texto: string; seguir: [string, sale: number, pillan: number]; irse: [string, pillan: number]; dejarlo: string }
export const IMPREVISTOS: Imprevisto[] = [
  { id: 'alarma', texto: 'Ha empezado a sonar una alarma.', seguir: ['Seguir un momento más', -0.15, 1.5], irse: ['Irte con lo que tienes', 0.8], dejarlo: 'Dejarlo todo y marcharte' },
  { id: 'testigo', texto: 'Alguien se ha quedado mirando desde la acera de enfrente.', seguir: ['Seguir como si nada', -0.05, 1.3], irse: ['Acabar cuanto antes', 0.9], dejarlo: 'Marcharte con las manos vacías' },
  { id: 'mayor', texto: 'Aparece una persona mayor que se ha asustado muchísimo.', seguir: ['Seguir con lo tuyo', 0, 1.15], irse: ['Irte ya con lo que llevas', 0.9], dejarlo: 'Pararte a ayudarla' },
  { id: 'luces', texto: 'Se ven luces azules al final de la calle. Puede que no vengan por ti.', seguir: ['Arriesgarte a terminar', -0.05, 1.6], irse: ['Irte ahora mismo', 0.75], dejarlo: 'Dejarlo todo y marcharte' },
  { id: 'perro', texto: 'Un perro enorme te mira sin ladrar. Todavía.', seguir: ['Seguir muy despacio', -0.1, 1.35], irse: ['Coger lo que tengas a mano y salir', 0.8], dejarlo: 'Retirarte sin darle la espalda' },
  { id: 'conocido', texto: 'Alguien ha dicho tu nombre en voz alta.', seguir: ['Hacer como que no es contigo', 0, 1.6], irse: ['Terminar a medias', 0.7], dejarlo: 'Girarte y saludar, como si pasaras por allí' },
  { id: 'mas', texto: 'Hay mucho más de lo que esperabas, pero llevaría tiempo.', seguir: ['Quedarte a por todo', -0.12, 1.5], irse: ['Llevarte solo lo previsto', 1], dejarlo: 'Pensar en lo que supone y marcharte' },
  { id: 'dudas', texto: 'En el último momento te tiemblan las manos.', seguir: ['Hacerlo de todas formas', -0.08, 1.1], irse: ['Llevarte lo primero que veas', 0.85], dejarlo: 'Volverte a casa' },
];
export const HAY_IMPREVISTO = 0.45;
/** Lo que se paga por algo robado: recién robado, y cuando ya no se busca tanto. */
export const VENTA_BOTIN = { ya: 0.5, luego: 0.8, pillanYa: 0.16, pillanLuego: 0.05 };
/** Lo que se acorta la condena de quien se entrega. */
export const ENTREGARSE = 0.6;
/** Cada cuánto trae cola un delito. Entre una y otra pasan al menos `descanso` años, para que siga siendo una sorpresa. */
export const SECUELAS = { ya: 0.22, conocida: 0.4, despues: 0.13, descanso: 2 };
