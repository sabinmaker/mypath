/** El logo de cada marca inventada: una forma, dos colores y un signo propio. Ninguno copia un logo de verdad. */
import type { Marca } from '../../datos/vehiculos';
import { en, l, o, p, r } from './formas';

const FORMA = {
  circulo: (a: string, b: string) => o(0, 0, 16, 16, b) + o(0, 0, 13.6, 13.6, a),
  ovalo: (a: string, b: string) => o(0, 0, 19, 12.5, b) + o(0, 0, 17, 10.6, a),
  escudo: (a: string, b: string) => p('M-14 -15H14V1Q14 12 0 17Q-14 12 -14 1Z', b) + p('M-11.700 -12.700H11.700V1Q11.700 10 0 14.400Q-11.700 10 -11.700 1Z', a),
  hexagono: (a: string, b: string) => p('M0 -17L15 -8.500V8.500L0 17L-15 8.500V-8.500Z', b) + p('M0 -14.300L12.600 -7.100V7.100L0 14.300L-12.600 7.100V-7.100Z', a),
  rombo: (a: string, b: string) => p('M0 -18L16 0L0 18L-16 0Z', b) + p('M0 -14.500L12.800 0L0 14.500L-12.800 0Z', a),
  cuadro: (a: string, b: string) => r(-15, -15, 30, 30, b, 7) + r(-12.700, -12.700, 25.400, 25.400, a, 5),
  alas: (a: string, b: string) => p('M-8 -6H-25L-21 -1.500H-23.500L-19 3H-21L-15 7H-6ZM8 -6H25L21 -1.500H23.500L19 3H21L15 7H6Z', b) + o(0, 0, 13, 13, b) + o(0, 0, 11, 11, a),
};
/** Los signos caben en un cuadrado de 18 × 18. */
const SIGNO = {
  llama: (c: string) => p('M0 -9Q7 -3 6 3Q5 9 0 9T-6 3Q-6 -1 -3 -3Q-2 0 0 0Q2 -4 0 -9Z', c),
  rayo: (c: string) => p('M3 -9L-6 2H-1L-3 9L6 -2H1Z', c),
  monte: (c: string) => p('M-9 6L-3 -5L0 0L3 -7L9 6Z', c),
  ola: (c: string) => l('M-8 -2Q-4 -7 0 -2T8 -2M-8 4Q-4 -1 0 4T8 4', c, 2.6),
  pajaro: (c: string) => p('M-9 -4Q-3 -6 0 0Q3 -6 9 -4Q4 -2 1 6H-1Q-4 -2 -9 -4Z', c),
  corona: (c: string) => p('M-8 6L-9 -5L-4 0L0 -7L4 0L9 -5L8 6Z', c),
  flecha: (c: string) => p('M-8 7L0 -8L8 7L0 3Z', c),
  sol: (c: string) => o(0, 0, 4, 4, c) + l('M0 -8.500V-6.500M0 8.500V6.500M-8.500 0H-6.500M8.500 0H6.500M-6 -6L-4.700 -4.700M6 6L4.700 4.700M-6 6L-4.700 4.700M6 -6L4.700 -4.700', c, 2),
  trebol: (c: string) => o(0, -4, 3.6, 3.6, c) + o(-4, 1.5, 3.6, 3.6, c) + o(4, 1.5, 3.6, 3.6, c) + p('M-1 0H1L2.500 9H-2.500Z', c),
  hoja: (c: string) => p('M-7 7Q-8 -7 8 -8Q8 7 -5 6Z', c) + l('M-8 9L3 -3', '#0004', 1.2),
  zorro: (c: string) => p('M-8 -8L-3 -4H3L8 -8L7 2L0 9L-7 2Z', c) + o(-3, 0, 1.2, 1.4, '#0009') + o(3, 0, 1.2, 1.4, '#0009'),
  torre: (c: string) => p('M-6 8V-3H-8V-8H-5V-6H-1.500V-8H1.500V-6H5V-8H8V-3H6V8H2V3H-2V8Z', c),
  puntas: (c: string) => l('M-8 -4L0 3L8 -4M-8 2L0 9L8 2M-8 -10L0 -3L8 -10', c, 2.2),
  dos: (c: string) => p('M-7 -8H-2L3 8H-2ZM1 -8H6L9 1L6 8Z', c),
  olas: (c: string) => r(-8, -6, 16, 2.6, c, 1) + r(-6, -1.3, 14, 2.6, c, 1) + r(-8, 3.4, 12, 2.6, c, 1),
  ancla: (c: string) => l('M0 -6V8M-4 -2H4M-7 2Q-6 8 0 8T7 2', c, 2.2) + `<circle cx="0" cy="-7.500" r="2" fill="none" stroke="${c}" stroke-width="1.6"/>`,
  bicho: (c: string) => o(0, 1, 5, 7, c) + l('M-5 -2L-9 -5M5 -2L9 -5M-5 2H-9M5 2H9M-4 6L-8 9M4 6L8 9M-2 -6L-4 -9M2 -6L4 -9', c, 1.5) + l('M0 -4V8', '#0006', 1),
  astro: (c: string) => p('M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2Z', c),
  eslabon: (c: string) => l('M-9 0L-6 -4H-2L1 0L-2 4H-6ZM-1 0L2 -4H6L9 0L6 4H2Z', c, 2),
  vela: (c: string) => p('M1 -9V5H9Q8 -4 1 -9ZM-1 -6V5H-8Q-7 -2 -1 -6Z', c) + p('M-9 7H9L6 10H-6Z', c),
  helice: (c: string) => p('M0 0Q-5 -4 -2 -9Q3 -8 0 0ZM0 0Q6 -2 9 3Q6 7 0 0ZM0 0Q-1 6 -7 6Q-9 1 0 0Z', c) + o(0, 0, 1.8, 1.8, c),
  pez: (c: string) => p('M-9 -5L-5 0L-9 5Q-3 5 0 5Q7 4 9 0Q7 -4 0 -5Q-3 -5 -5 0Z', c) + o(4.500, -1, 1, 1, '#0009'),
  ala: (c: string) => p('M-9 -5H9L4 -1H-4ZM-5 0.500H7L3 4H-1Z', c),
  timon: (c: string) => `<circle r="5" fill="none" stroke="${c}" stroke-width="2"/>` + l('M0 -9V9M-9 0H9M-6 -6L6 6M6 -6L-6 6', c, 1.5),
  toro: (c: string) => p('M-9 -7Q-8 -2 -4 -3H4Q8 -2 9 -7Q11 0 5 1L3 8H-3L-5 1Q-11 0 -9 -7Z', c),
};
const LOGO: Record<Marca, [keyof typeof FORMA, fondo: string, borde: string, keyof typeof SIGNO, signo: string]> = {
  Alfieri: ['circulo', '#0f5c3f', '#d9dee4', 'trebol', '#fff'], 'Ashton Marlin': ['alas', '#1d5b4a', '#d9dee4', 'ancla', '#fff'], Audria: ['ovalo', '#f4f6f8', '#8b98a8', 'eslabon', '#2b3a4d'],
  Avispa: ['cuadro', '#9fdccb', '#1d6b5c', 'pajaro', '#1d6b5c'], Baviera: ['cuadro', '#2f6fb7', '#e9eef2', 'monte', '#fff'], Benimóvil: ['ovalo', '#f0a030', '#fff', 'sol', '#fff'],
  Bentham: ['alas', '#173b2c', '#c9a24a', 'corona', '#f0d58a'], Buganti: ['ovalo', '#b3202c', '#f4f6f8', 'olas', '#fff'], Cadilar: ['escudo', '#7a1f3c', '#d9b45a', 'corona', '#f0d58a'],
  Cargabici: ['circulo', '#3f9a6a', '#fff', 'hoja', '#fff'], Chevalier: ['rombo', '#1f2a3c', '#e2b23c', 'dos', '#f0c04f'], Citrel: ['circulo', '#f2d64b', '#5a6b1f', 'hoja', '#5a8f2c'],
  Dacina: ['cuadro', '#5a6b4a', '#e6ead8', 'monte', '#e6ead8'], Derbia: ['circulo', '#d8303c', '#fff', 'rayo', '#fff'], Dodger: ['escudo', '#1f2229', '#d8303c', 'toro', '#d8303c'],
  Ducarti: ['escudo', '#c8202c', '#fff', 'flecha', '#fff'], Ferrano: ['escudo', '#c8202c', '#f0c04f', 'llama', '#f7d774'], Fiora: ['circulo', '#a8263a', '#e9eef2', 'trebol', '#fff'],
  Fjord: ['ovalo', '#1f4f8f', '#e9eef2', 'ola', '#fff'], Harlan: ['escudo', '#1f2229', '#e8803a', 'pajaro', '#e8803a'], Hondori: ['alas', '#c8202c', '#d9a03c', 'sol', '#fff'],
  Hyunar: ['ovalo', '#22406b', '#d9dee4', 'dos', '#fff'], Indara: ['circulo', '#6b1f2c', '#d9b45a', 'pajaro', '#f0d58a'], Jepson: ['cuadro', '#4a5a34', '#dfe3cf', 'olas', '#dfe3cf'],
  Kawaru: ['hexagono', '#2f9a4a', '#1f2229', 'rayo', '#fff'], Kiona: ['ovalo', '#fff', '#b3202c', 'flecha', '#b3202c'], Konisberg: ['rombo', '#e08a2e', '#1f2a5c', 'torre', '#1f2a5c'],
  Lambardi: ['hexagono', '#17181d', '#d9a93c', 'bicho', '#f0c04f'], 'Land Raider': ['ovalo', '#1f5a3c', '#e6ead8', 'torre', '#fff'], MacLoren: ['circulo', '#f07a1f', '#1f2229', 'pajaro', '#fff'],
  Maserano: ['ovalo', '#1f3f7a', '#d9dee4', 'puntas', '#fff'], Mazuda: ['circulo', '#e9eef2', '#6b7685', 'pajaro', '#39424f'], Merzen: ['circulo', '#20262f', '#d3dae1', 'astro', '#e9eef2'],
  Minio: ['alas', '#1f2229', '#c5ced6', 'zorro', '#fff'], Nishan: ['circulo', '#d9dee4', '#c8202c', 'sol', '#c8202c'], Orbeta: ['hexagono', '#1f8f9a', '#fff', 'monte', '#fff'],
  Pagano: ['ovalo', '#20262f', '#b8c3cd', 'llama', '#d3dae1'], Peugal: ['escudo', '#1f3a5c', '#d3dae1', 'zorro', '#fff'], Porsena: ['escudo', '#e2b23c', '#7a1f2c', 'torre', '#7a1f2c'],
  Renoval: ['rombo', '#f2c53c', '#2b3440', 'flecha', '#2b3440'], Royle: ['cuadro', '#2a1f4a', '#c9ced6', 'corona', '#e9eef2'], Següey: ['circulo', '#20262f', '#4ac0c8', 'dos', '#4ac0c8'],
  Seyat: ['cuadro', '#c8303c', '#e9eef2', 'ola', '#fff'], Skadia: ['circulo', '#2c7a4a', '#e9eef2', 'hoja', '#fff'], Suzuri: ['rombo', '#2a55b0', '#e9eef2', 'rayo', '#ffe07a'],
  Toyama: ['ovalo', '#c8202c', '#e9eef2', 'monte', '#fff'], Triunfal: ['escudo', '#1f3f8f', '#e9eef2', 'corona', '#fff'], Valdor: ['cuadro', '#24405f', '#cfd8e0', 'ancla', '#fff'],
  Volkner: ['circulo', '#1f4f9a', '#e9eef2', 'puntas', '#fff'], Voltara: ['escudo', '#e9eef2', '#c8202c', 'rayo', '#c8202c'], Xiaolin: ['cuadro', '#f07a1f', '#fff', 'astro', '#fff'], Yamura: ['circulo', '#c8202c', '#20262f', 'astro', '#fff'],
  Airbal: ['circulo', '#1f3f8f', '#dfe6ec', 'helice', '#fff'], Astil: ['ovalo', '#f4efe2', '#2f6f8a', 'pez', '#2f6f8a'], Augustia: ['escudo', '#1f5a3c', '#d9b45a', 'helice', '#f0d58a'], Azimar: ['circulo', '#e9f3f8', '#1f3f66', 'astro', '#1f3f66'],
  Baylor: ['ovalo', '#1f3f66', '#e2574c', 'ola', '#fff'], Belmar: ['hexagono', '#24405f', '#e8803a', 'helice', '#fff'], Bencraft: ['alas', '#7a1f2c', '#d9dee4', 'corona', '#fff'], Beneta: ['rombo', '#24508f', '#fff', 'vela', '#fff'],
  Benetia: ['escudo', '#7a1f2c', '#f0d58a', 'ancla', '#f0d58a'], Bombardel: ['cuadro', '#39424d', '#e2b23c', 'ala', '#f0c04f'], Boreal: ['ovalo', '#24508f', '#d9b45a', 'astro', '#fff'], Bostoner: ['escudo', '#2f6f8a', '#fff', 'pez', '#fff'],
  Canalia: ['cuadro', '#1f4a3c', '#e2b23c', 'trebol', '#f0d58a'], Cesnia: ['alas', '#c8303c', '#c3ccd5', 'ala', '#fff'], Cirral: ['circulo', '#f4f6f8', '#2b3c58', 'ala', '#c8303c'], 'Cristal Marina': ['ovalo', '#f4efe2', '#a5562a', 'corona', '#a5562a'],
  Dasol: ['rombo', '#1f2d45', '#d9b45a', 'flecha', '#f0d58a'], Diamar: ['rombo', '#e9f3f8', '#4a6fa5', 'dos', '#4a6fa5'], Duglas: ['alas', '#1f2d45', '#aebccb', 'astro', '#fff'], Embrasur: ['cuadro', '#2f7f8a', '#e9eef2', 'ala', '#fff'],
  Estirman: ['alas', '#2f62a8', '#f0c04f', 'helice', '#f0c04f'], Extrel: ['hexagono', '#e2321f', '#1f2429', 'puntas', '#fff'], Feadmar: ['circulo', '#1c2b45', '#e2b23c', 'timon', '#f0d58a'], Ferrati: ['ovalo', '#c8303c', '#e9eef2', 'timon', '#fff'],
  Golfstrom: ['ovalo', '#1f2d45', '#c3ccd5', 'ala', '#fff'], Grobel: ['hexagono', '#f4f6f8', '#c8303c', 'pajaro', '#c8303c'], Guimbra: ['cuadro', '#f0c04f', '#2b323b', 'helice', '#2b323b'], Halberg: ['escudo', '#f4efe2', '#24508f', 'vela', '#24508f'],
  Havilan: ['circulo', '#f0c04f', '#24508f', 'pajaro', '#24508f'], Ikono: ['cuadro', '#f4f6f8', '#c8303c', 'ola', '#c8303c'], Jeanval: ['circulo', '#2f7fc4', '#fff', 'vela', '#fff'], Laguna: ['ovalo', '#2aa5a0', '#fff', 'olas', '#fff'],
  Lirjet: ['rombo', '#c8303c', '#e9eef2', 'ala', '#fff'], Lurgen: ['hexagono', '#24405f', '#dfe6ec', 'ancla', '#fff'], Magnia: ['circulo', '#e8a020', '#2b323b', 'bicho', '#2b323b'], Marlano: ['escudo', '#f0c04f', '#c8202c', 'rayo', '#c8202c'],
  Oceania: ['circulo', '#20262e', '#d9b45a', 'corona', '#d9b45a'], Perinea: ['rombo', '#1f3a34', '#e9eef2', 'vela', '#f0e6d0'], Pilatos: ['escudo', '#c8303c', '#fff', 'monte', '#fff'], Pipero: ['circulo', '#f2c230', '#1f2429', 'zorro', '#7a4a22'],
  Pipistral: ['ovalo', '#2f9a8a', '#e9eef2', 'pajaro', '#fff'], Prinsea: ['cuadro', '#2b3c58', '#d9dee4', 'corona', '#fff'], Quiksil: ['rombo', '#e2574c', '#f0c04f', 'ala', '#fff'], Rivara: ['ovalo', '#8a3a18', '#f0d58a', 'ola', '#f0d58a'],
  Robson: ['ovalo', '#c8303c', '#f4f6f8', 'helice', '#fff'], Sidur: ['hexagono', '#e8a020', '#2b323b', 'ola', '#2b323b'], Sikorna: ['alas', '#1b2129', '#d9b45a', 'helice', '#d9b45a'], Solmarine: ['circulo', '#e8803a', '#1b2129', 'sol', '#fff'],
  Soquet: ['escudo', '#7a1f2c', '#e9eef2', 'ala', '#fff'], Tecnal: ['cuadro', '#e8803a', '#f4f6f8', 'pajaro', '#fff'], Walia: ['cuadro', '#20262e', '#d8434e', 'vela', '#fff'], Zodiar: ['circulo', '#39424d', '#f0c04f', 'pez', '#f0c04f'],
};
export const MARCAS = Object.keys(LOGO) as Marca[];
/** El logo, centrado en el punto que se le diga; mide unos 34 de alto. */
export function logo(marca: Marca, x = 0, y = 0, e = 1): string {
  const [forma, fondo, borde, signo, color] = LOGO[marca];
  return en(x, y, e, FORMA[forma](fondo, borde) + en(0, 0, forma === 'ovalo' || forma === 'alas' ? 0.78 : 0.95, SIGNO[signo](color)));
}
