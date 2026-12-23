/** Piezas sueltas de dibujo, en texto SVG. Todo es fijo: aquí nunca entra nada que haya escrito el jugador. */
import type { TipoPieza } from '../../datos/coleccion';
import type { Especie } from '../../datos/mascotas';
import type { TipoVehiculo } from '../../datos/vehiculos';

export const r = (x: number, y: number, w: number, h: number, f: string, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${rx}"/>`;
export const p = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`;
export const o = (x: number, y: number, a: number, b: number, f: string) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
export const l = (d: string, c: string, w: number, raya = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${raya && ` stroke-dasharray="${raya}"`}/>`;
/** Un rótulo de pared: ocupa siempre el ancho indicado, sea cual sea la letra. */
export const t = (x: number, y: number, texto: string, f: string, alto: number, ancho?: number) => `<text x="${x}" y="${y}" fill="${f}" font-size="${alto}" font-weight="800" text-anchor="middle"${ancho ? ` textLength="${ancho}" lengthAdjust="spacingAndGlyphs"` : ''}>${texto}</text>`;
export const en = (x: number, y: number, e: number, s: string, giro = 0) => `<g transform="translate(${x} ${y})${giro ? ` rotate(${giro})` : ''} scale(${e})">${s}</g>`;
export const serie = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** Números revueltos pero siempre iguales, para que un dibujo no cambie cada vez que se mira. */
export const revuelto = (semilla: number) => () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

export const nube = (x: number, y: number, e: number) => en(x, y, e, `<g fill="#fff" opacity=".85"><rect y="20" width="150" height="34" rx="17"/><circle cx="50" cy="24" r="26"/><circle cx="88" cy="16" r="32"/></g>`);
export const arbol = (x: number, y: number, e: number, c = '#3f8f63') => en(x, y, e, o(0, 2, 30, 6, '#0003') + r(-5, -40, 10, 42, '#6b4a3a', 3) + o(0, -66, 34, 38, c) + o(-20, -50, 22, 22, c) + o(21, -48, 20, 20, c) + o(-9, -80, 17, 15, '#ffffff30'));
export function ventanas(x: number, y: number, w: number, h: number, c: number, f: number, luz = '#ffe7a3', apagada = '#2f5877'): string {
  const a = w / c, b = h / f, az = revuelto(Math.round(x * 31 + y * 17 + c * 7 + f) + 1);
  az();
  return serie(c * f, (i) => r(x + (i % c) * a + a * 0.17, y + Math.floor(i / c) * b + b * 0.17, a * 0.66, b * 0.66, az() < 0.4 ? luz : apagada, 1.5));
}
/** Un edificio con su lado en sombra. */
export const bloque = (x: number, base: number, w: number, h: number, c: string, sombra: string) => r(x, base - h, w, h, c) + r(x + w * 0.82, base - h, w * 0.18, h, sombra);
/** Cabezas y hombros de gente que no conoces. */
export const publico = (y: number, c: string, n = 17, e = 1) => serie(n, (i) => { const x = (i * 800) / (n - 1), s = i % 3 * 5; return o(x, y + s, 15 * e, 18 * e, c) + r(x - 24 * e, y + s + 21 * e, 48 * e, 120, c, 18 * e); });
export const silueta = (horizonte: number, a: string, b: string) => { const az = revuelto(77); let x = -10, s = ''; for (let i = 0; x < 800; i++) { const w = 34 + az() * 40, h = 40 + az() * 90; s += r(x, horizonte - h, w, h + 4, i % 2 ? a : b); x += w + az() * 8; } return s; };
export const guirnalda = (y: number, colores: string[]) => l(`M0 ${y}Q200 ${y + 44} 400 ${y}T800 ${y}`, '#ffffff70', 2) + serie(20, (i) => { const x = 20 + i * 40, u = (x % 400) / 400, c = Math.floor(x / 400) ? -1 : 1; return o(x, y + 6 + c * 88 * u * (1 - u), 6, 6, colores[i % colores.length]!); });
export const planta = (x: number, y: number, e: number) => en(x, y, e, p('M-4 -30Q-46 -50 -40 -92Q-10 -78 0 -34Q6 -90 40 -104Q48 -60 6 -30Z', '#3f8f63') + p('M0 -30Q-14 -80 4 -118Q22 -78 6 -30Z', '#57a878') + p('M-24 -32H26L18 0H-16Z', '#c9774d'));
export const farol = (x: number, y: number) => l(`M${x} 0V${y - 26}`, '#0004', 2) + p(`M${x - 24} ${y}L${x - 12} ${y - 26}H${x + 12}L${x + 24} ${y}Z`, '#f0c04f') + o(x, y + 26, 62, 44, '#ffe07a24');
export const cuadro = (x: number, y: number, w: number, h: number, c = '#8fc7e8') => r(x - 5, y - 5, w + 10, h + 10, '#8a6430', 2) + r(x, y, w, h, c) + p(`M${x} ${y + h}V${y + h * 0.7}Q${x + w * 0.35} ${y + h * 0.4} ${x + w * 0.55} ${y + h * 0.66}T${x + w} ${y + h * 0.62}V${y + h}Z`, '#4c9a6c');
export const libros = (x: number, y: number, n: number) => serie(n, (i) => r(x + i * 13, y + (i % 3) * 4, 10, 34 - (i % 3) * 4, ['#e2574c', '#5d7fb5', '#f0c04f', '#3f8f63', '#f6f1e6'][(i * 3 + n) % 5]!, 1));
export const flores = (x: number, y: number, e: number) => en(x, y, e, serie(7, (i) => l(`M0 0L${-36 + i * 12} ${-46 - (i % 3) * 12}`, '#3f8f63', 3) + o(-36 + i * 12, -50 - (i % 3) * 12, 11, 11, ['#fff', '#f2c6d0', '#fdf3cf'][i % 3]!) + o(-36 + i * 12, -50 - (i % 3) * 12, 4, 4, '#f0c04f')) + p('M-16 -14H16L11 24H-11Z', '#c9d6df'));

export function vehiculo(tipo: TipoVehiculo | 'bici', c = '#d8434e'): string {
  const rueda = (x: number, y = 48, a = 13) => o(x, y, a, a, '#1a2733') + o(x, y, a * 0.4, a * 0.4, '#c9d6df');
  if (tipo === 'coche') return p('M12 24Q24 0 46 0H84Q104 2 114 24Z', c) + p('M28 22Q36 7 48 7H62V22ZM68 7H82Q94 9 101 22H68Z', '#cfe9f7') + r(0, 22, 130, 26, c, 10) + r(122, 28, 8, 8, '#ffe7a3', 3) + rueda(28) + rueda(102);
  if (tipo === 'furgoneta') return r(0, -18, 104, 66, c, 8) + p('M100 -6H118Q132 10 134 24V48H100Z', c) + p('M104 0H116Q124 10 126 20H104Z', '#cfe9f7') + r(10, -8, 78, 22, '#ffffff50', 4) + rueda(28) + rueda(108);
  if (tipo === 'moto') return rueda(24, 44, 17) + rueda(104, 44, 17) + l('M24 44L46 18H84L104 44M84 18L78 4H92', '#46596b', 6) + p('M44 26Q48 4 78 12L72 34H50Z', c) + p('M30 14H56L52 22H34Z', '#1a2733');
  return serie(2, (i) => `<circle cx="${26 + i * 76}" cy="42" r="19" fill="none" stroke="#1a2733" stroke-width="4"/>`) + l('M26 42L50 12H86L102 42M50 12L64 42H26M64 42L86 12M86 12L82 0H94M42 8H56', c, 5);
}

type Bicho = 'canino' | 'felino' | 'pequeno' | 'ave' | 'pez' | 'reptil' | 'serpiente' | 'arana' | 'caballo';
const BICHO: Partial<Record<Especie, Bicho>> = { perro: 'canino', fenec: 'canino', capibara: 'canino', cerdito: 'canino', gato: 'felino', lemur: 'felino', huron: 'felino', pajaro: 'ave', loro: 'ave', gallina: 'ave', peces: 'pez', ajolote: 'pez', tortuga: 'reptil', gecko: 'reptil', dragon: 'reptil', camaleon: 'reptil', iguana: 'reptil', serpiente: 'serpiente', tarantula: 'arana', caballo: 'caballo' };
const PELAJE: Partial<Record<Especie, string>> = { perro: '#c98843', fenec: '#e8b679', capibara: '#8a6240', cerdito: '#e9a6a6', gato: '#8b8f99', lemur: '#7c7f88', huron: '#a98a6c', pajaro: '#f0c04f', loro: '#3f9a5c', gallina: '#f6f1e6', conejo: '#e9e2d6', tortuga: '#5d8a4c', dragon: '#c9a052', camaleon: '#57a878', gecko: '#d99b4e', iguana: '#4f9d57' };
/** Un animal de unos 80 × 60, con las patas en y = 0. */
export function animal(e: Especie): string {
  const c = PELAJE[e] ?? '#b08a63', ojo = (x: number, y: number) => o(x, y, 2.6, 2.6, '#1a1a1a');
  switch (BICHO[e] ?? 'pequeno') {
    case 'canino': return l('M8 -26Q-8 -40 -2 -52', c, 7) + r(2, -20, 9, 20, c, 4) + r(40, -20, 9, 20, c, 4) + o(26, -26, 30, 17, c) + o(56, -46, 17, 16, c) + o(70, -40, 9, 7, '#ffffff60') + ojo(59, -50) + o(76, -43, 3, 3, '#1a1a1a') + (e === 'fenec' ? p('M46 -56L40 -84L58 -62ZM60 -62L70 -86L72 -56Z', c) : e === 'perro' ? p('M44 -60Q34 -46 44 -34Q51 -44 51 -60Z', '#8a5527') : p('M46 -60L48 -70L56 -61Z', c));
    case 'felino': return l('M6 -10Q-14 -20 -4 -46', c, 7) + p('M4 0Q0 -44 30 -44Q52 -44 48 0Z', c) + o(42, -50, 18, 16, c) + p('M27 -58L27 -76L40 -64ZM46 -64L58 -76L58 -58Z', c) + ojo(37, -52) + ojo(49, -52) + p('M41 -45H46L43.500 -42Z', '#e9a6a6');
    case 'ave': return l('M22 -4V-14M32 -4V-14', '#e08a2e', 3) + p('M-6 -30Q10 -26 18 -12Q44 -8 46 -34Q46 -50 34 -54Q18 -52 16 -34Z', c) + p('M8 -30Q24 -34 34 -20Q20 -12 8 -30Z', '#0002') + p('M44 -46L58 -41L44 -36Z', '#e08a2e') + ojo(38, -44) + (e === 'gallina' ? p('M28 -54Q30 -64 35 -57Q40 -65 43 -53Z', '#d8434e') : '');
    case 'pez': return r(-4, -52, 84, 52, '#cfe9f7', 8) + r(-4, -42, 84, 42, '#8fc7e8', 8) + en(26, -22, 1, p('M0 0Q14 -14 28 0Q14 14 0 0ZM2 0L-10 -8V8Z', '#e9875f') + ojo(20, -2)) + en(62, -34, -0.7, p('M0 0Q14 -14 28 0Q14 14 0 0ZM2 0L-10 -8V8Z', '#f0c04f')) + l('M10 -2Q6 -14 12 -22M68 -2Q74 -10 68 -18', '#3f8f63', 3);
    case 'reptil': return e === 'tortuga' ? r(8, -10, 10, 10, '#7fae6a', 4) + r(46, -10, 10, 10, '#7fae6a', 4) + o(68, -20, 11, 9, '#7fae6a') + p('M2 -8Q6 -40 32 -40T62 -8Z', c) + l('M20 -10L26 -34M42 -10L38 -34', '#0003', 3) + ojo(71, -22) : l('M10 -12Q-22 -2 -14 -28', c, 7) + l('M18 -10L12 -2M42 -10L48 -2', c, 6) + o(30, -14, 26, 10, c) + o(60, -20, 15, 10, c) + ojo(64, -23) + l('M16 -23L22 -28L28 -23L34 -28L40 -23', c, 4);
    case 'serpiente': return l('M0 -6Q20 8 34 -8T64 -10Q78 -18 66 -34', '#5d8a4c', 11) + o(64, -38, 10, 8, '#5d8a4c') + ojo(67, -40);
    case 'arana': return serie(4, (i) => l(`M30 -16L${4 + i * 4} ${-34 + i * 11}M34 -16L${60 - i * 4} ${-34 + i * 11}`, '#4a3a36', 4)) + o(32, -14, 15, 12, '#4a3a36') + ojo(28, -20) + o(27, -18, 2, 2, '#fff') + o(36, -18, 2, 2, '#fff');
    case 'caballo': return en(0, 0, 1.25, r(4, -30, 8, 30, '#8a5527', 3) + r(42, -30, 8, 30, '#8a5527', 3) + o(27, -36, 30, 14, '#8a5527') + p('M42 -40L58 -76L74 -62L68 -54L60 -56L54 -30Z', '#8a5527') + l('M44 -46L56 -76', '#3a2419', 7) + l('M-2 -38Q-12 -26 -8 -12', '#3a2419', 6) + ojo(62, -66));
    default: return o(26, -15, 24, 15, c) + o(48, -22, 14, 13, c) + (e === 'conejo' ? p('M40 -30Q34 -62 44 -60Q50 -48 48 -32ZM50 -32Q52 -62 60 -56Q62 -44 55 -30Z', c) : o(42, -34, 6, 6, c) + o(54, -34, 6, 6, c)) + ojo(52, -24) + o(61, -20, 2.6, 2.2, '#e08a8a') + (e === 'erizo' ? l('M4 -20L-2 -30M12 -28L8 -38M22 -30L20 -41M32 -29L34 -40', '#6b4a3a', 4) : '');
  }
}

/** Una pieza de colección de unos 100 × 100, con la base en y = 0. */
export function pieza(tipo: TipoPieza): string {
  switch (tipo) {
    case 'cuadro': return r(-52, -92, 104, 92, '#8a6430', 3) + r(-44, -84, 88, 76, '#8fc7e8') + p('M-44 -8V-34Q-18 -62 4 -40T44 -46V-8Z', '#3f8f63') + o(24, -66, 9, 9, '#ffe07a');
    case 'moneda': return o(0, -46, 46, 46, '#a8772a') + o(0, -46, 40, 40, '#e3bb5c') + o(0, -46, 31, 31, '#d3a441') + p('M-18 -36H18L10 -26H-10ZM-2 -40V-66L16 -42Z', '#8a6420');
    case 'reloj': return l('M-12 -96A13 13 0 1 1 12 -96', '#c9973a', 5) + r(-7, -98, 14, 14, '#c9973a', 3) + o(0, -44, 44, 44, '#8a6420') + o(0, -44, 39, 39, '#e3bb5c') + o(0, -44, 31, 31, '#fffaf0') + serie(12, (i) => `<g transform="translate(0 -44) rotate(${i * 30})">${r(-1.2, -28, 2.4, i % 3 ? 4 : 7, '#0a2a45')}</g>`) + l('M0 -44L-11 -57M0 -44L17 -53', '#0a2a45', 3) + o(0, -44, 3.500, 3.500, '#d8434e');
    case 'libro': return p('M-38 -84Q-38 -92 -30 -92H34V0H-30Q-38 0 -38 -8Z', '#7b2f3a') + r(-30, -12, 62, 8, '#f6f1e6') + r(-20, -76, 42, 4, '#e3bb5c') + r(-20, -28, 42, 4, '#e3bb5c') + o(1, -50, 13, 13, '#e3bb5c') + o(1, -50, 8, 8, '#7b2f3a');
    case 'juguete': return r(-50, -36, 62, 24, '#d8434e', 4) + r(-50, -66, 28, 34, '#5d7fb5', 3) + r(-44, -60, 16, 14, '#cfe9f7') + r(-6, -56, 12, 22, '#f0c04f') + r(-10, -62, 20, 8, '#f0c04f', 2) + p('M12 -36H30L42 -12H12Z', '#f0c04f') + serie(3, (i) => o(-36 + i * 26, -10, 10, 10, '#1a2733') + o(-36 + i * 26, -10, 4, 4, '#f0c04f'));
    case 'instrumento': return o(0, -24, 26, 24, '#a8562a') + o(0, -52, 20, 19, '#a8562a') + r(-16, -44, 32, 16, '#a8562a') + r(-4, -108, 8, 66, '#3a2419', 2) + r(-7, -116, 14, 14, '#3a2419', 4) + l('M-1.500 -104V-14M1.500 -104V-14', '#f6f1e6', 1) + l('M-13 -32Q-9 -38 -13 -44M13 -32Q9 -38 13 -44', '#3a2419', 2.500);
    case 'cromo': return r(-34, -96, 68, 96, '#f0c04f', 5) + r(-27, -88, 54, 62, '#5d7fb5', 2) + p('M0 -84L9 -64L30 -62L14 -48L19 -28L0 -40L-19 -28L-14 -48L-30 -62L-9 -64Z', '#fff') + r(-24, -20, 48, 6, '#7a5320') + r(-16, -10, 32, 4, '#7a5320');
    case 'mueble': return r(-50, -84, 100, 8, '#8b5a34', 2) + r(-44, -76, 88, 48, '#a5703f') + r(-38, -70, 36, 16, '#8b5a34', 2) + r(2, -70, 36, 16, '#8b5a34', 2) + r(-38, -50, 76, 16, '#8b5a34', 2) + [[-20, -62], [20, -62], [0, -42]].map(([x, y]) => o(x!, y!, 3, 3, '#e3bb5c')).join('') + r(-44, -28, 8, 28, '#8b5a34') + r(36, -28, 8, 28, '#8b5a34');
  }
}
export const plato = (c: string) => o(0, 4, 50, 11, '#0002') + o(0, 0, 48, 12, '#fff') + o(0, -2, 34, 7, '#e6edf1') + p('M-26 -2Q-24 -20 0 -20T26 -2Q0 6 -26 -2Z', c);
export const pala = (n: number, c: string, f: string) => r(-6, 30, 12, 72, '#8b6443', 5) + o(0, 0, 40, 40, c) + t(0, 12, String(n), f, 34);
export const joya = r(-34, -14, 68, 14, '#7b2f3a', 5) + `<circle cx="0" cy="-34" r="22" fill="none" stroke="#e3bb5c" stroke-width="7"/>` + p('M-15 -68H15L24 -57L0 -36L-24 -57Z', '#8cc4ee') + p('M-15 -68L-8 -57L0 -36L8 -57L15 -68Z', '#cfe9f7');
export const regalo = r(-34, -52, 68, 52, '#e2574c', 3) + r(-40, -62, 80, 14, '#f07a6e', 3) + r(-6, -62, 12, 62, '#ffe07a') + p('M0 -62Q-30 -92 -30 -70Q-28 -60 0 -62Q28 -60 30 -70Q30 -92 0 -62Z', '#ffe07a');
