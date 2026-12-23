/** Colores, rasgos y prendas con los que se compone el aspecto de cada persona. */
import type { Sexo } from '../motor/tipos';
import type { Barba, Peinado } from './peinados';

/** Frecuencia de cada color según el origen: europeo, africano y asiático. */
type Frecuencia = [number, number, number];
export interface ColorPelo { nombre: string; color: string; frecuencia: Frecuencia; tinte?: true }
export const PELOS = {
  azabache: { nombre: 'Azabache', color: '#0d0b0c', frecuencia: [3, 55, 45] },
  negro: { nombre: 'Negro', color: '#17120f', frecuencia: [9, 32, 40] },
  castanoNegro: { nombre: 'Castaño muy oscuro', color: '#2a1b14', frecuencia: [19, 10, 13] },
  castanoOscuro: { nombre: 'Castaño oscuro', color: '#3d2619', frecuencia: [22, 2, 2] },
  chocolate: { nombre: 'Chocolate', color: '#4c2c1c', frecuencia: [10, 1, 0] },
  castano: { nombre: 'Castaño', color: '#5f3d27', frecuencia: [15, 0, 0] },
  castanoCeniza: { nombre: 'Castaño ceniza', color: '#62503f', frecuencia: [6, 0, 0] },
  castanoClaro: { nombre: 'Castaño claro', color: '#7d5836', frecuencia: [9, 0, 0] },
  caoba: { nombre: 'Caoba', color: '#5a2115', frecuencia: [2, 0, 0] },
  cobrizo: { nombre: 'Cobrizo', color: '#93431c', frecuencia: [2, 0, 0] },
  pelirrojo: { nombre: 'Pelirrojo', color: '#b4521f', frecuencia: [2, 0, 0] },
  rubioFresa: { nombre: 'Rubio rojizo', color: '#c98852', frecuencia: [1, 0, 0] },
  rubioOscuro: { nombre: 'Rubio oscuro', color: '#93703f', frecuencia: [6, 0, 0] },
  rubioMiel: { nombre: 'Rubio miel', color: '#b78a4a', frecuencia: [3, 0, 0] },
  rubio: { nombre: 'Rubio dorado', color: '#d1aa63', frecuencia: [3, 0, 0] },
  rubioCeniza: { nombre: 'Rubio ceniza', color: '#b9a27c', frecuencia: [2, 0, 0] },
  rubioClaro: { nombre: 'Rubio muy claro', color: '#e5cf9e', frecuencia: [1, 0, 0] },
  platino: { nombre: 'Platino', color: '#e8e0d0', frecuencia: [0, 0, 0], tinte: true },
  plateado: { nombre: 'Plateado', color: '#a9adb3', frecuencia: [0, 0, 0], tinte: true },
  rojo: { nombre: 'Rojo intenso', color: '#a3121c', frecuencia: [0, 0, 0], tinte: true },
  rosa: { nombre: 'Rosa', color: '#d9759b', frecuencia: [0, 0, 0], tinte: true },
  morado: { nombre: 'Morado', color: '#5c2c80', frecuencia: [0, 0, 0], tinte: true },
  azulTinte: { nombre: 'Azul', color: '#1f4d9c', frecuencia: [0, 0, 0], tinte: true },
  turquesa: { nombre: 'Turquesa', color: '#1d8a8c', frecuencia: [0, 0, 0], tinte: true },
  verdeTinte: { nombre: 'Verde', color: '#2f7a45', frecuencia: [0, 0, 0], tinte: true },
} satisfies Record<string, ColorPelo>;
export type Pelo = keyof typeof PELOS;

export interface ColorOjos { nombre: string; muestra: string; frecuencia: Frecuencia }
export const OJOS = {
  negro: { nombre: 'Casi negros', muestra: '#1f1410', frecuencia: [4, 48, 40] },
  marronOscuro: { nombre: 'Marrón oscuro', muestra: '#3b2314', frecuencia: [22, 40, 42] },
  marron: { nombre: 'Marrones', muestra: '#5b3719', frecuencia: [27, 10, 15] },
  caramelo: { nombre: 'Caramelo', muestra: '#8a5a2b', frecuencia: [10, 1, 2] },
  ambar: { nombre: 'Ámbar', muestra: '#b7772a', frecuencia: [2, 0, 0] },
  avellana: { nombre: 'Avellana', muestra: '#7c6a35', frecuencia: [9, 1, 1] },
  oliva: { nombre: 'Verde oliva', muestra: '#67703d', frecuencia: [4, 0, 0] },
  verde: { nombre: 'Verdes', muestra: '#3f7d49', frecuencia: [4, 0, 0] },
  verdeGris: { nombre: 'Verde grisáceo', muestra: '#7f9a86', frecuencia: [2, 0, 0] },
  turquesa: { nombre: 'Azul verdoso', muestra: '#3f8f94', frecuencia: [2, 0, 0] },
  azul: { nombre: 'Azules', muestra: '#3f74b0', frecuencia: [6, 0, 0] },
  azulClaro: { nombre: 'Azul claro', muestra: '#7fb0d6', frecuencia: [4, 0, 0] },
  azulIntenso: { nombre: 'Azul intenso', muestra: '#22479a', frecuencia: [1, 0, 0] },
  gris: { nombre: 'Grises', muestra: '#8a929a', frecuencia: [2, 0, 0] },
  grisAzulado: { nombre: 'Gris azulado', muestra: '#6f869f', frecuencia: [2, 0, 0] },
  violeta: { nombre: 'Gris violáceo', muestra: '#7c74a3', frecuencia: [0.3, 0, 0] },
} satisfies Record<string, ColorOjos>;
export type Ojos = keyof typeof OJOS;

