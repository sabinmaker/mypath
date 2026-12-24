/** El dibujo de cada cosa que se compra. Lienzo de 112 × 116, centrado en x = 0 y con la base en y = 0. */
import type { Gema, Metal } from '../../datos/joyas';
import type { FichaObjeto, FormaJoya } from '../../datos/objetos';
import { en, flores, l, o, p, pieza, r, regalo, serie } from './formas';

export const VISTA_OBJETO = '-56 -112 112 116';
/** Tono, sombra y brillo. */
const METAL: Record<Metal, [string, string, string]> = {
  acero: ['#a9b5bf', '#7b8893', '#dce4ea'], titanio: ['#6f7881', '#4a525a', '#a5afb8'], plata: ['#c9d3db', '#94a1ac', '#f6fafc'], oro: ['#e5b53f', '#b3801c', '#ffe594'], rosa: ['#e2a08a', '#b56f5a', '#fbd6c9'],
  blanco: ['#d8dde0', '#a3a9a4', '#ffffff'], platino: ['#bfcbd6', '#8493a3', '#f1f7fc'], cuero: ['#8a5a38', '#5f3b22', '#b98455'], vidrio: ['#5bb8d6', '#2e8f86', '#bfe6ef'], esmalte: ['#5d7fb5', '#33548a', '#a9c4ee'],
};
const GEMA: Record<Gema, [string, string, string]> = {
  circonita: ['#d9eef6', '#a5cbdb', '#ffffff'], onix: ['#2a2d35', '#101217', '#6c7280'], turquesa: ['#3fbdb5', '#218a86', '#9be6df'], granate: ['#8f2036', '#5d1022', '#d1566d'], amatista: ['#9a63c9', '#6a3a9a', '#d5b2f2'], topacio: ['#efa23a', '#b56f17', '#ffd998'], peridoto: ['#9cc53f', '#6b8f20', '#dcf29a'],
  perla: ['#f4ece0', '#cfc2b0', '#ffffff'], opalo: ['#e4d8ee', '#9fc9cf', '#ffffff'], aguamarina: ['#8fdce0', '#4faab4', '#dcf9fa'], tanzanita: ['#5a55c4', '#34308c', '#a9a5f2'], zafiro: ['#2a5fd0', '#143a91', '#8db3ff'], rubi: ['#d8234a', '#94102d', '#ff8fa4'], esmeralda: ['#1f9d63', '#0e6a3f', '#84e0b4'],
  diamante: ['#cfeaf8', '#8fbdd8', '#ffffff'], diamanteRosa: ['#f7a6c4', '#d06a92', '#ffe3ee'],
};
/** Los que tienen ficha propia desde siempre. */
const FIJAS: Record<string, FormaJoya> = {
  'anillo-acero': { estilo: 'liso', metal: 'acero' }, 'anillo-plata': { estilo: 'solitario', metal: 'plata', gema: 'circonita' }, 'anillo-trenzado': { estilo: 'trenzado', metal: 'plata' }, 'anillo-oro': { estilo: 'liso', metal: 'oro' }, 'anillo-zafiro': { estilo: 'solitario', metal: 'blanco', gema: 'zafiro' }, 'anillo-diamante': { estilo: 'solitario', metal: 'blanco', gema: 'diamante' }, 'anillo-esmeralda': { estilo: 'tresillo', metal: 'rosa', gema: 'esmeralda' }, 'anillo-halo': { estilo: 'halo', metal: 'platino', gema: 'diamante' }, 'anillo-rosa': { estilo: 'solitario', metal: 'platino', gema: 'diamanteRosa' },
  'cadena-acero': { estilo: 'fina', metal: 'acero' }, 'cadena-plata': { estilo: 'cubana', metal: 'plata' }, 'cadena-oro': { estilo: 'fina', metal: 'oro' }, 'cadena-gruesa': { estilo: 'cubana', metal: 'oro' }, 'cadena-diamantes': { estilo: 'engastada', metal: 'blanco', gema: 'diamante' },
  'collar-cuentas': { estilo: 'cuentas', metal: 'vidrio' }, 'collar-luna': { estilo: 'luna', metal: 'plata', gema: 'opalo' }, 'collar-inicial': { estilo: 'medalla', metal: 'oro' }, 'collar-perlas': { estilo: 'hilera', metal: 'oro', gema: 'perla' }, 'collar-rubies': { estilo: 'gargantilla', metal: 'blanco', gema: 'rubi' },
  'pulsera-cuero': { estilo: 'aro', metal: 'cuero' }, 'pulsera-plata': { estilo: 'aro', metal: 'plata' }, 'pulsera-oro': { estilo: 'malla', metal: 'oro' }, 'pulsera-riviere': { estilo: 'hilera', metal: 'blanco', gema: 'diamante' },
  'pendientes-aro': { estilo: 'aros', metal: 'oro' }, 'pendientes-plata': { estilo: 'hojas', metal: 'plata' }, 'pendientes-perla': { estilo: 'boton', metal: 'oro', gema: 'perla' }, 'pendientes-diamante': { estilo: 'boton', metal: 'blanco', gema: 'diamante' }, 'pendientes-zafiro': { estilo: 'largos', metal: 'platino', gema: 'zafiro' },
  'reloj-acero': { estilo: 'cuarzo-blanca', metal: 'acero' }, 'reloj-automatico': { estilo: 'automatico-negra', metal: 'acero' }, 'reloj-suizo': { estilo: 'automatico-azul', metal: 'acero' }, 'reloj-buceo': { estilo: 'buzo-verde', metal: 'acero' }, 'reloj-complicado': { estilo: 'luna-blanca', metal: 'rosa' },
  'broche-esmalte': { estilo: 'pajaro', metal: 'esmalte' }, 'broche-antiguo': { estilo: 'flor', metal: 'oro', gema: 'esmeralda' },
};

