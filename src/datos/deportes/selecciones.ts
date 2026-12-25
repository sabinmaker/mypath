/** Las selecciones y sus torneos. Los años siguen el calendario real publicado; más allá se mantiene el mismo ritmo. */
import { PAISES, paisPorId } from '../paises';
import type { DeporteId } from './deportes';
import type { Sexo } from '../../motor/tipos';

export type Region = 'europa' | 'sudamerica' | 'norteamerica' | 'asia' | 'africa' | 'oceania';
/** En deporte, algunos países de Asia compiten en Europa. */
const EN_EUROPA = ['tr', 'il', 'kz', 'am', 'az', 'ge'];
export function regionDe(seleccion: string): Region {
  const id = seleccion.slice(0, 2), { continente } = paisPorId(id);
  if (EN_EUROPA.includes(id) || continente === 'Europa') return 'europa';
  return id === 'sr' ? 'norteamerica' : continente === 'América del Sur' ? 'sudamerica' : /^América/.test(continente) ? 'norteamerica' : continente === 'África' ? 'africa' : continente === 'Asia' ? 'asia' : 'oceania';
}
/** El Reino Unido compite por separado en fútbol y rugby. */
const BRITANICAS: Record<string, string> = { gb: 'Inglaterra', 'gb-esc': 'Escocia', 'gb-gal': 'Gales', 'gb-nir': 'Irlanda del Norte' };
const SEPARADAS: DeporteId[] = ['futbol', 'rugby'];
const NATAL: [RegExp, string][] = [[/glasgow|edimburgo|aberdeen|inverness/, 'gb-esc'], [/cardiff|swansea/, 'gb-gal'], [/belfast/, 'gb-nir']];
/** La selección que le toca a alguien de un país, según dónde nació si es británico. */
export function seleccionDe(paisId: string, deporte: DeporteId, natal: string | null): string {
  const id = paisId === 'gb' && SEPARADAS.includes(deporte) ? NATAL.find(([r]) => r.test(natal ?? ''))?.[1] ?? 'gb' : paisId;
  // En rugby, Irlanda del Norte juega con Irlanda.
  return deporte === 'rugby' && id === 'gb-nir' ? 'ie' : id;
}
export const nombreSeleccion = (id: string, deporte: DeporteId) => (id.startsWith('gb') && SEPARADAS.includes(deporte) ? BRITANICAS[id]! : id === 'gb' ? 'Gran Bretaña' : paisPorId(id).nombre);
export const paisDeSeleccion = (id: string) => id.slice(0, 2);

