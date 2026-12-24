import { AGUA, ARENA, CIELO, CREMA, GRIS, LADRILLO, LILA, MELOCOTON, MENTA, ROSA, T, aro, en, l, o, p, r, rayo, type Estampa } from './base';

const CRISTAL = '#cfe9f7';
const rueda = (x: number, y = 46, a = 6.500) => o(x, y, a, a, T) + o(x, y, a * .450, a * .450, '#d5dee6');
const suelo = o(32, 52.500, 28, 2.400, '#0002');
/** Un turismo: el cuerpo de abajo es igual y cambia el techo. */
const coche = (c: string, techo: string, cristal: string, o2: { alto?: number; a?: number; b?: number; extra?: string } = {}) => {
  const y = 46 - (o2.alto ?? 14);
  return suelo + p(techo, c) + p(cristal, CRISTAL) + p(`M4 ${y + 5}Q4 ${y} 9 ${y}H53Q60 ${y} 61 ${y + 6}V46Q61 48 58 48H6Q3 48 3 45Z`, c) + r(3, 42, 58, 6, '#0002', 2) + r(56, y + 3, 5, 4, '#ffe9a0', 1.500) + r(3, y + 3, 3.500, 4, '#c9302c', 1) + l(`M32 ${y + 1}V42M36 ${y + 5}H40`, '#0003', 1.200) + rueda(o2.a ?? 16) + rueda(o2.b ?? 48) + (o2.extra ?? '');
};
const enchufe = rayo(54, 11, .720, '#f5b81f');
const moto = (c: string, cuerpo: string, w = 4) => suelo + aro(14, 43, 8.500, T, w) + aro(50, 43, 8.500, T, w) + cuerpo.replaceAll('$', c);
const llantas = o(14, 43, 2.500, 2.500, '#8b98a8') + o(50, 43, 2.500, 2.500, '#8b98a8');
const furgon = (c: string, extra = '') => suelo + p('M4 18Q4 14 8 14H42Q48 14 52 22L60 31V46Q60 48 58 48H4Z', c) + p('M42 18Q46 18 49 23L54 31H40V18Z', CRISTAL) + r(4, 42, 56, 6, '#0002', 1) + r(56, 34, 4, 4, '#ffe9a0', 1) + l('M37 16V42', '#0003', 1.200) + rueda(16) + rueda(48) + extra;
const TARJETA = (dentro: string, c: string) => r(5, 13, 54, 38, '#fff', 4) + p('M5 17Q5 13 9 13H55Q59 13 59 17V22H5Z', c) + r(9, 26, 13, 16, '#dfe9f2', 1.500) + o(15.500, 31, 3, 3.400, '#eebc95') + p('M10 42Q10 35.500 15.500 35.500T21 42Z', c) + l('M9 46.500H22', '#c5d0da', 1.800) + en(25, 25, .500, dentro);

const COCHE = 'M14 33L21 21Q22 19 25 19H40Q43 19 45 21L52 33Z', LUNAS = 'M20 31L25 23H31V31ZM34 23H41L47 31H34Z';
const FAMILIAR = 'M5 33L9 20Q10 18 13 18H40Q43 18 45 20L53 33Z', LUNAS_F = 'M10 31L13 22H21V31ZM24 22H32V31H24ZM35 22H41L48 31H35Z';
const ALTO = 'M7 30L10 15Q11 13 14 13H41Q44 13 46 16L52 30Z', LUNAS_A = 'M12 28L14 17H22V28ZM25 17H33V28H25ZM36 17H42L48 28H36Z';
const CORTO = 'M11 33L15 20Q16 17 19 17H38Q41 17 43 19L51 33Z', LUNAS_C = 'M16 31L19 21H28V31ZM31 21H39L46 31H31Z';
const BAJO = 'M12 36L25 25Q27 23.500 30 23.500H38Q41 23.500 43 25L53 36Z', LUNAS_B = 'M20 34.500L28 27H34V34.500ZM37 27H40L48 34.500H37Z';
const BERLINA = 'M12 34L22 22Q24 20 27 20H38Q41 20 43 22L54 34Z', LUNAS_D = 'M19 32L25 24H31V32ZM34 24H39L47 32H34Z';
const motoCiudad = p('M20 27L34 24H44L48 33L40 40H26Z', '$') + p('M12 27H28L24 33Z', T) + l('M44 24L50 43M44 24L40 17H47', '#6b7f95', 3) + r(26, 34, 12, 8, '#6b7f95', 2) + r(6, 38, 16, 3, '#aebccb', 1.500) + o(49, 24, 3, 3.400, '#ffe9a0');
const vespa = p('M8 41Q8 27 24 27H28V41H38L42 20H47L51 42H47Q46 36 40 46H12Z', '$') + r(11, 22, 18, 5, T, 2.500) + l('M44 21L41 14H49', T, 2.800) + o(49, 21, 2.800, 3.200, '#ffe9a0');