function piedra(x: number, y: number, a: number, g: Gema): string {
  const [c, s, b] = GEMA[g];
  if (g === 'perla' || g === 'opalo' || g === 'turquesa' || g === 'onix') return o(x, y, a, a, s) + o(x - a * 0.08, y - a * 0.08, a * 0.9, a * 0.9, c) + o(x - a * 0.34, y - a * 0.38, a * 0.28, a * 0.22, b);
  const q = (k: number, giro = 0) => Array.from({ length: 8 }, (_, i) => { const t = ((i * 45 + 22.5 + giro) * Math.PI) / 180; return `${(x + Math.cos(t) * a * k).toFixed(2)} ${(y + Math.sin(t) * a * k).toFixed(2)}`; });
  const f = q(1), d = q(0.56);
  return p(`M${f.join('L')}Z`, c) + p(`M${f[0]}L${f[1]}L${f[2]}L${f[3]}L${d[3]}L${d[2]}L${d[1]}L${d[0]}Z`, s) + p(`M${f[4]}L${f[5]}L${f[6]}L${d[6]}L${d[5]}L${d[4]}Z`, b) + p(`M${d.join('L')}Z`, c) + p(`M${d[4]}L${d[5]}L${d[6]}L${x} ${y}Z`, `${b}cc`);
}
const corazon = (x: number, y: number, a: number, f: string) => p(`M${x} ${y + a}C${x - a * 1.7} ${y - a * 0.1} ${x - a * 0.9} ${y - a * 1.2} ${x} ${y - a * 0.35}C${x + a * 0.9} ${y - a * 1.2} ${x + a * 1.7} ${y - a * 0.1} ${x} ${y + a}Z`, f);
const estrella = (x: number, y: number, a: number, f: string) => p(`M${Array.from({ length: 10 }, (_, i) => { const t = ((i * 36 - 90) * Math.PI) / 180, k = i % 2 ? a * 0.45 : a; return `${(x + Math.cos(t) * k).toFixed(1)} ${(y + Math.sin(t) * k).toFixed(1)}`; }).join('L')}Z`, f);
const hoja = (x: number, y: number, e: number, m: [string, string, string], giro = 0) => en(x, y, e, p('M0 14Q-13 0 0 -18Q13 0 0 14Z', m[0]) + p('M0 14Q13 0 0 -18Z', m[1]) + l('M0 18V-12M0 4L-5 -2M0 4L5 -2M0 -3L-4 -8M0 -3L4 -8', m[2], 1.200), giro);
const mariposa = (x: number, y: number, e: number, m: [string, string, string], g?: Gema) => en(x, y, e, p('M0 0Q-22 -26 -26 -8Q-26 4 0 2Q-20 6 -16 18Q-6 22 0 4Q6 22 16 18Q20 6 0 2Q26 4 26 -8Q22 -26 0 0Z', m[0]) + p('M0 0Q22 -26 26 -8Q26 4 0 2Q20 6 16 18Q6 22 0 4Z', m[1]) + l('M0 -8V14M0 -8L-6 -17M0 -8L6 -17', m[2], 2.200) + (g ? piedra(-15, -7, 5, g) + piedra(15, -7, 5, g) : o(-15, -7, 4, 4, m[2]) + o(15, -7, 4, 4, m[2])));
const sol = (x: number, y: number, e: number, m: [string, string, string], g?: Gema) => en(x, y, e, serie(12, (i) => `<g transform="rotate(${i * 30})">${p(i % 2 ? 'M-3.5 -11L0 -20L3.5 -11Z' : 'M-3.5 -11L0 -26L3.5 -11Z', m[i % 2 ? 1 : 0])}</g>`) + o(0, 0, 13, 13, m[1]) + o(0, 0, 11, 11, m[0]) + (g ? piedra(0, 0, 8, g) : o(-3, -4, 4, 3, m[2])));

const aro = (cy: number, a: number, w: number, m: [string, string, string], c = 0, b = a) => `<g fill="none"><ellipse cx="${c}" cy="${cy}" rx="${a}" ry="${b}" stroke="${m[1]}" stroke-width="${w + 2.4}"/><ellipse cx="${c}" cy="${cy}" rx="${a}" ry="${b}" stroke="${m[0]}" stroke-width="${w}"/><path d="M${c - a * 0.86} ${cy - b * 0.5}A${a} ${b} 0 0 1 ${c - a * 0.3} ${cy - b * 0.95}M${c + a * 0.7} ${cy + b * 0.7}A${a} ${b} 0 0 1 ${c + a * 0.2} ${cy + b * 0.98}" stroke="${m[2]}" stroke-width="${w * 0.42}" stroke-linecap="round"/></g>`;
const garras = (y: number, a: number, m: [string, string, string]) => p(`M${-a * 0.9} ${y - 2}L${-a * 0.42} ${y + a + 5}H${a * 0.42}L${a * 0.9} ${y - 2}Z`, m[1]);

function anillo({ estilo, metal, gema: g }: FormaJoya): string {
  const m = METAL[metal], y = -36, base = o(0, -1, 30, 4, '#0000001c');
  const oro = (w: number) => aro(y, 29, w, m);
  switch (estilo) {
    case 'trenzado': return base + aro(y, 29, 9, [m[1], m[1], m[0]]) + serie(20, (i) => { const t = (i * 18 * Math.PI) / 180, x = Math.cos(t) * 29, z = y + Math.sin(t) * 29; return en(x, z, 1, o(0, 0, 6.200, 3, i % 2 ? m[0] : m[2]), i * 18 + 40); });
    case 'doble': return base + aro(y - 8, 28, 5.500, m, -7) + aro(y - 2, 28, 5.500, m, 8);
    case 'sello': return base + oro(7) + p(`M-17 ${y - 32}Q-17 ${y - 44} 0 ${y - 44}T17 ${y - 32}Q14 ${y - 20} 0 ${y - 20}T-17 ${y - 32}Z`, m[1]) + o(0, y - 34, 14, 9, m[0]) + o(-3, y - 36.500, 7, 3, m[2]);
    case 'solitario': return base + oro(6) + garras(y - 40, 15, m) + piedra(0, y - 44, 16, g!);
    case 'tresillo': return base + oro(6) + garras(y - 34, 12, m) + piedra(-17, y - 31, 8.500, g === 'esmeralda' ? 'diamante' : g!) + piedra(17, y - 31, 8.500, g === 'esmeralda' ? 'diamante' : g!) + piedra(0, y - 40, 14, g!);
    case 'halo': return base + oro(6) + garras(y - 38, 14, m) + o(0, y - 42, 19, 19, m[1]) + serie(14, (i) => { const t = (i * 25.700 * Math.PI) / 180; return o(Math.cos(t) * 16.500, y - 42 + Math.sin(t) * 16.500, 3, 3, '#fff') + o(Math.cos(t) * 16.500, y - 42 + Math.sin(t) * 16.500, 1.700, 1.700, '#bfe0f0'); }) + piedra(0, y - 42, 12.500, g!);
    case 'media': return base + oro(9) + serie(7, (i) => { const t = ((-150 + i * 20) * Math.PI) / 180; return piedra(Math.cos(t) * 29, y + Math.sin(t) * 29, 5.800, g!); });
    case 'hojas': return base + oro(5) + serie(5, (i) => { const a = -136 + i * 23, t = (a * Math.PI) / 180; return hoja(Math.cos(t) * 31, y + Math.sin(t) * 31, 0.72, m, a + (i % 2 ? 60 : 120)); }) + (g ? piedra(0, y - 32, 7.500, g) : '');
    case 'corazon': return base + oro(6) + garras(y - 34, 13, m) + corazon(0, y - 43, 17, GEMA[g!][1]) + corazon(0, y - 44, 14.500, GEMA[g!][0]) + o(-7, y - 50, 4.500, 3, GEMA[g!][2]);
    default: return base + oro(9);
  }
}

/** Un collar colgado: sube por los lados y cae en y = −34. */
const CAIDA = 'M-34 -106Q-34 -42 0 -34Q34 -42 34 -106';
const enCaida = (n: number, f: (x: number, y: number, giro: number, i: number) => string) => serie(n, (i) => { const u = i / (n - 1), k = u < 0.5 ? u * 2 : (1 - u) * 2, x = -34 * (1 - k) ** 2 + 2 * -34 * (1 - k) * k, y = -106 * (1 - k) ** 2 + 2 * -42 * (1 - k) * k + -34 * k * k, dx = 68 * k, dy = 2 * (1 - k) * 64 + 2 * k * 8, a = (Math.atan2(dy, dx) * 180) / Math.PI; return u < 0.5 ? f(x, y, a, i) : f(-x, y, -a, i); });