/** Tonos de piel de muestra, de menos a más melanina (0 a 100). */
export const TONOS: { melanina: number; color: string }[] = [
  { melanina: 0, color: '#f3d3c1' }, { melanina: 12, color: '#ebc0a4' }, { melanina: 25, color: '#dfac88' }, { melanina: 38, color: '#cc946c' },
  { melanina: 50, color: '#b27a53' }, { melanina: 62, color: '#935f3f' }, { melanina: 74, color: '#74472f' }, { melanina: 87, color: '#553223' }, { melanina: 100, color: '#3b231a' },
];

/**
 * Rasgos continuos de la cara, de −100 a 100. Cada uno lleva la cara hacia un extremo o el otro.
 * El orden no se puede cambiar: las partidas guardan los valores por posición.
 */
export const RASGOS_CARA: { id: string; nombre: string }[] = [
  { id: 'cara', nombre: 'Forma de la cara' },
  { id: 'redondez', nombre: 'Redondez' },
  { id: 'alto', nombre: 'Largo de la cara' },
  { id: 'pomulos', nombre: 'Pómulos' },
  { id: 'mejillas', nombre: 'Mejillas' },
  { id: 'mandibula', nombre: 'Mandíbula' },
  { id: 'menton', nombre: 'Mentón' },
  { id: 'altoMenton', nombre: 'Altura del mentón' },
  { id: 'ojos', nombre: 'Tamaño de los ojos' },
  { id: 'rasgados', nombre: 'Inclinación de los ojos' },
  { id: 'separacion', nombre: 'Separación de los ojos' },
  { id: 'parpado', nombre: 'Párpados' },
  { id: 'cejas', nombre: 'Altura de las cejas' },
  { id: 'anguloCejas', nombre: 'Ángulo de las cejas' },
  { id: 'narizAncha', nombre: 'Ancho de la nariz' },
  { id: 'narizLarga', nombre: 'Largo de la nariz' },
  { id: 'puente', nombre: 'Puente de la nariz' },
  { id: 'punta', nombre: 'Punta de la nariz' },
  { id: 'aletas', nombre: 'Aletas de la nariz' },
  { id: 'boca', nombre: 'Ancho de la boca' },
  { id: 'labioSuperior', nombre: 'Labio superior' },
  { id: 'labioInferior', nombre: 'Labio inferior' },
  { id: 'comisuras', nombre: 'Comisuras' },
  { id: 'orejas', nombre: 'Orejas' },
  { id: 'orejasTam', nombre: 'Tamaño de las orejas' },
  { id: 'frente', nombre: 'Frente' },
  { id: 'cuello', nombre: 'Cuello' },
];

export const TEXTURAS_PELO = ['Liso', 'Ondulado', 'Rizado', 'Muy rizado'];
export const CEJAS = 12;
export const GAFAS = ['Sin gafas', 'Redondas', 'Rectangulares', 'Al aire', 'De pasta'];

/** Peinados que se sortean a cada sexo; en la creación de personaje se puede elegir cualquiera. */
export const PEINADOS_DE: Record<Sexo, Partial<Record<Peinado, number>>> = {
  hombre: {
    corto: 12, militar: 6, rapado: 4, texturizado: 9, cesar: 5, tupe: 7, engominado: 5, degradado: 9, cresta: 1, hongo: 2, desenfadado: 8, cortina: 5, garcon: 2, melenita: 2, larga: 1, mono: 1,
    afro: 6, afroCorto: 14, rastas: 5, pegadas: 5, trencitas: 2,
  },
  mujer: {
    pixie: 4, garcon: 3, bob: 7, bobFlequillo: 5, melenita: 9, melenitaCapas: 8, larga: 10, largaLado: 11, largaFlequillo: 6, largaAtras: 5, leonina: 6, cola: 5, colaAlta: 5, mono: 4, monoAlto: 4, dosMonos: 1,
    trenza: 5, dosTrenzas: 3, dosColas: 1, semirrecogido: 6, cortina: 2, afro: 9, afroCorto: 6, afroGrande: 9, rastas: 4, trencitas: 9, pegadas: 5,
  },
};
/** Peinados que solo salen con el pelo muy rizado; y los que el pelo muy rizado no permite. */
export const SOLO_MUY_RIZADO: Peinado[] = ['afro', 'afroCorto', 'afroGrande', 'rastas', 'pegadas', 'trencitas'];
export const NO_MUY_RIZADO: Peinado[] = ['corto', 'texturizado', 'cesar', 'tupe', 'engominado', 'hongo', 'desenfadado', 'cortina', 'garcon', 'pixie', 'bob', 'bobFlequillo', 'melenita', 'melenitaCapas', 'larga', 'largaLado', 'largaFlequillo', 'largaAtras', 'semirrecogido', 'colaAlta', 'cola'];

