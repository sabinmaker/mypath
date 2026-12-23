/** El paisaje del inicio: una vida es un día. Del amanecer a la noche, un árbol crece, florece y envejece. */
import { curva, dado, mancha, mezcla, pincelada, rgb, tinta, trazar, type Lienzo, type P, type Rgb } from './retratos/pincel';

const CIELO: [number, string][] = [[0, '#ffcdb4'], [0.2, '#ffe6c0'], [0.36, '#cfe6ea'], [0.52, '#9fd0ee'], [0.66, '#c3cfe0'], [0.78, '#eeb79c'], [0.88, '#a8688a'], [1, '#33285c']];
/** Cada árbol: su edad, su altura respecto al paisaje, sus hojas y cuántas conserva. */
export const ARBOLES: { edad: number; alto: number; hojas: string[]; copa: number }[] = [
  { edad: 1, alto: 0.09, hojas: ['#8fce5a', '#b6e277'], copa: 0 }, { edad: 7, alto: 0.2, hojas: ['#7cc254', '#a9db6c', '#5fa648'], copa: 0.75 },
  { edad: 17, alto: 0.33, hojas: ['#5fb05a', '#8fd070', '#3f8d4b'], copa: 0.95 }, { edad: 29, alto: 0.47, hojas: ['#f7a9bd', '#ffd3dc', '#e77f9d', '#8cc46c'], copa: 1.1 },
  { edad: 45, alto: 0.58, hojas: ['#3f9460', '#6bbb6a', '#26704c'], copa: 1.25 }, { edad: 63, alto: 0.6, hojas: ['#ee9231', '#f8bf52', '#cf5a2a', '#b03d2a'], copa: 1.15 },
  { edad: 82, alto: 0.57, hojas: ['#e7a86a', '#c06a5a', '#f3cf94'], copa: 0.2 },
];
const suelo = (x: number) => 0.8 - 0.045 * Math.sin(x * 4.4 + 0.5) - 0.02 * Math.sin(x * 9 + 2);
export const enSuelo = (x: number) => suelo(x);

const banda = (c: Lienzo, w: number, hacia: string, t: number) => { const g = c.createLinearGradient(0, 0, w, 0), z = rgb(hacia); for (const [k, x] of CIELO) g.addColorStop(k, tinta(mezcla(rgb(x), z, t))); return g; };