function cadena({ estilo, metal, gema: g }: FormaJoya): string {
  const m = METAL[metal], hilo = l(CAIDA, m[1], 3.200) + l(CAIDA, m[0], 2);
  switch (estilo) {
    case 'veneciana': return l(CAIDA, m[1], 6) + enCaida(33, (x, y, a) => en(x, y, 1, r(-2, -2.200, 4, 4.400, m[0], 0.600) + r(-2, -2.200, 4, 1.300, m[2]), a));
    case 'cordon': return l(CAIDA, m[1], 8) + enCaida(33, (x, y, a, i) => en(x, y, 1, o(0, 0, 4.600, 2, i % 2 ? m[0] : m[2]), a + 52));
    case 'bolas': return hilo + enCaida(25, (x, y) => o(x, y, 3.900, 3.900, m[1]) + o(x - 0.400, y - 0.400, 3.300, 3.300, m[0]) + o(x - 1.200, y - 1.300, 1.200, 1.100, m[2]));
    case 'barbada': return enCaida(21, (x, y, a, i) => en(x, y, 1, `<rect x="-5.400" y="-3.600" width="10.800" height="7.200" rx="3.600" fill="none" stroke="${i % 2 ? m[1] : m[0]}" stroke-width="2.600"/>`, a));
    case 'marinera': return enCaida(17, (x, y, a, i) => en(x, y, 1, `<rect x="-7" y="-4.600" width="14" height="9.200" rx="4.600" fill="none" stroke="${i % 2 ? m[1] : m[0]}" stroke-width="2.600"/>` + (i % 2 ? '' : l('M0 -4.500V4.500', m[2], 2)), a));
    case 'cubana': return enCaida(17, (x, y, a, i) => en(x, y, 1, r(-6.800, -7.500, 13.600, 15, m[1], 5) + r(-5.200, -6, 10, 11.500, i % 2 ? m[0] : m[2], 4) + r(-1.800, -2.600, 3.600, 5.200, m[1], 1.500), a + 16));
    case 'engastada': return enCaida(17, (x, y, a) => en(x, y, 1, r(-6.500, -6.500, 13, 13, m[1], 3.500) + r(-5.400, -5.400, 10.800, 10.800, m[0], 3), a) + piedra(x, y, 4.400, g!));
    default: return hilo + en(0, -30, 1, o(0, 0, 3, 3, m[0]));
  }
}
function collar(f: FormaJoya): string {
  const { estilo, metal, gema: g } = f, m = METAL[metal], hilo = l(CAIDA, m[1], 2.600) + l(CAIDA, m[0], 1.600), asa = o(0, -33, 3.200, 3.200, m[1]) + o(0, -33, 1.500, 1.500, m[2]);
  switch (estilo) {
    case 'cuentas': return enCaida(19, (x, y, _a, i) => { const c = ['#e2574c', '#5bb8d6', '#f0c04f', '#3f9a5c', '#9a63c9'][i % 5]!; return o(x, y, 5, 5, c) + o(x - 1.500, y - 1.700, 1.600, 1.300, '#ffffffb0'); });
    case 'hilera': return l(CAIDA, m[0], 2) + enCaida(19, (x, y) => piedra(x, y, 5.300, g!));
    case 'gargantilla': return enCaida(23, (x, y, a) => en(x, y, 1, r(-3.500, -4.500, 7, 9, m[1], 1.500) + r(-2.800, -3.800, 5, 7.400, m[0], 1.200) + r(-2, -3.200, 1.500, 6, m[2]), a)) + piedra(-17, -37, 7, g!) + piedra(17, -37, 7, g!) + piedra(0, -29, 10.500, g!);
    case 'luna': return hilo + asa + p('M7 -30A15 15 0 1 0 12 -5A12.500 12.500 0 1 1 7 -30Z', m[0]) + p('M12 -5A15 15 0 0 1 -12 -9Q-2 0 12 -5Z', m[1]) + (g ? piedra(5, -17, 5.500, g) : '');
    case 'sol': return hilo + asa + sol(0, -15, 0.68, m, g);
    case 'corazon': return hilo + asa + corazon(0, -16, 15, m[1]) + corazon(-0.500, -16.800, 13, m[0]) + (g ? piedra(0, -17, 6.500, g) : o(-6, -22, 4, 2.600, m[2]));
    case 'estrella': return hilo + asa + estrella(0, -15, 17, m[1]) + estrella(0, -15.600, 14.500, m[0]) + (g ? piedra(0, -15, 5.500, g) : o(-2, -18, 3, 2.500, m[2]));
    case 'gota': return hilo + asa + p('M0 -32Q-13 -14 -11 -8A11.500 11.500 0 0 0 11 -8Q13 -14 0 -32Z', m[1]) + p('M0 -27Q-9 -13 -8 -8A8.500 8.500 0 0 0 8 -8Q9 -13 0 -27Z', GEMA[g!][0]) + p('M0 -27Q9 -13 8 -8L0 -10Z', GEMA[g!][1]) + o(-3, -10, 2.200, 3.500, GEMA[g!][2]);
    case 'hoja': return hilo + asa + hoja(0, -14, 1, m);
    case 'llave': return hilo + asa + aro(-23, 7.500, 4, m) + (g ? piedra(0, -23, 4.800, g) : '') + r(-2, -15, 4, 16, m[0], 1) + r(2, -6, 6, 3, m[0]) + r(2, -1, 5, 3, m[1]);
    case 'mariposa': return hilo + asa + mariposa(0, -17, 0.66, m, g);
    default: return hilo + asa + o(0, -15, 15, 15, m[1]) + o(0, -15.500, 13, 13, m[0]) + `<circle cx="0" cy="-15.500" r="9.500" fill="none" stroke="${m[2]}" stroke-width="1.200"/>` + l('M-4 -10V-21L4 -10V-21', m[1], 2);
  }
}
function pulsera({ estilo, metal, gema: g }: FormaJoya): string {
  const m = METAL[metal], y = -44, a = 42, b = 27, sombra = o(0, -10, 40, 7, '#0000001c'), punto = (t: number) => [Math.cos((t * Math.PI) / 180) * a, y + Math.sin((t * Math.PI) / 180) * b] as const;
  const ronda = (n: number, f: (x: number, z: number, i: number, t: number) => string) => serie(n, (i) => { const t = (i * 360) / n - 90, [x, z] = punto(t); return f(x, z, i, t); });
  switch (estilo) {
    case 'malla': return sombra + aro(y, a, 14, m, 0, b) + ronda(44, (x, z, i, t) => en(x, z, 1, l('M-3 -5L3 0L-3 5', i % 2 ? m[2] : m[1], 1.300), t));
    case 'eslabones': return sombra + ronda(20, (x, z, i, t) => en(x, z, 1, `<rect x="-7.500" y="-4.500" width="15" height="9" rx="4.500" fill="none" stroke="${i % 2 ? m[1] : m[0]}" stroke-width="3"/>`, t + 90));
    case 'colgantes': return sombra + ronda(30, (x, z, i, t) => en(x, z, 1, `<rect x="-5" y="-3" width="10" height="6" rx="3" fill="none" stroke="${i % 2 ? m[1] : m[0]}" stroke-width="2"/>`, t + 90)) + corazon(-22, -12, 8, m[0]) + (g ? piedra(0, -7, 7, g) : o(0, -7, 7, 7, m[0])) + estrella(22, -12, 9, m[0]);
    case 'centro': return sombra + aro(y, a, 3, m, 0, b) + o(0, y + b, 13, 13, m[1]) + piedra(0, y + b, 11.500, g!);
    case 'hilera': return sombra + aro(y, a, 7, m, 0, b) + ronda(26, (x, z) => piedra(x, z, 4.700, g!));
    default: return metal === 'cuero' ? sombra + aro(y, a, 13, m, 0, b) + ronda(26, (x, z, i, t) => en(x, z, 1, o(0, 0, 6, 2.800, i % 2 ? m[0] : m[2]), t + 45)) + r(-9, y + b - 9, 18, 18, '#a9b5bf', 3) + r(-5, y + b - 5, 10, 10, '#7b8893', 2) : sombra + aro(y, a, 13, m, 0, b) + serie(11, (i) => { const [x, z] = punto(20 + i * 14); return o(x, z, 2, 2, m[2]); });
  }
}
function pendientes({ estilo, metal, gema: g }: FormaJoya): string {
  const m = METAL[metal], par = (f: (k: number) => string) => en(-24, 0, 1, f(0)) + en(24, 0, 1, f(1)), gancho = l('M0 -78V-90Q0 -100 8 -98Q13 -96 11 -88', m[1], 2.400);
  switch (estilo) {
    case 'aros': return par(() => aro(-48, 20, 5.500, m, 0, 25));
    case 'boton': return par(() => o(0, -50, 17.500, 17.500, m[1]) + o(0, -50, 16, 16, m[0]) + piedra(0, -50, 13.500, g!));
    case 'gota': return par(() => gancho + o(0, -76, 3.500, 3.500, m[0]) + p('M0 -74Q-15 -46 -13 -38A13.500 13.500 0 0 0 13 -38Q15 -46 0 -74Z', m[1]) + piedra(0, -39, 10.500, g!) + piedra(0, -57, 4, g!));
    case 'hojas': return par((k) => gancho + hoja(0, -52, 1.500, m, k ? -8 : 8));
    case 'estrellas': return par((k) => estrella(0, k ? -46 : -56, k ? 22 : 17, m[1]) + estrella(0, k ? -46.600 : -56.600, k ? 19 : 14.500, m[0]) + (g ? piedra(0, k ? -46 : -56, k ? 7.500 : 6, g) : ''));
    default: return par(() => gancho + l('M0 -78V-22', m[1], 2) + piedra(0, -72, 7, g!) + piedra(0, -54, 6, g!) + piedra(0, -39, 6, g!) + p('M0 -34Q-10 -16 -8.500 -11A8.800 8.800 0 0 0 8.500 -11Q10 -16 0 -34Z', m[0]) + piedra(0, -12, 6.500, g!));
  }
}
const ESFERA: Record<string, string> = { azul: '#26508f', verde: '#1f6b4c', blanca: '#fbfaf5', negra: '#22252c', salmon: '#eab196', burdeos: '#7b2438', gris: '#7f8a94' };
function reloj({ estilo, metal }: FormaJoya): string {
  const [tipo, color] = estilo.split('-') as [string, string], m = METAL[metal], c = ESFERA[color] ?? '#fbfaf5', clara = color === 'blanca' || color === 'salmon', tinta = clara ? '#26303a' : '#fff', y = -54;
  const correa = tipo === 'buzo' || tipo === 'cuarzo' || (tipo === 'crono' && metal === 'acero') ? serie(5, (i) => r(-13, y - 54 + i * 7, 26, 6, i % 2 ? m[1] : m[0], 1.500) + r(-13, y + 24 + i * 6.500, 26, 5.500, i % 2 ? m[0] : m[1], 1.500)) : r(-13, y - 54, 26, 40, tipo === 'campo' ? '#6d6a45' : tipo === 'luna' ? '#4a2c20' : '#8a5a38', 3) + r(-13, y + 14, 26, 38, tipo === 'campo' ? '#6d6a45' : tipo === 'luna' ? '#4a2c20' : '#8a5a38', 3) + l(`M-9.500 ${y - 50}V${y - 24}M9.500 ${y - 50}V${y - 24}M-9.500 ${y + 24}V${y + 48}M9.500 ${y + 24}V${y + 48}`, '#ffffff70', 1, '2.500 2.500');
  const marcas = serie(12, (i) => `<g transform="translate(0 ${y}) rotate(${i * 30})">${tipo === 'buzo' ? (i % 3 ? o(0, -17, 1.900, 1.900, '#f3ffe9') : r(-1.600, -20, 3.200, 6, '#f3ffe9', 1)) : r(-0.800, -20.500, 1.600, i % 3 ? 3.500 : 6, tinta)}</g>`);
  const dentro = tipo === 'crono' ? [[-9, 0], [9, 0], [0, 10]].map(([a, b]) => o(a!, y + b!, 5.500, 5.500, clara ? '#26303a30' : '#ffffff45') + l(`M${a} ${y + b!}V${y + b! - 4}`, tinta, 1)).join('') : tipo === 'luna' ? p(`M-10 ${y + 10}A10 8 0 0 1 10 ${y + 10}Z`, '#1c2f5e') + o(2, y + 7, 3.600, 3.600, '#ffe594') + o(-6, y + 7, 0.900, 0.900, '#fff') + o(-3, y + 4.500, 0.700, 0.700, '#fff')
    : tipo === 'esqueleto' ? serie(3, (i) => { const x = [-7, 8, 0][i]!, z = [-4, -5, 9][i]!, k = [7, 6, 8][i]!; return `<circle cx="${x}" cy="${y + z}" r="${k}" fill="none" stroke="${['#e5b53f', '#c9d3db', '#e2a08a'][i]}" stroke-width="2.600" stroke-dasharray="2.200 1.500"/>` + o(x, y + z, 1.800, 1.800, '#d8234a'); }) : '';
  return correa + r(26, y - 4, 7, 8, m[1], 2) + o(0, y, 28.500, 28.500, m[1]) + o(0, y, 27, 27, tipo === 'buzo' ? '#1b2a3d' : m[0]) + (tipo === 'buzo' ? serie(12, (i) => `<g transform="translate(0 ${y}) rotate(${i * 30})">${r(-0.900, -26, 1.800, 3, '#fff')}</g>`) : `<path d="M-19 ${y - 19}A27 27 0 0 1 6 ${y - 26}" fill="none" stroke="${m[2]}" stroke-width="2.200"/>`) + o(0, y, 22.500, 22.500, tipo === 'esqueleto' ? '#3a4048' : c) + marcas + dentro + l(`M0 ${y}L-8 ${y - 8}M0 ${y}L9 ${y - 12}`, tinta, 2.200) + l(`M0 ${y + 4}L-3 ${y - 17}`, '#e2574c', 1) + o(0, y, 2, 2, tinta);
}
function broche({ estilo, metal, gema: g }: FormaJoya): string {
  const m = METAL[metal], y = -52, aguja = l('M-34 -18L34 -26', '#8a96a0', 2);
  switch (estilo) {
    case 'pajaro': return aguja + p(`M-40 ${y + 24}L-14 ${y + 6}Q-6 ${y - 22} 18 ${y - 22}Q34 ${y - 20} 32 ${y - 6}Q28 ${y + 26} -6 ${y + 24}Z`, m[0]) + p(`M-10 ${y + 4}Q-34 ${y - 10} -36 ${y - 34}Q-4 ${y - 34} 14 ${y + 4}Q2 ${y + 14} -10 ${y + 4}Z`, m[1]) + l(`M-28 ${y - 26}Q-10 ${y - 18} 4 ${y}M-26 ${y - 14}Q-14 ${y - 8} -2 ${y + 3}`, m[2], 1.800) + p(`M31 ${y - 14}L44 ${y - 9}L31 ${y - 4}Z`, '#e5a03f') + (g ? piedra(22, y - 11, 4.500, g) : o(22, y - 11, 2.800, 2.800, '#1a1a1a')) + o(8, y + 14, 12, 6, m[2]);
    case 'flor': return aguja + hoja(28, y + 32, 1, METAL[metal], 130) + serie(5, (i) => `<g transform="translate(0 ${y}) rotate(${i * 72})">${o(0, -21, 13, 16, m[1]) + o(0, -21, 11, 14, m[0]) + l('M0 -12V-28', m[2], 1.800)}</g>`) + (g ? piedra(0, y, 12, g) : o(0, y, 10, 10, m[2]));
    case 'libelula': return aguja + serie(2, (i) => { const k = i ? 1 : -1; return p(`M0 ${y - 12}Q${k * 26} ${y - 40} ${k * 46} ${y - 26}Q${k * 40} ${y - 8} 0 ${y - 8}Z`, '#bfe6efcc') + p(`M0 ${y - 6}Q${k * 30} ${y - 8} ${k * 38} ${y + 8}Q${k * 24} ${y + 14} 0 ${y - 2}Z`, '#a5d5e4cc') + l(`M0 ${y - 12}Q${k * 26} ${y - 40} ${k * 46} ${y - 26}Q${k * 40} ${y - 8} 0 ${y - 8}M0 ${y - 6}Q${k * 30} ${y - 8} ${k * 38} ${y + 8}Q${k * 24} ${y + 14} 0 ${y - 2}`, m[0], 2); }) + r(-3, y - 14, 6, 52, m[1], 3) + r(-2.200, y - 14, 3.600, 50, m[0], 2) + (g ? piedra(0, y - 20, 8, g) + piedra(0, y - 6, 5, g) : o(0, y - 20, 7, 7, m[0]));
    case 'mariposa': return aguja + mariposa(0, y, 1.700, m, g);
    case 'hoja': return aguja + hoja(0, y, 2.200, m, 32);
    default: return aguja + sol(0, y, 1.550, m, g);
  }
}

