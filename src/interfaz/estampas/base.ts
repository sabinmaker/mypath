/** Estampas: dibujos cuadrados de 64 × 64 para reconocer las cosas de un vistazo. Cada una es un fondo y lo que va encima. */
export { en, l, o, p, r, serie } from '../escenas/formas';
import { l, o, p } from '../escenas/formas';

/** Sin fondo, el dibujo es ya una imagen completa. */
export type Estampa = readonly [fondo: string, dibujo: string];
export const CIELO = '#cfe6fb', MENTA = '#cdeed6', MELOCOTON = '#ffdcbf', ROSA = '#ffd6e2', CREMA = '#ffeab0', LILA = '#ddd3f7', NOCHE = '#2f3f6b', ARENA = '#f1e3cb', GRIS = '#dde5ec', AGUA = '#bfe8ea', LADRILLO = '#f7c9bd';
export const T = '#22334d', ROJO = '#e2574c', AZUL = '#4a7fc1', VERDE = '#3f9a6a', ORO = '#f0b93f', MADERA = '#a5703f', PIEL = '#eebc95';
export const sombra = (x = 32, a = 20, y = 55) => o(x, y, a, 2.6, '#0002');
export const linea = (d: string, c = T, w = 3) => l(d, c, w);
export const estrella = (x: number, y: number, e: number, c = ORO) => `<path transform="translate(${x} ${y}) scale(${e})" d="M0 -10L3 -3.200L10 -2.600L4.700 2L6.300 9L0 5.200L-6.300 9L-4.700 2L-10 -2.600L-3 -3.200Z" fill="${c}"/>`;
export const corazon = (x: number, y: number, e: number, c = ROJO) => `<path transform="translate(${x} ${y}) scale(${e})" d="M0 9C-14 -1 -9 -10 -4 -9.500C-1.500 -9.300 0 -7 0 -5.500C0 -7 1.500 -9.300 4 -9.500C9 -10 14 -1 0 9Z" fill="${c}"/>`;
export const rayo = (x: number, y: number, e: number, c = '#ffd84d') => `<path transform="translate(${x} ${y}) scale(${e})" d="M2 -11L-7 2H-1L-3 11L7 -3H1Z" fill="${c}"/>`;
export const nota = (x: number, y: number, e: number, c = T) => `<g transform="translate(${x} ${y}) scale(${e})">${p('M-1 -14L11 -17V5H8.500V-11L1.500 -9.200V9H-1Z', c)}${o(-3, 9, 4.6, 3.6, c)}${o(6.5, 5, 4.6, 3.6, c)}</g>`;
/** Una luna menguante. */
export const luna = (x: number, y: number, a: number) => `<path d="M${x + a * 0.35} ${y - a * 0.94}A${a} ${a} 0 1 0 ${x + a * 0.94} ${y + a * 0.5}A${a * 0.86} ${a * 0.86} 0 0 1 ${x + a * 0.35} ${y - a * 0.94}Z" fill="#ffe9a8"/>`;
export const aro = (x: number, y: number, a: number, c: string, w: number) => `<circle cx="${x}" cy="${y}" r="${a}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