const f = (texto: string): Record<string, number> => Object.fromEntries(texto.split(' ').map((x) => x.split(':')).map(([id, n]) => [id!, Number(n)]));
/** Nivel aproximado de cada selección, en la misma escala que los clubes. Las que no están tienen el nivel de fondo. */
const FUTBOL_H = f('es:88 fr:88 ar:88 gb:87 br:86 pt:86 de:84 nl:84 it:83 be:82 hr:81 ma:81 uy:80 co:80 no:79 ch:78 dk:78 jp:78 sn:78 tr:78 at:77 ec:77 se:77 us:76 mx:76 pl:76 rs:76 ua:76 kr:76 ng:76 ci:76 ca:75 gb-esc:75 dz:75 eg:74 cz:74 gr:74 hu:74 py:74 gb-gal:73 ir:73 cm:73 gh:73 sk:73 si:72 ro:72 ge:72 au:72 pe:72 cl:72 cd:72 ml:72 ie:71 ba:71 ve:71 tn:71 al:70 is:70 bf:70 fi:69 il:69 xk:69 za:69 pa:69 cr:69 gb-nir:68 sa:68 uz:68 ga:68 gn:68 qa:67 iq:67 jo:67 bo:67 bg:67 mk:67 me:67 jm:67 cv:67 ao:67 ae:66 zm:66 cn:64 hn:64 nz:64 lu:64 om:64 bj:64 by:63 am:63 kz:63 ht:63 sy:63 gt:62 bh:62 th:61 cy:60 az:60 vn:60 sv:60 tt:60 ee:57 lv:58 lt:58 md:57 in:55 mt:55 fj:52 ad:48 li:40 sm:35');
const FUTBOL_M = f('es:88 us:88 gb:87 de:86 fr:85 se:84 br:84 jp:84 ca:82 nl:82 no:81 it:80 au:80 dk:79 kp:78 cn:77 co:77 is:77 at:75 ch:75 kr:75 be:75 pt:75 ng:74 ie:73 fi:72 ar:72 pl:72 cz:71 gb-esc:71 gb-gal:70 za:70 mx:71 nz:70 ua:69 rs:69 zm:68 ma:68 cl:67 jm:68 vn:66 ph:66 cr:66 hu:66 si:66 gb-nir:65 th:64 gh:64 cm:65 uy:63 pa:62 ht:62 ve:64 py:62');
const FUERZA: Partial<Record<DeporteId, Record<string, number>>> = {
  baloncesto: f('us:92 fr:85 rs:85 de:84 es:83 ca:84 au:81 lt:80 gr:80 it:78 si:78 lv:77 tr:79 ar:75 br:76 pr:73 do:73 pl:73 me:73 hr:73 cz:71 ge:72 fi:75 jp:71 cn:72 nz:71 ss:71 be:71 il:71 mx:68 ng:70 ve:67 ph:65 ba:70 ua:69 gb:69 hu:68 se:66 sn:65 eg:65 ci:63 cm:64 ir:66 lb:65 kr:66 jo:63 pt:67 nl:67 ao:64 tn:63 cv:63 uy:64 pa:63 co:62'),
  rugby: f('za:90 nz:88 ie:87 fr:87 gb:86 ar:83 gb-esc:82 au:82 it:77 gb-gal:77 fj:76 jp:74 ge:73 ws:69 to:68 pt:69 es:67 us:68 uy:67 ro:65 cl:65 na:62 hk:58 ca:61 be:60 nl:60 zw:59 ke:56 br:56 de:55 pl:53 kr:52'),
  voleibol: f('pl:87 it:88 fr:83 br:84 us:83 jp:83 si:80 tr:82 rs:79 ar:77 ca:76 cu:74 de:77 nl:76 bg:77 ua:75 be:73 cn:74 ir:74 cz:72 pt:70 es:69 eg:67 do:74 th:69 kr:67 mx:67 pr:68 tn:65 fi:68 cl:62 gr:66 pe:60 cm:59 ke:59'),
  beisbol: f('jp:90 us:89 do:86 ve:84 pr:81 kr:81 mx:80 cu:78 tw:80 ca:75 pa:73 nl:75 it:75 co:71 au:72 il:69 ni:66 gb:65 cz:63 es:62 cn:62 br:63 de:59 fr:57 za:54 ph:53 ar:54 se:50'),
  tenis: f('it:86 es:84 us:85 fr:82 au:81 de:81 gb:81 rs:78 ar:79 ca:79 cz:81 ru:83 pl:76 gr:73 no:72 ch:72 hr:74 be:75 nl:76 kz:75 cn:75 jp:73 br:74 cl:73 ua:75 at:71 se:69 dk:72 ro:70 pt:71 bg:70 hu:71 in:66 kr:66 co:66 ec:62 tn:64'),
  boxeo: f('cu:80 uz:81 us:77 kz:78 gb:77 ie:75 ua:76 mx:73 jp:74 fr:74 in:73 cn:75 ph:73 br:73 it:71 es:71 az:72 tr:73 dz:69 ma:68 co:70 do:69 th:71 au:69 de:69 bg:70 ge:70 am:69'),
  atletismo: f('us:82 jm:79 ke:80 et:80 gb:76 no:73 nl:76 it:75 de:74 fr:74 es:73 au:74 ca:75 jp:73 cn:74 cu:72 pl:73 ug:74 be:72 ma:72 se:72 bs:71 br:71 ua:72 bh:71 za:71 gr:70 pt:71 ch:71 do:70 co:68 in:67 bw:71 tt:69'),
  natacion: f('us:83 au:82 cn:79 fr:77 gb:77 ca:77 it:76 jp:76 hu:75 de:75 nl:74 se:73 za:72 es:70 br:71 kr:72 ie:71 pl:70 gr:69 ro:70 ua:69 at:69 ch:69 dk:69 nz:69 no:68 lt:68 hk:69 pt:67 ar:63 mx:64 co:62 ve:62 eg:63 tn:65'),
  ciclismo: f('be:80 fr:78 nl:79 si:78 dk:78 it:77 es:76 gb:77 au:75 us:74 co:74 de:75 ch:74 no:74 ec:72 pt:73 at:72 ie:71 pl:71 ca:71 nz:72 er:70 cz:69 lu:69 kz:68 za:67 jp:66 mx:68 ar:64'),
  golf: f('us:84 gb:80 ie:78 es:76 se:75 au:76 za:75 kr:77 jp:76 no:74 ca:75 fr:73 dk:74 de:73 it:73 at:72 be:71 fi:70 th:73 cn:72 cl:71 mx:71 co:70 ar:69 nz:71 in:68 nl:70 ch:69 pl:68'),
  invierno: f('ch:82 at:82 no:81 us:78 it:78 fr:78 de:77 se:77 ca:75 si:73 hr:71 jp:71 fi:71 sk:69 cz:70 pl:69 es:66 ad:66 kr:67 cn:69 gb:68 au:67 nz:67 bg:66 be:64 nl:64 ua:62 ar:59 cl:59 li:64'),
};
const FONDO: Partial<Record<DeporteId, number>> = { futbol: 54, atletismo: 62, natacion: 58, boxeo: 60, tenis: 56, ciclismo: 58, golf: 58, invierno: 50 };
export const fuerzaSeleccion = (deporte: DeporteId, id: string, sexo: Sexo): number => (deporte === 'futbol' ? (sexo === 'hombre' ? FUTBOL_H : FUTBOL_M)[id] ?? (sexo === 'hombre' ? 54 : 50) : FUERZA[deporte]?.[id] ?? FONDO[deporte] ?? 48);
/** Deportes en los que se compite con un país. */
export const conSeleccion = (deporte: DeporteId) => deporte === 'futbol' || !!FUERZA[deporte];
/** Todas las que compiten en un deporte. */
export function selecciones(deporte: DeporteId): string[] {
  const fuera = deporte === 'futbol' ? ['va', 'mc'] : ['va'], todas = PAISES.map((p) => p.id).filter((x) => !fuera.includes(x));
  return deporte === 'futbol' ? [...todas, 'gb-esc', 'gb-gal', 'gb-nir'] : deporte === 'rugby' ? [...todas, 'gb-esc', 'gb-gal'] : todas;
}

