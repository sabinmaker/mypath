/** Herramientas de dibujo que comparten la cara, el pelo y la ropa. */
export type Lienzo = CanvasRenderingContext2D;
export type P = [x: number, y: number];
export type Rgb = [number, number, number];

export const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
export const mezcla = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, i) => v + (b[i]! - v) * t) as Rgb;
export const por = (a: Rgb, k: number | Rgb): Rgb => a.map((v, i) => Math.min(255, v * (typeof k === 'number' ? k : k[i]!))) as Rgb;
export const tinta = (c: Rgb, a = 1) => `rgba(${c.map((v) => Math.round(v)).join()},${a.toFixed(3)})`;
export const claridad = (c: Rgb) => (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;
export const entre = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const tramo = (v: number, de: number, a: number) => Math.max(0, Math.min(1, (v - de) / (a - de)));
export const espejo = (p: P[]): P[] => p.map(([x, y]) => [-x, y]);

/** Azar repetible: la misma persona sale siempre igual. */
export function dado(semilla: number): () => number {
  let s = (semilla * 2654435761 + 1013904223) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Curva suave que pasa por todos los puntos. */
export function curva(p: P[], n = 14): P[] {
  const r: P[] = [];
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(u)), t = u - k;
    const a = p[Math.max(0, k - 1)]!, b = p[k]!, c = p[k + 1]!, d = p[Math.min(p.length - 1, k + 2)]!;
    r.push([0, 1].map((j) => 0.5 * (2 * b[j]! + (c[j]! - a[j]!) * t + (2 * a[j]! - 5 * b[j]! + 4 * c[j]! - d[j]!) * t * t + (3 * b[j]! - a[j]! - 3 * c[j]! + d[j]!) * t ** 3)) as P);
  }
  return r;
}
export function trazar(c: Lienzo, p: P[], cerrado = false) {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (cerrado) c.closePath();
}
/** Contorno cerrado y suave. */
export function contorno(c: Lienzo, p: P[]) {
  const n = p.length;
  c.beginPath();
  c.moveTo(...p[0]!);
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n]!, b = p[i]!, d = p[(i + 1) % n]!, e = p[(i + 2) % n]!;
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
  c.closePath();
}
/** Mancha de color de bordes difuminados: con ella se modela todo el volumen. */
export function mancha(c: Lienzo, x: number, y: number, rx: number, ry: number, color: Rgb, fuerza: number, giro = 0) {
  if (fuerza <= 0.004) return;
  c.save();
  c.translate(x, y); c.rotate(giro); c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, tinta(color, fuerza)); g.addColorStop(0.35, tinta(color, fuerza * 0.78)); g.addColorStop(0.7, tinta(color, fuerza * 0.24)); g.addColorStop(1, tinta(color, 0));
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
/** Pincelada que nace fina, engorda y se afila. `forma` da el ancho según lo recorrido, de 0 a 1. */
export function pincelada(c: Lienzo, p: P[], ancho: number, color: string, forma: (t: number) => number = (t) => Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.7) {
  const n = p.length - 1, izq: P[] = [], der: P[] = [];
  for (let i = 0; i <= n; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[Math.min(n, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (ancho * forma(i / n)) / 2;
    const nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w;
    izq.push([p[i]![0] + nx, p[i]![1] + ny]); der.push([p[i]![0] - nx, p[i]![1] - ny]);
  }
  trazar(c, [...izq, ...der.reverse()], true);
  c.fillStyle = color;
  c.fill();
}