const caja = (x: number, y: number, w: number, h: number, c: string, s: string) => r(x, y, w, h, c, 3) + r(x, y + h - 7, w, 7, s, 3);
const guitarra = (c: string, s: string) => o(0, -22, 25, 22, s) + o(0, -22, 23, 20, c) + o(0, -48, 18, 16, c) + r(-15, -42, 30, 14, c) + o(0, -36, 6.500, 6.500, '#3a2419') + r(-3.500, -104, 7, 62, '#4a2f20', 1) + r(-6.500, -111, 13, 13, '#3a2419', 3) + r(-9, -16, 18, 4, '#3a2419', 1) + l('M-1.500 -102V-14M1.500 -102V-14', '#f6f1e6', 0.900);
/** Lo que no se lleva puesto. */
const COSAS: Record<string, () => string> = {
  pluma: () => en(0, -54, 1, r(-6, -46, 12, 46, '#1d2430', 5) + r(-7, -6, 14, 7, '#e5b53f', 2) + r(4, -40, 3, 26, '#e5b53f', 1.500) + r(-5, 1, 10, 20, '#2c3546', 2) + p('M-5 21H5L0 46Z', '#e5b53f') + l('M0 28V42', '#8a6420', 1.200), 32),
  cristaleria: () => serie(3, (i) => en(-32 + i * 32, i === 1 ? 0 : -6, i === 1 ? 1.100 : 0.950, p('M-14 -84H14Q16 -50 0 -48Q-16 -50 -14 -84Z', '#cfeaf5') + p('M-13 -68H13Q12 -50 0 -48Q-12 -50 -13 -68Z', i === 1 ? '#8f2036' : '#f0d27a') + l('M-7 -80L-4 -66M7 -80L4 -66M0 -82V-66', '#fff', 1.500) + r(-1.500, -48, 3, 40, '#a9cfdd') + o(0, -6, 13, 4, '#bfe0ec'))),
  vajilla: () => serie(4, (i) => o(-10, -10 - i * 9, 40, 10, '#e5b53f') + o(-10, -11 - i * 9, 38.500, 9, '#fff') + (i === 3 ? o(-10, -38.500, 24, 5.500, '#e6edf1') : '')) + p('M12 -46H46Q46 -20 29 -20T12 -46Z', '#fff') + o(29, -46, 17, 5, '#e5b53f') + o(29, -46, 15, 3.800, '#8a5a38') + l('M45 -40Q56 -40 50 -30Q47 -26 41 -28', '#fff', 3.500) + l('M22 -58Q18 -66 24 -74M34 -58Q30 -66 36 -74', '#ffffffc0', 2.500),
  'ajedrez-marfil': () => p('M-50 -8L-36 -34H36L50 -8Z', '#6b4a3a') + serie(15, (i) => { const f = Math.floor(i / 5), c = i % 5, a = 72 + f * 9, w = a / 5; return (i % 2) ? r(-a / 2 + c * w, -33 + f * 8, w, 7.600, '#e9d8b6') : ''; }) + r(-50, -8, 100, 8, '#4a2f24', 2) + en(-18, -20, 1, p('M-12 0H12L9 -8H-9ZM-7 -8Q-5 -30 -9 -46H9Q5 -30 7 -8Z', '#2a2d35') + r(-10, -50, 20, 5, '#2a2d35', 2) + r(-1.800, -66, 3.600, 16, '#2a2d35') + r(-6, -62, 12, 3.600, '#2a2d35')) + en(18, -18, 1, p('M-12 0H12L9 -8H-9ZM-7 -8Q-5 -24 -8 -36H8Q5 -24 7 -8Z', '#f4ead2') + p('M-10 -36L-12 -54L-5 -44L0 -58L5 -44L12 -54L10 -36Z', '#f4ead2') + r(-10, -38, 20, 4, '#d9c69c')),
  lamina: () => r(-34, -96, 68, 92, '#2f3a45', 2) + r(-29, -91, 58, 82, '#fbf8f0') + o(4, -58, 17, 17, '#e2574c') + p('M-22 -34Q-8 -58 4 -38T24 -40V-26H-22Z', '#26508f') + l('M8 -17q4 -5 6 0t8 -2', '#2f3a45', 1.500),
  'fotografia-autor': () => r(-46, -86, 92, 72, '#1d2430', 2) + r(-40, -80, 80, 60, '#f4f4f2') + r(-32, -72, 64, 44, '#9aa3ab') + p('M-32 -28V-42L-12 -60L4 -44L16 -54L32 -36V-28Z', '#4a525a') + o(18, -62, 5, 5, '#fff'),
  'cuadro-local': () => pieza('cuadro'),
  escultura: () => r(-26, -14, 52, 14, '#4a525a', 2) + p('M-10 -14Q-22 -38 -6 -56Q-14 -72 0 -78Q-12 -96 4 -100Q18 -98 14 -82Q28 -66 14 -52Q20 -34 12 -14Z', '#9a6a35') + p('M4 -100Q18 -98 14 -82Q28 -66 14 -52Q20 -34 12 -14H4Q8 -40 2 -54Q12 -68 4 -80Z', '#6f4a20') + l('M-4 -92Q0 -97 5 -96M-4 -50Q-12 -38 -6 -24', '#d6a566', 2.500),
  'pintor-emergente': () => l('M-30 0L0 -108L30 0M0 -104V-6', '#8a6430', 5) + r(-42, -90, 84, 62, '#fff') + p('M-42 -28V-54Q-20 -80 -4 -60T42 -70V-28Z', '#f0c04f') + p('M-30 -80L-6 -84L-16 -52Z', '#d8434e') + o(18, -74, 12, 12, '#26508f') + l('M-34 -40Q-8 -30 8 -46T36 -42', '#1d2430', 4) + r(-46, -28, 92, 6, '#8a6430'),
  'pintura-siglo': () => r(-44, -106, 88, 106, '#a8772a', 4) + r(-39, -101, 78, 96, '#e3bb5c', 3) + r(-32, -94, 64, 82, '#4a3a2c') + p('M-20 -12Q-20 -42 0 -44Q20 -42 20 -12Z', '#6b2433') + r(-5, -52, 10, 12, '#e6b795') + o(0, -62, 12, 15, '#efc6a4') + p('M-14 -58Q-16 -82 0 -80Q16 -82 14 -58Q10 -72 0 -72T-14 -58Z', '#2a1a12') + p('M-9 -44Q0 -34 9 -44L6 -38H-6Z', '#fff'),
  'gran-firma': () => r(-50, -100, 100, 96, '#a8772a', 3) + r(-45, -95, 90, 86, '#e3bb5c', 2) + r(-39, -89, 78, 74, '#1c2f5e') + serie(3, (i) => `<circle cx="${[-18, 10, 26][i]}" cy="${[-68, -76, -54][i]}" r="${[11, 7, 5][i]}" fill="none" stroke="#ffe594" stroke-width="4"/>` + o([-18, 10, 26][i]!, [-68, -76, -54][i]!, 3, 3, '#fff')) + l('M-36 -46Q-14 -62 2 -46T36 -44M-36 -38Q-14 -52 4 -38T36 -36', '#5bb8d6', 4) + p('M-34 -15Q-32 -54 -26 -66Q-20 -46 -16 -15Z', '#1f4a35') + p('M-10 -15L4 -28L18 -15Z', '#e2574c') + r(-4, -20, 4, 5, '#ffe594'),
  armonica: () => en(0, -46, 1, r(-46, -16, 92, 32, '#94a1ac', 8) + r(-46, -16, 92, 11, '#e8eef2', 5) + r(-42, -4, 84, 9, '#8a5a38') + serie(10, (i) => r(-39 + i * 8, -3, 5, 7, '#2a1a12')) + r(-46, 6, 92, 10, '#c9d3db', 5), -10),
  ukelele: () => en(0, -6, 0.860, guitarra('#c98843', '#8a5a2a')),
  guitarra: () => guitarra('#dd9f4f', '#8a4f22'),
  electrica: () => en(0, -4, 1, p('M-22 -8Q-32 -20 -20 -32Q-30 -48 -18 -56Q-12 -48 -4 -46H6Q16 -50 20 -60Q30 -46 20 -34Q32 -18 20 -6Q0 4 -22 -8Z', '#f4e3bd') + p('M-8 -40Q14 -44 14 -26Q12 -10 -4 -12Z', '#fff') + serie(3, (i) => r(-8, -40 + i * 9, 16, 4, '#1d2430', 1)) + r(-3.500, -98, 7, 56, '#6b3f24') + p('M-5 -98L-3 -112L8 -104L5 -98Z', '#f4e3bd') + r(-7, -13, 14, 4, '#94a1ac', 1) + l('M-1 -98V-12M1.500 -98V-12', '#cfd6da', 0.800), 14),
  bateria: () => l('M-44 0L-38 -74M44 0L38 -80', '#7b8893', 2.500) + o(-38, -76, 18, 4, '#e5b53f') + o(38, -82, 18, 4, '#e5b53f') + r(-26, -74, 22, 20, '#c1443a', 3) + o(-15, -74, 11, 4, '#fff') + r(4, -74, 22, 20, '#c1443a', 3) + o(15, -74, 11, 4, '#fff') + o(0, -27, 28, 27, '#94a1ac') + o(0, -27, 25, 24, '#fff') + o(0, -27, 9, 8.500, '#c1443a') + r(-52, -36, 24, 18, '#c1443a', 3) + o(-40, -36, 12, 4, '#fff') + r(30, -38, 24, 26, '#c1443a', 3) + o(42, -38, 12, 4, '#fff'),
  teclado: () => l('M-30 0L28 -44M30 0L-28 -44', '#4a525a', 4) + r(-52, -66, 104, 24, '#1d2430', 3) + r(-48, -57, 96, 14, '#fff') + serie(13, (i) => r(-41 + i * 7.400, -57, 0.800, 14, '#94a1ac')) + serie(13, (i) => ([2, 6, 9].includes(i) ? '' : r(-43 + i * 7.400, -57, 4, 8, '#1d2430'))) + r(-46, -63, 20, 3, '#5bb8d6') + serie(4, (i) => o(20 + i * 7, -61.500, 1.800, 1.800, '#e2574c')),
  saxofon: () => l('M-26 -100L-8 -104Q2 -104 4 -92L6 -34Q8 -8 24 -8Q40 -10 38 -34L36 -46', '#b3801c', 13) + l('M-26 -100L-8 -104Q2 -104 4 -92L6 -34Q8 -8 24 -8Q40 -10 38 -34L36 -46', '#e5b53f', 9) + p('M24 -48L50 -56L44 -30L32 -28Z', '#e5b53f') + o(37, -53, 14, 4.500, '#8a6420') + r(-38, -103, 14, 6, '#1d2430', 2) + serie(6, (i) => o(4.500 + i * 0.300, -84 + i * 10, 3.600, 3.600, '#ffe594')),
  violin: () => en(-6, -52, 1, p('M0 46Q-24 46 -20 24Q-18 14 -12 10Q-18 4 -16 -6Q-12 -18 0 -18T16 -6Q18 4 12 10Q18 14 20 24Q24 46 0 46Z', '#a8562a') + p('M0 46Q24 46 20 24Q18 14 12 10Q18 4 16 -6Q12 -18 0 -18Z', '#8a4420') + r(-2.500, -48, 5, 50, '#2a1a12') + r(-3.500, 22, 7, 20, '#2a1a12', 2) + o(0, -50, 4, 4, '#8a4420') + l('M-8 12Q-11 18 -8 24M8 12Q11 18 8 24', '#2a1a12', 1.600) + r(-6, 16, 12, 2.500, '#f1d9a8'), 18) + l('M34 -100L46 -12', '#6b3f24', 2.500) + l('M38 -98L50 -14', '#f6f1e6', 1.500),
  piano: () => r(-46, -90, 92, 90, '#8b4a2a', 3) + r(-42, -84, 84, 30, '#a55c36', 2) + r(-52, -50, 104, 8, '#6f3820', 2) + r(-48, -49, 96, 5, '#fff') + serie(12, (i) => ([2, 6, 9].includes(i) ? '' : r(-43 + i * 7.400, -49, 3.600, 3, '#1d2430'))) + r(-42, -40, 84, 32, '#7b3f24', 2) + r(-14, -80, 28, 18, '#fbf8f0') + l('M-10 -75H10M-10 -71H10M-10 -67H6', '#94a1ac', 1) + r(-48, -4, 12, 4, '#5a2c18') + r(36, -4, 12, 4, '#5a2c18') + r(-6, -5, 4, 5, '#e5b53f') + r(2, -5, 4, 5, '#e5b53f'),
  'piano-cola': () => p('M-44 -48L-34 -104Q4 -106 12 -82Q18 -64 48 -62V-48Z', '#23262d') + p('M-36 -54L-29 -96Q0 -98 6 -78Q12 -60 34 -57V-54Z', '#b3801c') + r(-48, -50, 98, 16, '#14161b', 4) + r(-48, -42, 40, 5, '#fff') + serie(6, (i) => r(-45 + i * 6.400, -42, 3, 3, '#14161b')) + r(-40, -34, 5, 34, '#14161b') + r(36, -34, 5, 34, '#14161b') + r(-3, -34, 5, 34, '#14161b') + l('M30 -60L10 -78', '#14161b', 2),
  cromos: () => en(-14, -4, 0.840, pieza('cromo'), -12) + en(16, 0, 0.840, pieza('cromo'), 10),
  figuras: () => serie(3, (i) => en(-34 + i * 34, 0, 1, o(0, -3, 14, 4, '#3f7a58') + r(-7, -24, 5, 20, '#26303a') + r(2, -24, 5, 20, '#26303a') + r(-9, -46, 18, 24, ['#d8434e', '#26508f', '#e5b53f'][i]!, 3) + l('M-6 -44L6 -26', '#fff', 2) + o(0, -54, 7, 8, '#efc6a4') + p('M-10 -58H10L7 -72H-7Z', '#1d2430') + r(-3, -80, 6, 10, ['#fff', '#d8434e', '#fff'][i]!, 2) + l('M13 -10V-66', '#8a6430', 2.500))),
  vinilos: () => r(-44, -86, 68, 68, '#e2574c', 2) + o(-10, -52, 22, 22, '#f0c04f') + r(-44, -28, 68, 10, '#c1443a') + o(24, -46, 32, 32, '#16181d') + serie(3, (i) => `<circle cx="24" cy="-46" r="${17 + i * 5}" fill="none" stroke="#3a3f49" stroke-width="1"/>`) + o(24, -46, 11, 11, '#5bb8d6') + o(24, -46, 2, 2, '#fff') + r(-50, -10, 100, 10, '#8a5a38', 2),
  sellos: () => r(-48, -78, 96, 76, '#7b2f3a', 4) + r(-43, -74, 42, 68, '#fbf6e8') + r(1, -74, 42, 68, '#f4ecd8') + serie(8, (i) => { const x = -39 + (i % 4) * 20 + (i % 4 > 1 ? 6 : 0), y = -68 + Math.floor(i / 4) * 32; return r(x, y, 15, 24, '#fff') + r(x + 1.500, y + 1.500, 12, 21, ['#5bb8d6', '#e2574c', '#3f9a5c', '#e5b53f', '#9a63c9', '#26508f', '#efa23a', '#d8234a'][i]!) + o(x + 7.500, y + 11, 4, 5.500, '#ffffff90'); }),
  comics: () => en(-12, -6, 1, r(-26, -84, 54, 80, '#26508f', 2), -9) + en(10, -2, 1, r(-28, -90, 58, 86, '#f0c04f', 2) + r(-24, -86, 50, 16, '#d8434e') + r(-18, -82, 38, 8, '#fff', 1) + p('M0 -64L7 -48L24 -50L12 -36L20 -20L2 -28L-14 -16L-10 -34L-24 -44L-8 -48Z', '#e2574c') + p('M1 -56L5 -46L15 -46L8 -38L12 -28L1 -33L-8 -26L-5 -37L-14 -44L-4 -46Z', '#fff') + r(20, -14, 6, 7, '#fff'), 6),
  monedas: () => serie(4, (i) => o(-24, -8 - i * 9, 22, 7, '#7b8893') + o(-24, -10 - i * 9, 22, 7, '#c9d3db')) + o(20, -36, 28, 28, '#7b8893') + o(19, -37, 26, 26, '#dce4ea') + o(19, -37, 20, 20, '#b9c4cd') + p('M10 -26Q10 -40 16 -42Q12 -54 22 -55Q31 -54 28 -44L32 -40L28 -38Q29 -30 24 -28V-22H12Z', '#8794a0'),
  camiseta: () => p('M-20 -96Q0 -84 20 -96L48 -80L38 -56L28 -60V-6H-28V-60L-38 -56L-48 -80Z', '#d8434e') + p('M-11 -92Q0 -84 11 -92Q0 -76 -11 -92Z', '#fff') + serie(3, (i) => r(-20 + i * 16, -84 + (i === 1 ? 6 : 2), 7, i === 1 ? 72 : 76, '#ffffff38')) + `<text x="0" y="-40" fill="#fff" font-size="28" font-weight="800" text-anchor="middle">10</text>` + l('M-18 -20Q-8 -34 -4 -20T8 -22T20 -26', '#1d2430', 2.500),
  vino: () => serie(3, (i) => en(-30 + i * 30, 0, 1, r(-9, -66, 18, 62, '#1f4a35', 4) + p('M-9 -62Q-9 -74 -4 -78V-98H4V-78Q9 -74 9 -62Z', '#1f4a35') + r(-4.500, -100, 9, 14, '#7b2438', 1.500) + r(-9, -48, 18, 24, '#fbf6e8') + r(-6, -44, 12, 3, '#7b2438') + l('M-5 -35H5M-5 -31H3', '#94a1ac', 1.200) + r(-6.500, -66, 2.500, 56, '#ffffff30', 1))) + r(-50, -14, 100, 14, '#c99a5c', 2) + r(-50, -14, 100, 3, '#e0b67c'),
  'primera-edicion': () => pieza('libro'),
  'moneda-oro': () => o(0, -48, 46, 45, '#a8772a') + p('M-40 -58Q-34 -94 4 -92Q44 -88 42 -46Q38 -8 0 -6Q-40 -10 -40 -58Z', '#e3bb5c') + `<circle cx="1" cy="-49" r="34" fill="none" stroke="#a8772a" stroke-width="2.500" stroke-dasharray="1 5" stroke-linecap="round"/>` + p('M-14 -24Q-10 -36 -12 -44Q-18 -72 4 -74Q22 -72 18 -58L25 -48L18 -45Q20 -34 8 -34L10 -24Z', '#b3801c') + l('M-12 -62Q2 -72 18 -62M-13 -57Q2 -66 18 -58', '#5f8f45', 3.500),
  flores: () => en(0, -8, 1.150, flores(0, 0, 1)),
  bombones: () => p('M0 -14C-70 -52 -42 -98 0 -76C42 -98 70 -52 0 -14Z', '#a3203c') + p('M0 -20C-60 -53 -38 -90 0 -69C38 -90 60 -53 0 -20Z', '#f3c9d2') + serie(9, (i) => { const x = [-28, -12, 12, 28, -22, 0, 22, -9, 9][i]!, y = [-68, -66, -66, -68, -52, -54, -52, -39, -39][i]!; return o(x, y, 7.500, 6.800, '#5a2f1c') + (i % 3 === 0 ? l(`M${x - 4} ${y - 1}q4 -4 8 0`, '#f6e7c8', 1.800) : i % 3 === 1 ? o(x, y - 1, 2.800, 2.400, '#e2574c') : o(x - 2, y - 2, 2.500, 1.800, '#8a5434')); }),
  peluche: () => o(-22, -90, 11, 11, '#b57a45') + o(22, -90, 11, 11, '#b57a45') + o(-22, -90, 6, 6, '#e8c39a') + o(22, -90, 6, 6, '#e8c39a') + o(0, -30, 32, 30, '#b57a45') + o(0, -26, 19, 19, '#e8c39a') + o(-32, -40, 10, 16, '#a56c3a') + o(32, -40, 10, 16, '#a56c3a') + o(-20, -8, 14, 9, '#a56c3a') + o(20, -8, 14, 9, '#a56c3a') + o(0, -74, 29, 25, '#b57a45') + o(0, -66, 13, 10, '#e8c39a') + o(0, -71, 5, 3.500, '#3a2419') + l('M0 -68V-63M-5 -61Q0 -58 5 -61', '#3a2419', 1.800) + o(-11, -79, 3, 3, '#1a1a1a') + o(11, -79, 3, 3, '#1a1a1a') + p('M0 -48L-15 -55V-41ZM0 -48L15 -55V-41Z', '#e2574c') + o(0, -48, 4, 4, '#c1443a'),
  juguete: () => l('M-54 -3H54', '#a27a4d', 4) + en(0, -3, 0.980, pieza('juguete')),
  'casa-munecas': () => p('M-52 -72L0 -110L52 -72Z', '#c1443a') + r(-46, -72, 92, 70, '#f7dfe6') + r(-46, -39, 92, 3, '#fff') + r(-1.500, -72, 3, 70, '#fff') + r(-40, -52, 18, 12, '#5bb8d6', 2) + r(-40, -57, 6, 6, '#fff', 1) + r(12, -58, 24, 19, '#ffe7a3', 1) + r(-36, -20, 22, 14, '#9a63c9', 3) + r(14, -14, 24, 3, '#8a5a38') + r(16, -12, 2, 10, '#8a5a38') + r(34, -12, 2, 10, '#8a5a38') + o(-24, -66, 4, 3, '#ffe594') + o(24, -33, 4, 3, '#ffe594') + o(0, -84, 8, 8, '#ffe7a3') + r(-50, -4, 100, 4, '#8a5a38'),
  'libro-dedicado': () => p('M0 -20Q-24 -34 -50 -26V-78Q-24 -86 0 -72Q24 -86 50 -78V-26Q24 -34 0 -20Z', '#26508f') + p('M0 -26Q-22 -38 -45 -31V-80Q-22 -86 0 -74Z', '#fffaf0') + p('M0 -26Q22 -38 45 -31V-80Q22 -86 0 -74Z', '#f4ecd8') + l('M-37 -68Q-24 -71 -10 -65M-37 -60Q-24 -63 -10 -57M-37 -52Q-24 -55 -16 -51', '#b9b2a6', 1.800) + l('M10 -46Q16 -62 20 -48T30 -50T40 -54', '#26508f', 2.400) + corazon(24, -66, 5, '#d8434e'),
  'album-fotos': () => r(-46, -88, 92, 80, '#8a5a38', 4) + r(-38, -88, 4, 80, '#5f3b22') + en(4, -48, 1, r(-22, -26, 44, 48, '#fff', 1) + r(-18, -22, 36, 32, '#8fd0ea') + o(-7, -4, 6, 7, '#efc6a4') + o(8, -4, 6, 7, '#b57a55') + r(-15, 2, 16, 8, '#e2574c', 3) + r(1, 2, 15, 8, '#3f9a5c', 3), -6) + l('M46 -56Q56 -52 50 -40', '#e5b53f', 3),
  perfume: () => r(-30, -62, 60, 60, '#f1c5a8', 8) + r(-24, -40, 48, 32, '#e79f7a', 5) + r(-30, -62, 12, 60, '#ffffff50', 6) + r(-9, -72, 18, 11, '#e5b53f', 1) + r(-14, -98, 28, 27, '#1d2430', 4) + r(-10, -94, 5, 19, '#ffffff40', 2) + r(-15, -36, 30, 17, '#fffaf0', 1) + l('M-10 -30H10M-6 -25H6', '#8a5a38', 1.500),
  cesta: () => l('M-36 -40Q0 -124 36 -40', '#8a5a2a', 6) + r(-20, -88, 13, 46, '#1f4a35', 3) + r(-17, -100, 7, 14, '#7b2438', 1) + p('M-4 -42L20 -66L34 -42Z', '#f0c04f') + o(16, -50, 3, 3, '#d6a433') + r(-40, -58, 17, 18, '#d8434e', 3) + r(-40, -60, 17, 5, '#fff', 2) + o(30, -44, 10, 9, '#9a3a55') + p('M-46 -42H46L36 0H-36Z', '#c99a5c') + serie(4, (i) => l(`M${-43 + i * 2.500} ${-32 + i * 9}H${43 - i * 2.500}`, '#a57838', 2)) + serie(7, (i) => l(`M${-36 + i * 12} -42L${-28 + i * 9.300} 0`, '#a5783890', 2)),
  'caja-musica': () => p('M-40 -40L-34 -92H34L40 -40Z', '#7b2f3a') + p('M-32 -44L-28 -86H28L32 -44Z', '#f3c9d2') + caja(-42, -40, 84, 40, '#a33f4c', '#7b2f3a') + r(-10, -22, 20, 8, '#e5b53f', 2) + o(0, -42, 26, 4, '#e5b53f') + p('M-14 -56Q0 -66 14 -56L10 -52H-10Z', '#fff') + l('M0 -44V-52M0 -60L-8 -74M0 -60L8 -74', '#efc6a4', 2.500) + r(-3, -68, 6, 11, '#f7a6c4', 2) + o(0, -73, 4.500, 5, '#efc6a4') + o(0, -77.500, 3, 2.500, '#3a2419') + l('M42 -22H50V-30', '#e5b53f', 3),
  globo: () => p('M0 -110C-46 -110 -48 -62 -14 -34H14C48 -62 46 -110 0 -110Z', '#e2574c') + p('M0 -110C-24 -106 -24 -60 -6 -34H6C24 -60 24 -106 0 -110Z', '#f0c04f') + p('M0 -110C-8 -100 -8 -60 -2 -34H2C8 -60 8 -100 0 -110Z', '#e2574c') + l('M-13 -34L-9 -18M13 -34L9 -18', '#8a5a38', 1.500) + r(-11, -19, 22, 17, '#a5703f', 3) + r(-12, -20, 24, 4, '#8a5a38', 1) + en(-40, -18, 0.200, `<g fill="#fff"><rect y="20" width="150" height="34" rx="17"/><circle cx="60" cy="18" r="30"/></g>`),
  movil: () => r(-24, -98, 48, 96, '#1d2430', 9) + r(-20, -92, 40, 84, '#5bb8d6', 5) + serie(9, (i) => r(-15 + (i % 3) * 11, -78 + Math.floor(i / 3) * 14, 8, 8, ['#fff', '#f0c04f', '#e2574c'][i % 3]!, 2)) + r(-8, -96, 16, 3, '#000', 1.500),
  portatil: () => r(-40, -76, 80, 56, '#4a525a', 4) + r(-35, -71, 70, 46, '#8fd0ea') + p('M-35 -25V-44Q-10 -60 8 -44T35 -48V-25Z', '#3f9a5c') + p('M-52 -8L-42 -20H42L52 -8Q52 -4 46 -4H-46Q-52 -4 -52 -8Z', '#c9d3db') + r(-12, -11, 24, 4, '#94a1ac', 1),
  consola: () => r(-44, -60, 88, 22, '#1d2430', 3) + r(-44, -50, 88, 2, '#5bb8d6') + p('M-30 -30Q-44 -28 -46 -4Q-36 4 -24 -10H24Q36 4 46 -4Q44 -28 30 -30Z', '#dce4ea') + l('M-25 -25V-15M-30 -20H-20', '#4a525a', 4) + o(22, -22, 2.800, 2.800, '#3f9a5c') + o(29, -17, 2.800, 2.800, '#e2574c'),
  camara: () => r(-46, -74, 92, 62, '#26303a', 7) + p('M-18 -74L-12 -90H12L18 -74Z', '#26303a') + r(-46, -58, 92, 5, '#46525c') + o(0, -42, 25, 25, '#94a1ac') + o(0, -42, 21, 21, '#1d2430') + o(0, -42, 13, 13, '#26508f') + o(-5, -47, 4.500, 4, '#bfe0f0') + r(28, -82, 12, 8, '#e2574c', 2) + r(28, -68, 11, 6, '#f6f1e6', 1),
  televisor: () => r(-54, -88, 108, 70, '#1d2430', 3) + r(-50, -84, 100, 60, '#26508f') + p('M-50 -24V-44Q-20 -66 4 -46T50 -52V-24Z', '#e2574c') + o(26, -66, 8, 8, '#ffe594') + p('M-20 0L-14 -18H14L20 0Z', '#4a525a'),
  telescopio: () => l('M0 -48L-26 0M0 -48L26 0M0 -48V0', '#6b4a3a', 5) + en(0, -58, 1, r(-40, -11, 58, 22, '#26508f', 3) + r(16, -14, 26, 28, '#26508f', 3) + r(38, -15, 6, 30, '#e5b53f', 2) + r(-52, -7, 14, 14, '#1d2430', 2) + r(-14, -13, 6, 26, '#e5b53f'), -28),
};

const VESTIR: Record<string, (f: FormaJoya) => string> = { anillo, cadena, collar, pulsera, pendientes, reloj, broche };
export function dibujoObjeto(f: FichaObjeto): string {
  const forma = f.forma ?? FIJAS[f.id];
  if (f.clase && forma) return VESTIR[f.clase]!(forma);
  return COSAS[f.id]?.() ?? regalo;
}