/** Colores de la camiseta. Las demás usan uno neutro. */
const COLORES: Record<string, [string, string]> = {
  es: ['#c1121f', '#f6c921'], fr: ['#1d3a8f', '#ffffff'], ar: ['#8cc6ec', '#ffffff'], gb: ['#ffffff', '#c8202f'], 'gb-esc': ['#14284b', '#ffffff'], 'gb-gal': ['#c8202f', '#12805c'], 'gb-nir': ['#12805c', '#ffffff'], br: ['#f6d32d', '#12805c'], pt: ['#a4161a', '#12663f'], de: ['#ffffff', '#1b1b1b'],
  nl: ['#ee6c23', '#ffffff'], it: ['#1f5fb8', '#ffffff'], be: ['#c8202f', '#f6c921'], hr: ['#c8202f', '#ffffff'], ma: ['#b3202c', '#12663f'], uy: ['#6cb4e4', '#1b1b1b'], co: ['#f6c921', '#1d3a8f'], us: ['#ffffff', '#1d3a8f'], mx: ['#12663f', '#ffffff'], ca: ['#c8202f', '#ffffff'], jp: ['#1b2a78', '#ffffff'], kr: ['#c8202f', '#1b1b1b'],
  au: ['#f2b705', '#12663f'], nz: ['#1b1b1b', '#ffffff'], za: ['#12663f', '#f6c921'], ie: ['#12805c', '#ffffff'], cl: ['#c8202f', '#1d3a8f'], pe: ['#ffffff', '#c8202f'], ec: ['#f6c921', '#1d3a8f'], ve: ['#7a1f3d', '#f6c921'], py: ['#c8202f', '#ffffff'], bo: ['#12805c', '#ffffff'], pl: ['#ffffff', '#c8202f'], se: ['#f6c921', '#1d4fa3'], no: ['#c8202f', '#14284b'], dk: ['#c8202f', '#ffffff'],
  ch: ['#c8202f', '#ffffff'], at: ['#c8202f', '#ffffff'], tr: ['#c8202f', '#ffffff'], gr: ['#1d4fa3', '#ffffff'], ua: ['#f6c921', '#1d4fa3'], sn: ['#ffffff', '#12805c'], ng: ['#12805c', '#ffffff'], ci: ['#ee6c23', '#12805c'], cm: ['#12805c', '#c8202f'], gh: ['#ffffff', '#1b1b1b'], dz: ['#ffffff', '#12805c'], eg: ['#c8202f', '#1b1b1b'], cn: ['#c8202f', '#f6c921'], cu: ['#c8202f', '#1d3a8f'], do: ['#1d3a8f', '#c8202f'], rs: ['#c8202f', '#1d3a8f'],
};
export const coloresSeleccion = (id: string): [string, string] => COLORES[id] ?? ['#ffffff', '#3b4a63'];

