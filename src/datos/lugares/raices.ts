/**
 * Poblaciones de las que descienden los personajes. Cada una describe tendencias, no reglas: el tono, el pelo, los ojos,
 * las facciones y la altura de cada persona varían alrededor de ellas, y casi todo el mundo puede ser una mezcla.
 */
import { OJOS, PELOS, RASGOS_CARA, type Ojos, type Pelo } from '../aspecto';
import type { Continente } from './tipos';

type IdRasgo = string;
export interface Raiz {
  nombre: string;
  zona: Continente;
  /** Mezcla de las tres formas base del modelo: europea, africana y asiática. */
  base: [number, number, number];
  /** Melanina habitual y cuánto varía. */
  piel: [media: number, varia: number];
  pelo: Partial<Record<Pelo, number>>;
  ojos: Partial<Record<Ojos, number>>;
  /** Frecuencia de pelo liso, ondulado, rizado y muy rizado. */
  rizo: [number, number, number, number];
  /** Altura media de un hombre adulto, en centímetros. */
  altura: number;
  /** Desvíos medios de algunas facciones respecto a la forma base. */
  cara: [indice: number, valor: number][];
  complexion: number;
  pecas: number;
  /** Cuánta barba y cuánta calvicie son habituales, de 0 a 1. */
  vello: number;
}

const pesos = <T extends string>(texto: string, lista: Record<T, unknown>): Partial<Record<T, number>> => {
  const x = texto.trim().split(/\s+/), r: Partial<Record<T, number>> = {};
  for (let i = 0; i < x.length; i += 2) {
    if (!(x[i]! in lista) || !(Number(x[i + 1]) > 0)) throw new Error(`Color mal escrito: ${x[i]} ${x[i + 1]}`);
    r[x[i] as T] = Number(x[i + 1]);
  }
  return r;
};
const pelo = (t: string) => pesos<Pelo>(t, PELOS), ojos = (t: string) => pesos<Ojos>(t, OJOS);

const PELO = {
  rubio: pelo('castanoNegro 3 castanoOscuro 8 chocolate 7 castano 15 castanoCeniza 12 castanoClaro 16 caoba 1 cobrizo 2 pelirrojo 2 rubioFresa 2 rubioOscuro 13 rubioMiel 6 rubio 6 rubioCeniza 5 rubioClaro 3'),
  britanico: pelo('negro 2 castanoNegro 9 castanoOscuro 18 chocolate 11 castano 18 castanoCeniza 7 castanoClaro 12 caoba 3 cobrizo 4 pelirrojo 3 rubioFresa 1.5 rubioOscuro 6 rubioMiel 2.5 rubio 2 rubioCeniza 1'),
  claro: pelo('negro 2 castanoNegro 9 castanoOscuro 17 chocolate 11 castano 19 castanoCeniza 10 castanoClaro 13 caoba 1.5 cobrizo 1.5 pelirrojo 1 rubioFresa .5 rubioOscuro 8 rubioMiel 3 rubio 3 rubioCeniza 2 rubioClaro .5'),
  castano: pelo('negro 11 castanoNegro 25 castanoOscuro 29 chocolate 11 castano 12 castanoCeniza 2.5 castanoClaro 5 caoba 1.5 cobrizo 1 pelirrojo .6 rubioOscuro 1.4 rubioMiel .5'),
  moreno: pelo('azabache 9 negro 32 castanoNegro 31 castanoOscuro 18 chocolate 5 castano 3 castanoClaro 1 cobrizo .5'),
  oscuro: pelo('azabache 38 negro 42 castanoNegro 17 castanoOscuro 3'),
  negro: pelo('azabache 60 negro 34 castanoNegro 6'),
  melanesio: pelo('azabache 48 negro 34 castanoNegro 11 castanoOscuro 3 rubioOscuro 4'),
};
const OJO = {
  azules: ojos('marronOscuro 4 marron 10 caramelo 5 avellana 8 oliva 3 verde 7 verdeGris 5 turquesa 4 azul 23 azulClaro 14 azulIntenso 3 gris 7 grisAzulado 7'),
  claros: ojos('marronOscuro 8 marron 18 caramelo 7 ambar 1 avellana 13 oliva 4 verde 8 verdeGris 4 turquesa 3 azul 15 azulClaro 8 azulIntenso 2 gris 4 grisAzulado 5'),
  mixtos: ojos('negro 2 marronOscuro 21 marron 32 caramelo 12 ambar 2 avellana 13 oliva 4 verde 5 verdeGris 2 turquesa 1 azul 3.5 azulClaro 1.5 gris 1'),
  castanos: ojos('negro 9 marronOscuro 38 marron 32 caramelo 9 ambar 1.5 avellana 6 oliva 1.5 verde 2 gris 1'),
  oscuros: ojos('negro 31 marronOscuro 48 marron 18 caramelo 2 avellana 1'),
  negros: ojos('negro 46 marronOscuro 46 marron 8'),
};

