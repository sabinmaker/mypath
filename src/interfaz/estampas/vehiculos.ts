import { CIELO, CREMA, LILA, MENTA, T, aro, en, l, o, p, r, rayo, type Estampa } from './base';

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
const motoCiudad = p('M20 27L34 24H44L48 33L40 40H26Z', '$') + p('M12 27H28L24 33Z', T) + l('M44 24L50 43M44 24L40 17H47', '#6b7f95', 3) + r(26, 34, 12, 8, '#6b7f95', 2) + r(6, 38, 16, 3, '#aebccb', 1.500) + o(49, 24, 3, 3.400, '#ffe9a0');
const vespa = p('M8 41Q8 27 24 27H28V41H38L42 20H47L51 42H47Q46 36 40 46H12Z', '$') + r(11, 22, 18, 5, T, 2.500) + l('M44 21L41 14H49', T, 2.800) + o(49, 21, 2.800, 3.200, '#ffe9a0');

const velero = p('M8 40H58Q54 50 46 51H18Q10 50 8 40Z', '#24508f') + r(31, 8, 2.600, 32, '#6b7f95') + p('M30 10Q14 22 12 37H30Z', '#fff') + p('M36 13Q48 24 52 37H36Z', '#e2574c') + l('M6 55Q13 51 20 55T34 55T48 55T60 55', '#4a9fc4', 3);
const heliMini = l('M4 14H56', T, 3) + r(29, 14, 4, 8, '#6b7f95') + p('M22 32L4 27V32L22 40Z', '#c9742a') + p('M3 20H8L10 32H5Z', '#c9742a') + p('M18 34Q18 21 32 21Q48 22 53 36Q52 44 42 44H28Q18 44 18 34Z', '#f0a03c') + p('M36 23Q46 25 50 36H36Z', CRISTAL) + l('M26 44L24 51M42 44L44 51M16 52H52', T, 2.800);
const avionMini = p('M6 14L16 16L22 30H12Z', '#e2574c') + p('M8 30H44Q58 31 60 38Q56 44 44 44H22Q12 42 8 30Z', '#f4f6f8') + p('M44 32Q52 33 55 37H44Z', '#4f6b86') + p('M26 38H42L24 52H17Z', '#aebccb') + [22, 29, 36].map((x) => r(x, 33, 3.600, 4, '#4f6b86', 1.800)).join('');

/** Los grupos de la tienda y los carnés. Cada modelo tiene su dibujo grande en `escenas/coches.ts`. */
export const VEHICULOS_ESTAMPA = {
  urbano: [MENTA, coche('#e2574c', 'M13 33L17 18Q18 15 21 15H37Q41 15 43 18L50 33Z', 'M18 31L21 19H29V31ZM32 19H38L45 31H32Z', { a: 17, b: 46 })],
  naked: [CIELO, moto('#e2574c', motoCiudad + llantas)],
  furgoneta: [CREMA, furgon('#f4f6f8')],
  'furgoneta-electrica': [MENTA, furgon('#8fc7e8', enchufe)],
  patinete: [LILA, suelo + l('M46 10L52 44M38 10H52', T, 3.600) + l('M52 42L46 40H14L10 45', '#4aa8a0', 5) + rueda(12, 47, 5) + rueda(53, 47, 5) + o(47.500, 19, 2.200, 2.200, '#ffe9a0') + rayo(24, 22, .900, '#f5b81f')],
  carneB: [CIELO, TARJETA('<g transform="translate(0 -4)">' + coche('#e2574c', COCHE, LUNAS) + '</g>', '#4a7fc1')],
  carneA: [MENTA, TARJETA('<g transform="translate(0 -4)">' + moto('#e08a2e', motoCiudad + llantas) + '</g>', '#3f9a6a')],
  carneAM: [CREMA, TARJETA('<g transform="translate(0 -4)">' + moto('#f0c04f', vespa + llantas, 3.400) + '</g>', '#d9702c')],
  carneBarco: [CIELO, TARJETA('<g transform="translate(0 -4)">' + velero + '</g>', '#24508f')],
  carneHelicoptero: [CREMA, TARJETA('<g transform="translate(0 -4)">' + heliMini + '</g>', '#c9742a')],
  carneAvion: [LILA, TARJETA('<g transform="translate(0 -4)">' + avionMini + '</g>', '#5b5f9c')],
  coche: [MENTA, coche('#e2574c', COCHE, LUNAS)],
} satisfies Record<string, Estampa>;