/** Cada modelo, con su forma y su color. */
export const VEHICULOS_ESTAMPA = {
  urbano: [MENTA, coche('#e2574c', 'M13 33L17 18Q18 15 21 15H37Q41 15 43 18L50 33Z', 'M18 31L21 19H29V31ZM32 19H38L45 31H32Z', { a: 17, b: 46 })],
  'urbano-electrico': [LILA, coche('#55b8a5', 'M13 33L17 18Q18 15 21 15H37Q41 15 43 18L50 33Z', 'M18 31L21 19H29V31ZM32 19H38L45 31H32Z', { a: 17, b: 46, extra: enchufe })],
  compacto: [CIELO, coche('#f0a030', CORTO, LUNAS_C)],
  'compacto-diesel': [CREMA, coche('#5d7086', CORTO, LUNAS_C)],
  'compacto-hibrido': [ROSA, coche('#4a7fc1', CORTO, LUNAS_C, { extra: enchufe })],
  'compacto-electrico': [MENTA, coche('#f4f6f8', CORTO, LUNAS_C, { extra: enchufe })],
  familiar: [MELOCOTON, coche('#3f73a8', FAMILIAR, LUNAS_F)],
  'familiar-hibrido': [CIELO, coche('#4f9a6c', FAMILIAR, LUNAS_F, { extra: enchufe })],
  berlina: [ARENA, coche('#8f2c3c', BERLINA, LUNAS_D)],
  'berlina-electrica': [AGUA, coche('#e9eef2', BERLINA, LUNAS_D, { extra: enchufe })],
  'berlina-lujo': ['#dcd3ea', coche('#1f2a3c', BERLINA, LUNAS_D, { extra: l('M8 38H56', '#c9a24a', 1.600) })],
  todocamino: [MENTA, coche('#d9702c', ALTO, LUNAS_A, { alto: 17 })],
  'todocamino-hibrido': [CREMA, coche('#4a7fc1', ALTO, LUNAS_A, { alto: 17, extra: enchufe })],
  'todocamino-electrico': [ROSA, coche('#f4f6f8', ALTO, LUNAS_A, { alto: 17, extra: enchufe })],
  'todocamino-lujo': [GRIS, coche('#2b2f3c', ALTO, LUNAS_A, { alto: 17, extra: l('M12 12H42', '#c9a24a', 2) })],
  todoterreno: ['#e6dfc0', coche('#5f7d4a', 'M9 30V14Q9 11 12 11H42Q44 11 45 13L50 30Z', 'M13 28V15H23V28ZM26 15H40L44 28H26Z', { alto: 18, extra: o(3, 34, 3, 6.500, T) + rueda(16, 45, 7.800) + rueda(48, 45, 7.800) + l('M12 9H40', T, 2) })],
  monovolumen: [LILA, coche('#7d8fa8', 'M5 31L8 15Q9 12 12 12H36Q41 12 45 17L57 31Z', 'M10 28L12 16H19V28ZM22 16H30V28H22ZM33 16H37Q40 17 42 20L48 28H33Z', { alto: 16 })],
  descapotable: ['#bfe6fb', suelo + p('M34 32L40 23H43L49 33Z', CRISTAL) + l('M40 23L49 33', T, 2) + o(27, 25, 4.500, 5, '#eebc95') + p('M22 24Q22 18 28 19T31 24Q26 22 22 24Z', '#7a4a2c') + p('M20 34Q20 29 27 29T34 34Z', '#fff') + p('M4 37Q5 33 12 33H50Q60 34 61 40V46Q61 48 58 48H6Q3 48 3 45Z', '#e2574c') + p('M4 33H16L14 30H7Z', T) + r(56, 37, 5, 3.500, '#ffe9a0', 1.500) + r(3, 42, 58, 6, '#0002', 2) + rueda(15) + rueda(49)],
  deportivo: [CREMA, coche('#d8303c', BAJO, LUNAS_B, { alto: 11, extra: p('M3 33H13L11 30H2Z', '#a8202c') + rueda(15, 46, 7) + rueda(49, 46, 7) })],
  superdeportivo: ['#3a3f5c', suelo + p('M14 37L30 26Q32 25 35 25H38Q42 25 45 28L58 38Z', '#f5b81f') + p('M26 35L33 28H38Q41 28 43 30L49 35Z', '#1f2a3c') + p('M2 40Q3 35 12 35H48Q60 37 62 43V46Q62 48 59 48H5Q2 48 2 45Z', '#f5b81f') + p('M22 38L30 41V45H20Z', '#1f2a3c') + p('M0 31H12V28H0ZM4 31H7V36H4Z', '#1f2a3c') + r(56, 40, 6, 2.500, '#fff', 1) + rueda(14, 46, 7.200) + rueda(50, 46, 7.200)],
  'electrico-lujo': ['#d5dff0', coche('#33507a', 'M10 36Q26 21 36 21Q46 22 56 36Z', 'M18 34Q28 25 33 25V34ZM36 25Q43 26 49 34H36Z', { alto: 11, extra: enchufe })],
  'clasico-popular': [ARENA, coche('#7fc4b8', 'M14 33L18 21Q19 19 22 19H38Q41 19 42 21L46 33Z', 'M19 31L21 23H29V31ZM32 23H38L41 31H32Z', { extra: l('M4 39H60', '#fff', 2.400) + o(57.500, 36, 3.200, 3.200, '#fff') + r(1, 43, 62, 2.500, '#c5d0da', 1) + rueda(16) + rueda(48) })],
  'clasico-raro': ['#dbe9d2', suelo + p('M12 34Q20 23 29 23Q36 24 40 34Z', '#2f6b4a') + p('M18 33Q23 26 28 26V33ZM31 26Q34 28 36 33H31Z', CRISTAL) + p('M3 40Q4 33 14 33H42Q60 34 62 42V46Q62 48 58 48H5Q2 48 3 44Z', '#2f6b4a') + l('M6 41H58', '#c9d8cf', 1.500) + o(58, 39, 3, 3, '#fff') + rueda(15) + rueda(50)],
  scooter: [ROSA, moto('#4aa8d8', vespa + llantas)],
  'scooter-electrico': [MENTA, moto('#f4f6f8', vespa + llantas + enchufe)],
  naked: [CIELO, moto('#e2574c', motoCiudad + llantas)],
  trail: [ARENA, moto('#e08a2e', motoCiudad + p('M46 22L49 9L53 10L51 24Z', CRISTAL) + r(4, 21, 11, 12, '#6b7f95', 2) + p('M46 28L58 31L50 34Z', '#e08a2e') + llantas, 5)],
  custom: ['#e4d8cc', suelo + aro(12, 42, 9.500, T, 5) + aro(52, 43, 8.500, T, 3.600) + p('M18 32Q26 24 38 27L43 33L36 40H24Z', '#8f2c3c') + p('M6 31Q14 25 22 32L18 36Q12 32 6 34Z', T) + l('M42 28L52 43M42 28L36 13Q34 11 30 13', '#aebccb', 3) + r(26, 35, 11, 8, '#aebccb', 2) + l('M6 46H30', '#dfe6ec', 3.400) + o(44, 24, 3.400, 3.400, '#ffe9a0') + o(12, 42, 2.500, 2.500, '#aebccb') + o(52, 43, 2.500, 2.500, '#aebccb')],
  deportiva: ['#d6ead0', moto('#3f9a4a', p('M10 23L24 26L36 21L50 25L56 35L44 40H24L20 32Z', '$') + p('M38 20L50 24L45 28L36 26Z', CRISTAL) + p('M8 20L24 24L20 29Z', T) + p('M28 34L48 30L44 40H26Z', '#fff') + r(4, 36, 14, 3.500, '#8b98a8', 1.500) + llantas, 5)],
  'moto-clasica': [CREMA, moto('#2f5d50', p('M24 26Q30 19 42 24L40 32H26Z', '$') + r(10, 24, 17, 5, '#7a4a2c', 2.500) + l('M43 23L50 43M43 23L39 16H46M18 30L14 43M20 32L30 42H40L44 30', '#8b98a8', 2.600) + r(27, 34, 11, 8, '#aebccb', 2) + l('M8 45H28', '#c5d0da', 3) + o(48, 24, 3.600, 3.600, '#ffe9a0') + llantas, 3.200)],
  furgoneta: [CREMA, furgon('#f4f6f8')],
  'furgoneta-electrica': [MENTA, furgon('#8fc7e8', enchufe)],
  camper: [MELOCOTON, suelo + p('M10 11L38 11L42 17H8Z', '#e9eef2') + p('M4 22Q4 17 8 17H46Q51 17 53 22L58 34V46Q58 48 56 48H4Z', '#fff') + p('M4 33H57.500L58 46Q58 48 56 48H4Z', '#e8803a') + r(9, 21, 9, 9, CRISTAL, 1.500) + r(21, 21, 9, 9, CRISTAL, 1.500) + p('M34 21H46L51 30H34Z', CRISTAL) + o(54.500, 37, 2.600, 2.600, '#ffe9a0') + rueda(16) + rueda(46)],
  autocaravana: [CIELO, suelo + p('M3 14Q3 10 7 10H50Q55 10 55 16L52 22H42V47H3Z', '#fff') + p('M41 23H51Q54 23 56 28L61 36V46Q61 48 59 48H41Z', '#fff') + p('M44 26H51L56 35H44Z', CRISTAL) + r(8, 17, 11, 8, CRISTAL, 1.500) + r(23, 17, 11, 8, CRISTAL, 1.500) + r(27, 28, 9, 19, '#dfe6ec', 1.500) + p('M3 33H26V36H3Z', '#e08a2e') + p('M3 38H26V41H3Z', '#4a7fc1') + r(3, 45, 58, 3, '#0002') + rueda(14) + rueda(50)],
  pickup: [ARENA, suelo + p('M26 32V20Q26 17 29 17H40Q43 17 45 19L52 32Z', '#4a7fc1') + p('M30 30V21H40L47 30Z', CRISTAL) + p('M3 29H26V32H56Q61 33 61 39V46Q61 48 58 48H3Z', '#4a7fc1') + r(3, 27, 24, 3, '#33609c', 1) + r(6, 21, 9, 7, '#a5703f', 1) + r(16, 23, 7, 5, '#c98a4a', 1) + r(56, 36, 5, 4, '#ffe9a0', 1) + r(3, 42, 58, 6, '#0002', 1) + rueda(15, 46, 7) + rueda(49, 46, 7)],
  ciclomotor: [LADRILLO, moto('#f0c04f', vespa + r(4, 17, 9, 8, '#4a7fc1', 1.500) + llantas, 3.400)],
  cuadriciclo: [CREMA, suelo + p('M12 34V20Q13 13 22 13H36Q44 13 48 22L52 34Z', '#7d8fd0') + p('M17 31V21Q18 17 23 17H30V31ZM33 17H36Q41 17 44 24L47 31H33Z', CRISTAL) + p('M9 36Q9 31 14 31H50Q56 32 56 38V46Q56 48 53 48H12Q9 48 9 45Z', '#7d8fd0') + r(51, 35, 5, 4, '#ffe9a0', 1.500) + r(9, 42, 47, 6, '#0002', 2) + rueda(18, 46, 6) + rueda(46, 46, 6) + enchufe],
  patinete: [LILA, suelo + l('M46 10L52 44M38 10H52', T, 3.600) + l('M52 42L46 40H14L10 45', '#4aa8a0', 5) + rueda(12, 47, 5) + rueda(53, 47, 5) + o(47.500, 19, 2.200, 2.200, '#ffe9a0') + rayo(24, 22, .900, '#f5b81f')],
  'bici-electrica': [MENTA, suelo + aro(15, 40, 11, T, 2.800) + aro(49, 40, 11, T, 2.800) + l('M15 40L25 22H42L49 40M25 22L32 41H15M32 41L42 22L39 14H46M21 17H29M25 22L24 17', '#4a7fc1', 3) + en(31, 28, 1, r(-3.500, -8, 7, 15, T, 2), -28) + o(32, 41, 2.800, 2.800, T) + rayo(55, 12, .720, '#f5b81f')],
  'bici-carga': [MELOCOTON, suelo + aro(12, 41, 9.500, T, 2.800) + aro(53, 43, 7.500, T, 2.800) + l('M12 41L20 24H30M20 24L26 42H12M26 42H48L53 43M30 24L34 42M30 24L28 16H35M16 19H24', '#3f9a6a', 3) + p('M33 26H52L49 39H36Z', '#c98a4a') + p('M35 26Q38 18 43 22Q48 17 50 26Z', '#7bbf5a') + o(41, 24, 3, 3, '#e2574c')],
  carneB: [CIELO, TARJETA('<g transform="translate(0 -4)">' + coche('#e2574c', COCHE, LUNAS) + '</g>', '#4a7fc1')],
  carneA: [MENTA, TARJETA('<g transform="translate(0 -4)">' + moto('#e08a2e', motoCiudad + llantas) + '</g>', '#3f9a6a')],
  carneAM: [CREMA, TARJETA('<g transform="translate(0 -4)">' + moto('#f0c04f', vespa + llantas, 3.400) + '</g>', '#d9702c')],
  coche: [MENTA, coche('#e2574c', COCHE, LUNAS)],
} satisfies Record<string, Estampa>;