const cara = (texto: string): [number, number][] => {
  const x = texto.trim().split(/\s+/).filter(Boolean), r: [number, number][] = [];
  for (let i = 0; i < x.length; i += 2) {
    const k = RASGOS_CARA.findIndex((c) => c.id === (x[i] as IdRasgo));
    if (k < 0 || Number.isNaN(Number(x[i + 1]))) throw new Error(`Rasgo mal escrito: ${x[i]} ${x[i + 1]}`);
    r.push([k, Number(x[i + 1])]);
  }
  return r;
};
const r = (nombre: string, zona: Continente, base: Raiz['base'], piel: Raiz['piel'], p: Raiz['pelo'], o: Raiz['ojos'], rizo: Raiz['rizo'], altura: number, facciones = '', { complexion = 0, pecas = -30, vello = 1 } = {}): Raiz =>
  ({ nombre, zona, base, piel, pelo: p, ojos: o, rizo, altura, cara: cara(facciones), complexion, pecas, vello });
const ASIA = { vello: 0.14 };

export const RAICES = {
  nordica: r('Norte de Europa', 'Europa', [100, 0, 0], [6, 4], PELO.rubio, OJO.azules, [52, 36, 12, 0], 181, 'alto 12 mandibula 8', { pecas: 0 }),
  britanica: r('Islas británicas', 'Europa', [100, 0, 0], [7, 4], PELO.britanico, OJO.claros, [42, 39, 19, 0], 177.5, 'narizLarga 6', { pecas: 14, complexion: 5 }),
  centroeuropea: r('Centro de Europa', 'Europa', [100, 0, 0], [9, 4.5], PELO.claro, OJO.claros, [47, 38, 15, 0], 180, '', { pecas: -8 }),
  eslava: r('Este de Europa', 'Europa', [97, 0, 3], [8, 4], PELO.claro, OJO.claros, [58, 34, 8, 0], 178, 'pomulos 20 cara 10 narizAncha 6', { pecas: -12 }),
  balcanica: r('Balcanes', 'Europa', [100, 0, 0], [16, 5.5], PELO.castano, OJO.mixtos, [42, 38, 20, 0], 179, 'narizLarga 14 puente 12 cejas -8', { pecas: -22 }),
  mediterranea: r('Mediterráneo', 'Europa', [98, 2, 0], [20, 6.5], PELO.castano, OJO.mixtos, [34, 42, 24, 0], 175.5, 'narizLarga 10 puente 10 cejas -8', { pecas: -20 }),
  caucasica: r('Cáucaso', 'Asia', [97, 0, 3], [19, 5], PELO.moreno, OJO.castanos, [40, 42, 18, 0], 173.5, 'narizLarga 26 puente 34 cejas -20 punta -12'),
  anatolia: r('Anatolia', 'Asia', [94, 1, 5], [22, 6], PELO.moreno, OJO.castanos, [42, 40, 18, 0], 175, 'narizLarga 16 puente 20 cejas -14'),
  levantina: r('Levante', 'Asia', [94, 4, 2], [26, 6.5], PELO.moreno, OJO.castanos, [28, 42, 30, 0], 174, 'narizLarga 20 puente 24 cejas -16 labioInferior 8'),
  arabiga: r('Península arábiga', 'Asia', [84, 13, 3], [38, 8], PELO.oscuro, OJO.oscuros, [24, 40, 33, 3], 171, 'narizLarga 18 puente 18 cejas -14 alto 10'),
  persa: r('Irán y su entorno', 'Asia', [90, 3, 7], [28, 7], PELO.moreno, OJO.castanos, [38, 42, 20, 0], 173.5, 'narizLarga 18 puente 22 cejas -18'),
  magrebi: r('Norte de África', 'África', [84, 14, 2], [33, 8], PELO.moreno, OJO.castanos, [16, 36, 42, 6], 174.5, 'narizLarga 10 puente 12 labioInferior 8'),
  saheliana: r('Sahel', 'África', [6, 94, 0], [84, 7], PELO.negro, OJO.negros, [0, 0, 8, 92], 174.5, 'narizAncha -18 alto 14 labioSuperior -10', { complexion: -10 }),
  africaOccidental: r('África occidental', 'África', [0, 100, 0], [84, 6], PELO.negro, OJO.negros, [0, 0, 4, 96], 171.5, ''),
  africaCentral: r('África central', 'África', [0, 100, 0], [84, 6], PELO.negro, OJO.negros, [0, 0, 3, 97], 170, 'redondez 10 narizAncha 8'),
  africaOriental: r('África oriental', 'África', [3, 97, 0], [80, 7], PELO.negro, OJO.negros, [0, 0, 5, 95], 170, 'narizAncha -6'),
  nilotica: r('Valle del Nilo', 'África', [2, 98, 0], [93, 4], PELO.negro, OJO.negros, [0, 0, 3, 97], 178, 'alto 24 narizAncha -8 pomulos 10', { complexion: -24 }),
  cuerno: r('Cuerno de África', 'África', [32, 66, 2], [69, 8], PELO.negro, OJO.oscuros, [2, 12, 50, 36], 171, 'narizAncha -20 frente 16 alto 14 labioSuperior -12', { complexion: -18 }),
  africaAustral: r('África austral', 'África', [2, 96, 2], [74, 8], PELO.negro, OJO.negros, [0, 0, 3, 97], 168.5, 'pomulos 8'),
  khoisan: r('Khoisan', 'África', [4, 74, 22], [54, 8], PELO.negro, OJO.negros, [0, 0, 2, 98], 164, 'pomulos 30 redondez 18 parpado 14 narizLarga -20', ASIA),
  malgache: r('Madagascar', 'África', [3, 45, 52], [60, 11], PELO.negro, OJO.negros, [12, 28, 34, 26], 162.5, '', { vello: 0.6 }),
  surasiaNorte: r('Norte de la India y Pakistán', 'Asia', [60, 14, 26], [44, 9], PELO.oscuro, OJO.oscuros, [44, 42, 14, 0], 168.5, 'narizLarga 10 puente 8 ojos 10 cejas -10'),
  surasiaSur: r('Sur de la India y Sri Lanka', 'Asia', [44, 32, 24], [62, 9], PELO.negro, OJO.negros, [26, 42, 30, 2], 165.5, 'ojos 12 labioInferior 8 cejas -8'),
  himalaya: r('Himalaya', 'Asia', [12, 4, 84], [38, 8], PELO.negro, OJO.negros, [82, 16, 2, 0], 164, 'pomulos 24 redondez 14', ASIA),
  centroasiatica: r('Asia central', 'Asia', [46, 0, 54], [27, 7], PELO.oscuro, OJO.oscuros, [66, 28, 6, 0], 171.5, 'pomulos 18', { vello: 0.65 }),
  mongola: r('Estepa oriental', 'Asia', [6, 0, 94], [26, 6], PELO.negro, OJO.negros, [88, 11, 1, 0], 170.5, 'pomulos 34 cara 16 redondez 14 rasgados 12', { ...ASIA, complexion: 6 }),
  hanNorte: r('Norte de China', 'Asia', [0, 0, 100], [20, 5], PELO.negro, OJO.negros, [90, 9, 1, 0], 175, 'alto 8 pomulos 8', ASIA),
  hanSur: r('Sur de China', 'Asia', [0, 2, 98], [26, 6], PELO.negro, OJO.negros, [86, 12, 2, 0], 171.5, 'narizAncha 8 redondez 6', ASIA),
  japonesa: r('Japón', 'Asia', [3, 0, 97], [18, 5], PELO.negro, OJO.negros, [78, 20, 2, 0], 171.5, 'alto 6 puente 6', { vello: 0.5 }),
  coreana: r('Corea', 'Asia', [0, 0, 100], [16, 4.5], PELO.negro, OJO.negros, [88, 11, 1, 0], 174.5, 'pomulos 16 cara 8', ASIA),
  indochina: r('Vietnam', 'Asia', [2, 5, 93], [32, 7], PELO.negro, OJO.negros, [84, 14, 2, 0], 168, 'narizAncha 10', ASIA),
  tailandesa: r('Tailandia, Laos y Camboya', 'Asia', [4, 14, 82], [40, 9], PELO.negro, OJO.negros, [70, 26, 4, 0], 168.5, 'narizAncha 12 labioInferior 10', ASIA),
  malaya: r('Indonesia y Malasia', 'Asia', [4, 14, 82], [44, 8], PELO.negro, OJO.negros, [58, 34, 8, 0], 166, 'narizAncha 14 labioInferior 8', ASIA),
  filipina: r('Filipinas', 'Asia', [7, 12, 81], [41, 9], PELO.negro, OJO.negros, [58, 33, 9, 0], 165, 'narizAncha 14 redondez 8', ASIA),
  papua: r('Melanesia', 'Oceanía', [8, 74, 18], [80, 7], PELO.melanesio, OJO.negros, [0, 2, 16, 82], 165, 'cejas -24 narizAncha 14 mandibula 12', { complexion: 8 }),
  micronesia: r('Micronesia', 'Oceanía', [6, 22, 72], [54, 8], PELO.negro, OJO.negros, [26, 46, 25, 3], 168, 'narizAncha 14 redondez 12', { complexion: 20, vello: 0.6 }),
  polinesia: r('Polinesia', 'Oceanía', [16, 18, 66], [47, 8], PELO.oscuro, OJO.oscuros, [24, 47, 27, 2], 177.5, 'mandibula 20 cara 16 narizAncha 14 cuello 26', { complexion: 28, vello: 0.7 }),
  aborigen: r('Pueblos originarios de Australia', 'Oceanía', [26, 64, 10], [80, 8], PELO.melanesio, OJO.negros, [8, 46, 40, 6], 171, 'cejas -30 narizAncha 22 puente -18'),
  mesoamericana: r('México y Centroamérica indígena', 'América Central y Caribe', [14, 4, 82], [44, 8], PELO.negro, OJO.negros, [82, 16, 2, 0], 163.5, 'narizLarga 18 puente 18 pomulos 16 redondez 10', { complexion: 10, vello: 0.2 }),
  andina: r('Andes', 'América del Sur', [12, 3, 85], [47, 8], PELO.negro, OJO.negros, [88, 11, 1, 0], 163.5, 'narizLarga 24 puente 28 pomulos 26', { complexion: 6, vello: 0.14 }),
  amazonica: r('Amazonia', 'América del Sur', [8, 5, 87], [47, 8], PELO.negro, OJO.negros, [84, 14, 2, 0], 162.5, 'redondez 18 pomulos 16', { vello: 0.3 }),
  norteamericana: r('Pueblos originarios de Norteamérica', 'América del Norte', [22, 2, 76], [37, 8], PELO.negro, OJO.oscuros, [84, 14, 2, 0], 174, 'narizLarga 16 puente 20 pomulos 28 cara 12', { complexion: 14, vello: 0.2 }),
  artica: r('Ártico', 'América del Norte', [8, 0, 92], [33, 7], PELO.negro, OJO.negros, [90, 9, 1, 0], 168, 'pomulos 36 redondez 24 cara 12 rasgados 10', { complexion: 12, vello: 0.14 }),
} satisfies Record<string, Raiz>;
export type IdRaiz = keyof typeof RAICES;
/** Porcentajes que suman cien. */
export type Raices = Partial<Record<IdRaiz, number>>;
export const raizPorId = (id: string): Raiz => { const x = (RAICES as Record<string, Raiz>)[id]; if (!x) throw new Error(`No existe la población ${id}`); return x; };
