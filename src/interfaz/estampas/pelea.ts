import { ARENA, AZUL, CIELO, CREMA, LILA, MELOCOTON, MENTA, ORO, PIEL, ROJO, ROSA, VERDE, aro, en, l, o, p, r, type Estampa } from './base';

const PIEL_2 = '#d79a72', VAQUERO = '#4a5d7a', PELO = '#6b4a3a';
const impacto = (x: number, y: number, e = 1) => en(x, y, e, p('M0 -14L3.500 -6L11 -10L7.500 -2.500L14 1L6.500 4L9 12L1.500 7.500L-4 14L-4.500 6L-13 7L-7 1L-13 -5L-5 -5Z', ORO) + p('M0 -7L2 -3L6 -4L4 0L6 4L1 3L-2 7L-2.500 2.500L-7 2L-3 -1L-6 -5L-2 -3Z', '#fff'), 0);

/** Una figura sencilla, de frente o de espaldas, con el sitio marcado. */
const cuerpo = (x: number, y: number, a = 7, detras = false) =>
  l('M27 42V57M37 42V57', VAQUERO, 7.500) + r(21, 56, 10, 4, '#fff', 2) + r(33, 56, 10, 4, '#fff', 2) + l('M22 28L16 42M42 28L48 42', AZUL, 6.500) + o(15.500, 44.500, 3.300, 3.300, PIEL) + o(48.500, 44.500, 3.300, 3.300, PIEL)
  + r(21, 23, 22, 21, AZUL, 5) + r(29, 19, 6, 6, PIEL_2) + (detras ? o(32, 13, 8.500, 9, PELO) + l('M32 27V40', '#0002', 1.500) : o(32, 13, 8.500, 9, PIEL) + p('M23 13Q22 3 32 3T41 13Q37 8 32 8T23 13Z', PELO) + o(29, 14, 1.100, 1.400, '#22334d') + o(35, 14, 1.100, 1.400, '#22334d'))
  + o(x, y, a, a, '#e2574c66') + aro(x, y, a, ROJO, 2.600) + o(x, y, 1.700, 1.700, ROJO);

export const PELEA_ESTAMPA = {
  'golpe-punetazo': [MELOCOTON, impacto(51, 32, 0.950) + r(-2, 23, 21, 19, AZUL, 4) + r(15, 21, 5, 23, '#3a68a3', 2) + r(18, 19, 27, 27, PIEL, 8) + l('M35 26H44M35 32.500H44M35 39H44', PIEL_2, 2) + r(21, 35, 17, 8, '#e3ab82', 4)],
  'golpe-patada': [MENTA, impacto(53, 27, 0.900) + l('M3 50L20 38L36 30', VAQUERO, 13) + l('M36 30L41 27.500', PIEL, 9) + en(43, 26, 1, r(-5, -14, 11, 24, ROJO, 4) + r(4, -15, 4.500, 26, '#fff', 2) + l('M-3 -7H3M-3 -2H3', '#fff', 1.800), -14)],
  'golpe-rodillazo': [CIELO, impacto(50, 20, 0.950) + l('M36 25L29 48', VAQUERO, 12) + l('M3 45L36 25', VAQUERO, 15) + o(38, 23.500, 6, 6, '#6f86a8') + r(19, 50, 20, 8, ROJO, 4) + r(19, 55, 20, 3.500, '#fff', 1.500)],
  'golpe-codazo': [LILA, impacto(50, 40, 0.950) + l('M39 38L18 17', PIEL, 9) + l('M39 38L29 28', VERDE, 11) + l('M3 52L39 38', VERDE, 14) + o(15.500, 14.500, 7, 7, PIEL) + l('M11 12L16 9M10 16L14 19', PIEL_2, 1.800)],
  'golpe-bofetada': [ROSA, l('M46 14Q56 24 55 37M52 9Q63 21 61 40', '#fff', 3) + en(27, 36, 1, r(-9, 8, 18, 24, AZUL, 3) + r(-12, -8, 24, 22, PIEL, 7) + r(-12, -25, 5.500, 24, PIEL, 2.700) + r(-6, -29, 5.500, 26, PIEL, 2.700) + r(0, -28, 5.500, 26, PIEL, 2.700) + r(6, -23, 5.500, 22, PIEL, 2.700) + en(13, 0, 1, r(-3, -9, 6, 17, PIEL, 3), 38) + l('M-6 2Q0 6 7 1', PIEL_2, 1.800), 12)],
  'golpe-empujon': [CREMA, l('M46 16H57M48 27H61M48 38H61M46 49H57', '#c98a1f', 3) + l('M-2 22H24M-2 44H24', VERDE, 12) + r(23, 9, 8, 25, PIEL, 4) + r(29, 11, 7, 7, PIEL, 3.500) + r(23, 32, 8, 25, PIEL, 4) + r(29, 34, 7, 7, PIEL, 3.500) + l('M28 21V28M28 44V51', PIEL_2, 1.800)],
  'zona-cara': [ARENA, cuerpo(32, 13, 9.500)],
  'zona-hombro': [ARENA, cuerpo(43, 27)],
  'zona-pecho': [ARENA, cuerpo(32, 28)],
  'zona-barriga': [ARENA, cuerpo(32, 38)],
  'zona-brazo': [ARENA, cuerpo(46, 36)],
  'zona-espalda': [ARENA, cuerpo(32, 30, 8, true)],
  'zona-trasero': [ARENA, cuerpo(32, 43, 7.500, true)],
  'zona-pierna': [ARENA, cuerpo(37, 50)],
} satisfies Record<string, Estampa>;