// ───────── Torneos ─────────
export interface TorneoSeleccion {
  id: string; nombre: string; deporte: DeporteId | 'todos'; sexo?: Sexo;
  /** Los años en que se juega. */
  toca: (anio: number) => boolean;
  /** Regiones que participan. Sin ellas, el mundo entero. */
  regiones?: Region[];
  /** Participantes fijos. */
  fijos?: string[];
  /** Cuántas selecciones llegan a la fase final. */
  plazas?: number;
  /** Con cuántas empiezan los cruces. Sin él, juegan todas contra todas. */
  cruces?: 4 | 8 | 16 | 32;
  grupos?: true;
  /** Los que se deciden contigo. Los demás se cuentan. */
  grande?: true;
  /** Plazas de cada región. Sin él, van las mejores de todas. */
  reparto?: Partial<Record<Region, number>>;
  /** Solo para jóvenes. */
  joven?: [min: number, max: number];
  /** Lo que se llevan en dinero por ganarlo, con un sueldo medio como medida. */
  prima: number;
}
const cada = (n: number, resto: number, desde = 0) => (anio: number) => anio >= desde && anio % n === resto;
const AMERICA: Region[] = ['sudamerica', 'norteamerica'];
const t = (id: string, nombre: string, deporte: DeporteId, toca: (a: number) => boolean, prima: number, x: Partial<TorneoSeleccion>): TorneoSeleccion => ({ id, nombre, deporte, toca, prima, ...x });
const grupos = (plazas: number, cruces: 4 | 8 | 16 | 32) => ({ plazas, cruces, grupos: true as const });
export const TORNEOS_SELECCION: TorneoSeleccion[] = [
  // Fútbol
  t('mundial', 'Mundial', 'futbol', cada(4, 2), 320_000, { sexo: 'hombre', grande: true, ...grupos(48, 32), reparto: { europa: 16, sudamerica: 6, norteamerica: 6, asia: 9, africa: 10, oceania: 1 } }),
  t('eurocopa', 'Eurocopa', 'futbol', cada(4, 0), 250_000, { sexo: 'hombre', grande: true, regiones: ['europa'], ...grupos(24, 16) }),
  t('copa-america', 'Copa América', 'futbol', cada(4, 0), 180_000, { sexo: 'hombre', grande: true, regiones: AMERICA, ...grupos(16, 8), reparto: { sudamerica: 10, norteamerica: 6 } }),
  t('copa-africa', 'Copa África', 'futbol', (a) => a === 2027 || cada(4, 0, 2028)(a), 60_000, { sexo: 'hombre', grande: true, regiones: ['africa'], ...grupos(24, 16) }),
  t('copa-asia', 'Copa Asia', 'futbol', cada(4, 3), 60_000, { sexo: 'hombre', grande: true, regiones: ['asia'], ...grupos(24, 16) }),
  t('copa-oro', 'Copa Oro', 'futbol', cada(2, 1), 40_000, { sexo: 'hombre', grande: true, regiones: ['norteamerica'], ...grupos(16, 8) }),
  t('copa-oceania', 'Copa de las Naciones de Oceanía', 'futbol', cada(4, 0), 6000, { regiones: ['oceania'], ...grupos(8, 4) }),
  t('naciones', 'Liga de Naciones', 'futbol', cada(2, 1), 60_000, { regiones: ['europa'], plazas: 4, cruces: 4 }),
  t('mundial-f', 'Mundial', 'futbol', cada(4, 3), 200_000, { sexo: 'mujer', grande: true, ...grupos(32, 16), reparto: { europa: 12, sudamerica: 4, norteamerica: 5, asia: 6, africa: 4, oceania: 1 } }),
  t('eurocopa-f', 'Eurocopa', 'futbol', cada(4, 1), 110_000, { sexo: 'mujer', grande: true, regiones: ['europa'], ...grupos(16, 8) }),
  t('copa-america-f', 'Copa América', 'futbol', cada(4, 1), 30_000, { sexo: 'mujer', grande: true, regiones: ['sudamerica'], ...grupos(10, 4) }),
  t('copa-africa-f', 'Copa África', 'futbol', cada(2, 0), 20_000, { sexo: 'mujer', grande: true, regiones: ['africa'], ...grupos(16, 8) }),
  t('copa-asia-f', 'Copa Asia', 'futbol', cada(4, 2), 20_000, { sexo: 'mujer', grande: true, regiones: ['asia'], ...grupos(12, 8) }),
  t('copa-oro-f', 'Campeonato de la Concacaf', 'futbol', cada(4, 2), 30_000, { sexo: 'mujer', grande: true, regiones: ['norteamerica'], ...grupos(8, 4) }),
  t('sub17', 'Mundial sub-17', 'futbol', () => true, 0, { ...grupos(48, 32), joven: [15, 17], grande: true }),
  t('sub20', 'Mundial sub-20', 'futbol', (a) => a % 2 === 1, 0, { sexo: 'hombre', ...grupos(24, 16), joven: [18, 20], grande: true }),
  t('sub20-f', 'Mundial sub-20', 'futbol', (a) => a % 2 === 0, 0, { sexo: 'mujer', ...grupos(24, 16), joven: [18, 20], grande: true }),
  // Baloncesto
  t('b-mundial', 'Mundial de baloncesto', 'baloncesto', cada(4, 3), 150_000, { sexo: 'hombre', grande: true, ...grupos(32, 16) }),
  t('b-euro', 'EuroBasket', 'baloncesto', cada(4, 1), 110_000, { sexo: 'hombre', grande: true, regiones: ['europa'], ...grupos(24, 16) }),
  t('b-america', 'AmeriCup', 'baloncesto', cada(4, 1), 40_000, { sexo: 'hombre', grande: true, regiones: AMERICA, ...grupos(12, 8) }),
  t('b-africa', 'AfroBasket', 'baloncesto', cada(4, 1), 15_000, { sexo: 'hombre', grande: true, regiones: ['africa'], ...grupos(16, 8) }),
  t('b-asia', 'Copa Asia de baloncesto', 'baloncesto', cada(4, 1), 25_000, { sexo: 'hombre', grande: true, regiones: ['asia', 'oceania'], ...grupos(16, 8) }),
  t('b-mundial-f', 'Mundial de baloncesto', 'baloncesto', cada(4, 2), 80_000, { sexo: 'mujer', grande: true, ...grupos(16, 8) }),
  t('b-euro-f', 'EuroBasket', 'baloncesto', cada(2, 1), 50_000, { sexo: 'mujer', grande: true, regiones: ['europa'], ...grupos(16, 8) }),
  t('b-america-f', 'AmeriCup', 'baloncesto', cada(2, 1), 15_000, { sexo: 'mujer', grande: true, regiones: AMERICA, ...grupos(10, 8) }),
  t('b-africa-f', 'AfroBasket', 'baloncesto', cada(2, 1), 8000, { sexo: 'mujer', grande: true, regiones: ['africa'], ...grupos(12, 8) }),
  t('b-asia-f', 'Copa Asia de baloncesto', 'baloncesto', cada(2, 1), 12_000, { sexo: 'mujer', grande: true, regiones: ['asia', 'oceania'], ...grupos(8, 4) }),
  t('b-sub19', 'Mundial sub-19 de baloncesto', 'baloncesto', cada(2, 1), 0, { ...grupos(16, 16), joven: [16, 19], grande: true }),
  // Rugby
  t('r-mundial', 'Mundial de rugby', 'rugby', cada(4, 3), 90_000, { sexo: 'hombre', grande: true, ...grupos(24, 16) }),
  t('r-mundial-f', 'Mundial de rugby', 'rugby', cada(4, 1), 35_000, { sexo: 'mujer', grande: true, ...grupos(16, 8) }),
  t('seis', 'Seis Naciones', 'rugby', () => true, 25_000, { fijos: ['gb', 'fr', 'ie', 'gb-esc', 'gb-gal', 'it'] }),
  t('r-championship', 'Rugby Championship', 'rugby', () => true, 25_000, { fijos: ['ar', 'au', 'nz', 'za'] }),
  t('r-europe', 'Campeonato Europeo de rugby', 'rugby', () => true, 3000, { fijos: ['es', 'pt', 'ge', 'ro', 'be', 'nl', 'de', 'ch'] }),
  // Voleibol
  t('v-mundial', 'Mundial de voleibol', 'voleibol', cada(2, 1), 60_000, { grande: true, ...grupos(32, 16) }),
  t('v-euro', 'Europeo de voleibol', 'voleibol', cada(2, 0), 40_000, { grande: true, regiones: ['europa'], ...grupos(24, 16) }),
  t('v-america', 'Campeonato continental de voleibol', 'voleibol', cada(2, 0), 12_000, { grande: true, regiones: AMERICA, ...grupos(12, 8) }),
  t('v-asia', 'Campeonato Asiático de voleibol', 'voleibol', cada(2, 0), 12_000, { grande: true, regiones: ['asia', 'oceania'], ...grupos(16, 8) }),
  t('v-africa', 'Campeonato Africano de voleibol', 'voleibol', cada(2, 0), 6000, { grande: true, regiones: ['africa'], ...grupos(12, 8) }),
  t('v-naciones', 'Liga de Naciones de voleibol', 'voleibol', () => true, 25_000, { plazas: 8, cruces: 8 }),
  // Béisbol
  t('clasico', 'Clásico Mundial de béisbol', 'beisbol', cada(4, 2), 150_000, { sexo: 'hombre', grande: true, ...grupos(20, 8) }),
  t('premier12', 'Premier 12 de béisbol', 'beisbol', cada(4, 3), 40_000, { sexo: 'hombre', grande: true, ...grupos(12, 4) }),
  t('beisbol-f', 'Mundial de béisbol', 'beisbol', cada(2, 0), 5000, { sexo: 'mujer', grande: true, ...grupos(12, 4) }),
  // Tenis, golf y deportes individuales
  t('davis', 'Copa Davis', 'tenis', () => true, 90_000, { sexo: 'hombre', plazas: 8, cruces: 8 }),
  t('bjk', 'Billie Jean King Cup', 'tenis', () => true, 80_000, { sexo: 'mujer', plazas: 8, cruces: 8 }),
  t('a-euro', 'Europeo de atletismo', 'atletismo', cada(2, 0), 20_000, { grande: true, regiones: ['europa'] }),
  t('a-america', 'Juegos Panamericanos', 'atletismo', cada(4, 3), 8000, { grande: true, regiones: AMERICA }),
  t('a-asia', 'Juegos Asiáticos', 'atletismo', cada(4, 2), 12_000, { grande: true, regiones: ['asia'] }),
  t('a-africa', 'Campeonato Africano de atletismo', 'atletismo', cada(2, 0), 4000, { grande: true, regiones: ['africa'] }),
  t('n-euro', 'Europeo de natación', 'natacion', cada(2, 0), 20_000, { grande: true, regiones: ['europa'] }),
  t('n-america', 'Juegos Panamericanos', 'natacion', cada(4, 3), 8000, { grande: true, regiones: AMERICA }),
  t('n-asia', 'Juegos Asiáticos', 'natacion', cada(4, 2), 12_000, { grande: true, regiones: ['asia'] }),
  t('c-mundial', 'Mundial de ciclismo en ruta', 'ciclismo', () => true, 30_000, { grande: true }),
  t('box-mundial', 'Mundial de boxeo aficionado', 'boxeo', cada(2, 1), 40_000, { grande: true }),
];
/** Los Juegos Olímpicos. El de verano lleva casi todos los deportes; el béisbol, solo los de 2028. */
const OLIMPICOS: Partial<Record<DeporteId, Partial<TorneoSeleccion>>> = {
  futbol: grupos(16, 8), baloncesto: grupos(12, 8), rugby: grupos(12, 8), voleibol: grupos(12, 8), beisbol: grupos(6, 4), tenis: {}, golf: {}, boxeo: {}, atletismo: {}, natacion: {}, ciclismo: {},
};
export const EDAD_FUTBOL_OLIMPICO = 23;
/** Cómo se llama un torneo que ya se jugó. */
export const nombreTorneo = (id: string, deporte: DeporteId, anio: number) => [...torneosDe(deporte, 'hombre', anio), ...torneosDe(deporte, 'mujer', anio)].find((x) => x.id === id)?.nombre ?? '';
export function torneosDe(deporte: DeporteId, sexo: Sexo, anio: number): TorneoSeleccion[] {
  const suyos = TORNEOS_SELECCION.filter((x) => x.deporte === deporte && (!x.sexo || x.sexo === sexo) && x.toca(anio)), o = OLIMPICOS[deporte];
  if (o && anio % 4 === 0 && (deporte !== 'beisbol' || (anio === 2028 && sexo === 'hombre'))) suyos.push({ id: 'jjoo', nombre: 'Juegos Olímpicos', deporte, toca: () => true, grande: true, prima: 95_000, ...o });
  if (deporte === 'invierno' && anio % 4 === 2) suyos.push({ id: 'jjoo-invierno', nombre: 'Juegos Olímpicos de Invierno', deporte, toca: () => true, grande: true, prima: 95_000 });
  return suyos;
}
/** Sedes ya decididas. */
const SEDES: Record<string, string> = {
  'mundial-2026': 'Estados Unidos, México y Canadá', 'mundial-2030': 'España, Portugal y Marruecos', 'mundial-2034': 'Arabia Saudí', 'eurocopa-2028': 'Reino Unido e Irlanda', 'mundial-f-2027': 'Brasil', 'b-mundial-2027': 'Catar', 'r-mundial-2027': 'Australia', 'copa-asia-2027': 'Arabia Saudí', 'copa-africa-2027': 'Kenia, Tanzania y Uganda',
  'jjoo-2028': 'Los Ángeles', 'jjoo-2032': 'Brisbane', 'jjoo-invierno-2026': 'Milán y Cortina', 'jjoo-invierno-2030': 'los Alpes franceses', 'jjoo-invierno-2034': 'Utah',
};
export const sedeDe = (id: string, anio: number): string | undefined => SEDES[`${id}-${anio}`];
export const esOlimpico = (id: string) => id.startsWith('jjoo');
export const RONDA: Record<number, string> = { 32: 'dieciseisavos', 16: 'octavos', 8: 'cuartos', 4: 'semifinales', 2: 'la final' };