export function pintarFondo(c: Lienzo, w: number, h: number) {
  const d = dado(11);
  c.fillStyle = banda(c, w, '#ffffff', 0); c.fillRect(0, 0, w, h);
  // El horizonte es más claro que lo alto del cielo.
  const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(0.72, 'rgba(255,248,232,.42)'); v.addColorStop(1, 'rgba(255,248,232,.42)');
  c.fillStyle = v; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const x = 0.83 + 0.17 * Math.sqrt(d()), y = d() * 0.56, r = 0.5 + d() * 1.3; c.beginPath(); c.arc(x * w, y * h, r, 0, 7); c.fillStyle = `rgba(255,250,235,${((x - 0.8) * 4.4 * (0.4 + d() * 0.6)).toFixed(2)})`; c.fill(); }
  const estrecho = w < 720, sol: P = estrecho ? [w * 0.6, h * 0.37] : [w * 0.53, h * 0.24], luna: P = [w * 0.935, h * 0.19], r = Math.min(w, h * 1.6) * 0.045;
  mancha(c, ...sol, r * 6, r * 6, [255, 250, 220], 0.75); c.beginPath(); c.arc(...sol, r, 0, 7); c.fillStyle = '#fffbe6'; c.fill();
  mancha(c, ...luna, r * 3.4, r * 3.4, [255, 240, 225], 0.3); c.beginPath(); c.arc(...luna, r * 0.78, 0, 7); c.fillStyle = '#fbeedd'; c.fill();
  for (const [x, y, q] of [[-0.25, -0.2, 0.18], [0.2, 0.25, 0.13], [0.3, -0.35, 0.09]] as const) mancha(c, luna[0] + r * x, luna[1] + r * y, r * q * 1.5, r * q * 1.5, [205, 180, 175], 0.7);
  for (const [x, y, s] of [[0.36, 0.3, 1], [0.66, 0.17, 0.8], [0.77, 0.4, 0.9]] as const) if (!estrecho || y > 0.35) for (let i = 0; i < 9; i++) mancha(c, w * x + (i - 4) * h * 0.035 * s, h * y - Math.sin((i / 8) * 3.14) * h * 0.03 * s, h * 0.062 * s, h * 0.034 * s, [255, 252, 246], 0.5);
  // Tres filas de colinas, cada vez más cerca y más oscuras.
  ([[0.63, 0.05, 3, 0.4, '#7f9fb4', 0.34], [0.71, 0.045, 5.2, 2, '#4a7f7c', 0.52]] as const).forEach(([y, a, f, k, color, t]) => {
    trazar(c, [[0, h], ...Array.from({ length: 81 }, (_, i): P => [(i / 80) * w, h * (y - a * Math.sin((i / 80) * f + k) - a * 0.35 * Math.sin((i / 80) * f * 2.7))]), [w, h]], true);
    c.fillStyle = banda(c, w, color, t); c.fill();
  });
  trazar(c, [[0, h], ...Array.from({ length: 81 }, (_, i): P => [(i / 80) * w, h * suelo(i / 80)]), [w, h]], true);
  c.fillStyle = banda(c, w, '#1d4a3c', 0.78); c.fill();
  c.save(); c.clip();
  const g = c.createLinearGradient(0, h * 0.76, 0, h); g.addColorStop(0, 'rgba(255,240,190,.16)'); g.addColorStop(0.5, 'rgba(10,30,30,.06)'); g.addColorStop(1, 'rgba(8,22,30,.4)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.restore();
  // Hierba en la cresta.
  for (let i = 0; i < w / 3.2; i++) { const x = d(), y = suelo(x) * h, l = h * (0.008 + d() * 0.014), o = mezcla(cielo(x), rgb('#1d4a3c'), 0.62 + d() * 0.28); pincelada(c, [[x * w, y + 2], [x * w + (d() - 0.5) * l * 0.6, y - l * 0.5], [x * w + (d() - 0.4) * l, y - l]], h * 0.004, tinta(o), (q) => 1 - q); }
}
function cielo(x: number): Rgb { const i = Math.max(1, CIELO.findIndex((q) => q[0] >= x)), a = CIELO[i - 1]!, b = CIELO[i]!; return mezcla(rgb(a[1]), rgb(b[1]), (x - a[0]) / (b[0] - a[0])); }