export const BARBAS_DE: Record<Barba, number> = { afeitado: 40, sombra: 20, bigote: 5, perilla: 7, corta: 15, poblada: 9, larga: 2 };

/** Todas las prendas que se pueden llevar. */
export const PRENDAS = {
  female_casualsuit01: 'Camiseta entallada', female_casualsuit02: 'Camiseta de cuello redondo', female_elegantsuit01: 'Blusa de rayas', toigo_female_suit: 'Traje de chaqueta',
  male_casualsuit01: 'Camisa lisa', male_casualsuit02: 'Camiseta de manga larga', male_casualsuit03: 'Camisa de rayas', male_casualsuit04: 'Camiseta con ribete', male_casualsuit05: 'Chaqueta con bolsillos',
  male_casualsuit06: 'Camiseta básica', male_elegantsuit01: 'Traje con corbata', male_worksuit01: 'Peto de trabajo', 'toigo_male_double-breasted_suit': 'Traje cruzado',
} satisfies Record<string, string>;
export type Prenda = keyof typeof PRENDAS;

/** El estilo personal decide qué se pone cada persona y con qué colores. */
export type Estilo = 'informal' | 'deportivo' | 'clasico' | 'elegante' | 'aventurero';
export interface FichaEstilo { nombre: string; detalle: string; prendas: Record<Sexo, Prenda[]>; telas: string[]; /** Lo que suma o resta a la apariencia. */ gracia: number; peso: number }
export const ESTILOS: Record<Estilo, FichaEstilo> = {
  informal: { nombre: 'Informal', detalle: 'Camisetas y comodidad', gracia: 0, peso: 40, telas: ['#e8e4dc', '#2d3a55', '#8c2f39', '#3f6b5c', '#c98a3c', '#5b6f95', '#d9b7a5', '#a8b8a0', '#b5533c'],
    prendas: { mujer: ['female_casualsuit01', 'female_casualsuit02', 'male_casualsuit06'], hombre: ['male_casualsuit02', 'male_casualsuit06', 'male_casualsuit04'] } },
  deportivo: { nombre: 'Deportivo', detalle: 'Colores vivos y ropa para moverse', gracia: 1, peso: 14, telas: ['#c8453a', '#2467a8', '#e0a52e', '#2f8a63', '#3b3f46', '#e7e7e4'],
    prendas: { mujer: ['female_casualsuit02', 'male_casualsuit04'], hombre: ['male_casualsuit04', 'male_casualsuit06'] } },
  clasico: { nombre: 'Clásico', detalle: 'Camisas y tonos sobrios', gracia: 2, peso: 24, telas: ['#5b6f95', '#e3d3a8', '#7d8f86', '#c9c3b8', '#33565e', '#8a6f63', '#a8b8a0'],
    prendas: { mujer: ['female_elegantsuit01', 'male_casualsuit01'], hombre: ['male_casualsuit01', 'male_casualsuit03'] } },
  elegante: { nombre: 'Elegante', detalle: 'Trajes, también entre semana', gracia: 5, peso: 10, telas: ['#2a2f3d', '#444047', '#5a4a3f', '#30474f', '#6b2f3a', '#8b8478'],
    prendas: { mujer: ['toigo_female_suit'], hombre: ['male_elegantsuit01', 'toigo_male_double-breasted_suit'] } },
  aventurero: { nombre: 'Práctico', detalle: 'Bolsillos y tela resistente', gracia: -1, peso: 12, telas: ['#6d6a45', '#6d4a3a', '#4f5f4a', '#9a7b4f', '#4a5560'],
    prendas: { mujer: ['male_casualsuit05', 'male_worksuit01'], hombre: ['male_casualsuit05', 'male_worksuit01'] } },
};
/** Lo que cuesta cambiar de imagen, en precios de España, y desde qué edad se puede. */
export const CAMBIOS = {
  peinado: { coste: 25, edad: 5 }, pelo: { coste: 60, edad: 14 }, barba: { coste: 12, edad: 17 }, gafas: { coste: 110, edad: 7 }, estilo: { coste: 140, edad: 5 }, ropa: { coste: 45, edad: 5 },
} as const;