/** Dibuja un árbol con la base en (x, y). */
export function pintarArbol(c: Lienzo, n: number, x: number, y: number, h: number, lugar: number) {
  const a = ARBOLES[n]!, alto = a.alto * h, d = dado(40 + n * 7), luz = cielo(lugar), noche = Math.max(0, lugar - 0.8) * 2.6;
  const corteza = mezcla(rgb(n < 2 ? '#7d9a4c' : '#6b4a38'), luz, 0.12), tono = (s: string): Rgb => mezcla(mezcla(rgb(s), luz, 0.13), rgb('#3a2350'), noche * 0.5);
  mancha(c, x + alto * 0.08, y + 2, alto * (0.2 + a.copa * 0.24), h * 0.016, [10, 30, 30], 0.5);
  if (!n) {
    pincelada(c, curva([[x, y + 2], [x - alto * 0.05, y - alto * 0.4], [x + alto * 0.04, y - alto * 0.72]]), alto * 0.09, tinta(corteza), () => 1);
    for (const [s, l, g] of [[-1, 0.62, 0.32], [1, 0.72, 0.38]] as const) { const p = curva([[x + alto * 0.03, y - alto * 0.68], [x + s * alto * l * 0.5, y - alto * (0.92 + g * 0.3)], [x + s * alto * l, y - alto * (0.72 + g * 0.5)]], 12); pincelada(c, p, alto * 0.36, tinta(tono(a.hojas[s < 0 ? 1 : 0]!)), (q) => Math.sin(Math.PI * q) ** 0.8); pincelada(c, p, alto * 0.025, tinta(tono('#5b9440')), () => 1); }
    return;
  }
  const puntas: P[] = [];
  const rama = (px: number, py: number, ang: number, l: number, w: number, k: number) => {
    const giro = (d() - 0.5) * 0.35, m: P = [px + Math.cos(ang) * l * 0.5, py + Math.sin(ang) * l * 0.5], f: P = [m[0] + Math.cos(ang + giro) * l * 0.5, m[1] + Math.sin(ang + giro) * l * 0.5];
    const p = curva([[px, py], m, f], 8);
    pincelada(c, p, w, tinta(mezcla(corteza, rgb('#2a1830'), 0.18 + noche * 0.4)), (q) => 1 - q * 0.42);
    pincelada(c, p.map(([u, v]): P => [u - w * 0.18, v]), w * 0.36, tinta(mezcla(corteza, luz, 0.4), 0.55), (q) => 1 - q * 0.5);
    if (k <= 2) puntas.push(f, m);
    if (k <= 0) return;
    const hijos = k > 2 && d() < 0.5 ? 3 : 2;
    for (let i = 0; i < hijos; i++) { const abre = (i / (hijos - 1) - 0.5) * (0.95 + d() * 0.4); rama(f[0], f[1], ang * 0.86 - 1.5708 * 0.14 + abre + (d() - 0.5) * 0.2, l * (0.7 + d() * 0.12), w * 0.6, k - 1); }
  };
  const nivel = n < 2 ? 3 : 4, ancho = alto * (n < 3 ? 0.05 : 0.075);
  rama(x, y + 3, -1.5708 + (d() - 0.5) * 0.08, alto * 0.33, ancho, nivel);
  if (n > 3) for (const s of [-1, 1]) pincelada(c, curva([[x + s * ancho * 0.2, y - alto * 0.09], [x + s * ancho * 0.6, y - alto * 0.015], [x + s * ancho * 1.5, y + 4]], 8), ancho * 0.7, tinta(mezcla(corteza, rgb('#2a1830'), 0.2 + noche * 0.4)), (q) => 1 - q * 0.8);
  // Hojas en racimos: las de abajo en sombra, las de arriba a la izquierda con luz.
  const r = alto * 0.105 * Math.min(1.1, a.copa + 0.2), cy = puntas.reduce((s, q) => s + q[1], 0) / puntas.length, total = Math.round(puntas.length * 21 * a.copa), hojas: [number, number, number][] = [];
  for (let i = 0; i < total; i++) { const q = puntas[Math.floor(d() * puntas.length)]!, g = d() * 6.283, z = Math.sqrt(d()) * r; hojas.push([q[0] + Math.cos(g) * z * 1.15, q[1] + Math.sin(g) * z * 0.9, 0]); }
  for (const q of hojas) q[2] = (cy - q[1]) / (alto * 0.5) - (q[0] - x) / (alto * 0.9) + (d() - 0.5) * 0.7;
  hojas.sort((p, q) => p[2] - q[2]);
  const pinta = (u: number, v: number, l: number, s: number) => { const base = tono(a.hojas[Math.floor(d() * a.hojas.length)]!); c.beginPath(); c.ellipse(u, v, s, s * 0.62, d() * 3.14, 0, 7); c.fillStyle = tinta(mezcla(base, l > 0 ? [255, 248, 214] : [20, 34, 52], Math.min(0.42, Math.abs(l) * (l > 0 ? 0.3 : 0.55))), 0.94); c.fill(); };
  const tam = Math.max(1.6, h * (n < 2 ? 0.0085 : 0.0105));
  for (const [u, v, l] of hojas) pinta(u, v, l, tam * (0.7 + d() * 0.7));
  // En otoño y en invierno las hojas van cayendo.
  if (n > 4) for (let i = 0; i < (n === 5 ? 26 : 34); i++) { const u = x + (d() - 0.5) * alto * 1.1, enTierra = d() < 0.6; pinta(u, enTierra ? y + d() * h * 0.035 : y - d() * alto * 0.42, 0.1, tam * 0.85); }
}
