/** Peina y pinta el pelo: masas de color y, encima, mechones que siguen la caída de cada peinado. */
import { BARBAS, type Barba, type Corte } from '../../datos/peinados';
import type { Medidas } from './cara';
import { claridad, curva, dado, entre, mancha, mezcla, pincelada, por, tinta, tramo, trazar, type Lienzo, type P, type Rgb } from './pincel';
import type { Pose } from './pose';

export interface Melena {
  corte: Corte; largo: number; densidad: number; rizo: number; color: Rgb;
  /** De 0 a 1. */
  canas: number; calvicie: number; entradas: boolean; semilla: number;
}
type Capa = 'fondo' | 'medio' | 'delante';
const CANA: Rgb = [205, 203, 201];
/** Lo que mide en el dibujo una unidad del catálogo de peinados. */
const U = 60;

export class Peluquero {
  private d: () => number;
  private k: Melena;
  private base: Rgb; private luz: Rgb;
  private rizo: number;
  private e: number;

  constructor(public c: Lienzo, private p: Pose, private m: Medidas) {
    this.k = p.melena;
    this.d = dado(this.k.semilla + 77);
    const { color, canas, corte } = this.k, l = claridad(color);
    this.base = mezcla(color, CANA, canas * 0.86);
    this.luz = mezcla(por(this.base, 1.35), l < 0.16 ? [150, 128, 118] : [255, 232, 196], l < 0.16 ? 0.3 : 0.32);
    this.rizo = Math.min(corte.rizoMaximo ?? 3, Math.max(corte.rizoMinimo ?? 0, this.k.rizo));
    // El pelo rizado abulta más.
    this.e = 4 + (corte.volumen ?? 0.5) * 7 * this.k.largo + (this.k.largo > 0.6 && corte.largo[0] > 0.3 ? this.rizo * 2.4 : 0);
  }

  // ——— Pinceles ———
  private tono(): Rgb { const a = this.d(); const suyo = mezcla(por(this.k.color, 0.5 + a * 0.62), this.luz, a > 0.78 ? (a - 0.78) * 1.9 : 0), q = this.k.canas; return q <= 0.02 ? suyo : mezcla(suyo, por(CANA, 0.7 + a * 0.4), Math.min(1, q * (this.d() < q ? 1.25 : 0.75))); }

  /** Un mechón ancho: rellena lo que hay entre las guías y lo cubre de hebras que las siguen. */
  private panel(guias: P[][], o: { n?: number; ancho?: number; oscuro?: number; brillo?: number; suelto?: number; relleno?: number; liso?: boolean; puntas?: number } = {}) {
    const { c, d } = this, rizo = o.liso ? 0 : this.rizo, largo = guias[0]!.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - guias[0]![i]![0], q[1] - guias[0]![i]![1]), 0);
    // Cuanto más ondulado, más puntos hacen falta para que la curva no se quiebre.
    const J = Math.round(Math.max(14, Math.min(46, largo / (rizo > 1 ? 6.5 : 10)))), G = guias.map((g) => curva(g, J));
    const amp = [0.8, 4.2, 6, 6.5][rizo]! * Math.min(1, largo / 110), vueltas = (largo / [150, 88, 46, 34][rizo]!) * Math.PI * 2, desfase = d() * 6;
    const punto = (u: number, j: number, fase: number): P => {
      const x = u * (G.length - 1), i = Math.min(G.length - 2, Math.floor(x)), q = entre(G[i]![j]!, G[i + 1]![j]!, x - i);
      if (amp < 0.5) return q;
      const a = entre(G[i]![Math.max(0, j - 1)]!, G[i + 1]![Math.max(0, j - 1)]!, x - i), b = entre(G[i]![Math.min(J, j + 1)]!, G[i + 1]![Math.min(J, j + 1)]!, x - i), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const w = amp * Math.min(1, (j / J) * 2.4) * Math.sin((j / J) * vueltas + desfase + fase);
      return [q[0] - ((b[1] - a[1]) / l) * w, q[1] + ((b[0] - a[0]) / l) * w];
    };
    const hebra = (u: number, fase: number, de = 0, a = J) => Array.from({ length: a - de + 1 }, (_, j) => punto(u, j + de, fase));
    // Las melenas acaban en puntas desiguales, no en un corte recto.
    const tope = largo > 170 && (o.puntas ?? 9) > 2 ? J - Math.round(J * 0.07) : J, filas = (j: number) => Array.from({ length: 13 }, (_, i) => punto(i / 12, j, 0));
    trazar(c, [...hebra(0, 0, 0, tope), ...(tope < J ? Array.from({ length: 15 }, (_, i) => punto(i / 14, i % 2 ? tope - Math.round(J * 0.1) : J - (i * 5) % 3, 0)) : filas(tope)), ...hebra(1, 0, 0, tope).reverse(), ...filas(0).reverse()], true);
    c.fillStyle = tinta(por(this.base, (o.oscuro ?? 1) * 0.6), o.relleno ?? 1); c.fill();
    const n = Math.round((o.n ?? 60) * 1.9 * Math.min(1, 0.45 + this.k.densidad * 0.55)), w = (o.ancho ?? 3.4) * 0.66;
    for (let i = 0; i < n; i++) {
      const u = Math.min(1, Math.max(0, ((i * 0.618034) % 1) + (d() - 0.5) * 0.05)), clump = Math.floor(u * 7) * 0.75 * (rizo ? 1 : 0), corta = Math.round(d() * (o.puntas ?? (tope < J ? J * 0.13 : 1.6))), t = por(this.tono(), o.oscuro ?? 1);
      const h = hebra(u, clump, 0, J - corta).map(([x, y], j): P => [x + Math.sin(i * 1.7 + (j / J) * 6) * (o.suelto ?? 0.8), y]);
      pincelada(c, h, w * (0.6 + d() * 0.9), tinta(t, 0.86), (q) => 0.5 + 0.5 * Math.min(1, q * 5) - (tope < J ? 0.82 : 0.72) * q ** 5);
    }
    // El brillo cruza los mechones a la misma altura.
    const b = (o.brillo ?? 1) * (rizo === 3 ? 0.45 : 1);
    if (b > 0) for (let i = 0; i < n * 0.6; i++) { const u = d(), j = Math.floor(J * (0.16 + d() * 0.13)); pincelada(c, hebra(u, Math.floor(u * 7) * 0.75 * (rizo ? 1 : 0), j, j + Math.round(J * (0.22 + d() * 0.1))), w * 0.62, tinta(this.luz, (0.16 + d() * 0.26) * b), (q) => Math.sin(Math.PI * q)); }
  }

  /** Rastas y trenzas finas: cordones con volumen propio. */
  private cordones(guias: P[][], n: number, w: number, trenza: boolean) {
    const { c, d } = this, G = guias.map((g) => curva(g, 26));
    for (const i of Array.from({ length: n }, (_, x) => x).sort((a, b) => Math.abs(b - n / 2) - Math.abs(a - n / 2) + (b % 2) - (a % 2))) {
      const u = n < 2 ? 0.5 : i / (n - 1), x = u * (G.length - 1), k = Math.min(G.length - 2, Math.floor(x)), corta = Math.floor(d() * 3), fase = d() * 6;
      const h = Array.from({ length: 27 - corta }, (_, j): P => { const q = entre(G[k]![j]!, G[k + 1]![j]!, x - k); return [q[0] + Math.sin(j * 0.32 + fase) * w * 0.16, q[1]]; }), t = mezcla(por(this.k.color, 0.75 + d() * 0.4), CANA, d() < this.k.canas ? 0.8 : 0);
      const forma = (q: number) => Math.min(1, 0.7 + q * 2) * (1 - 0.45 * q ** 6);
      pincelada(c, h, w * 1.22, tinta(por(t, 0.32)), forma);
      pincelada(c, h, w * 0.92, tinta(t), forma);
      const L = h.length - 1;
      for (let j = 0; j < L; j++) for (const z of trenza ? [0, 0.5] : [0.25]) {
        const q = entre(h[j]!, h[j + 1]!, z), b = h[j + 1]!, a = h[j]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = w * 0.44 * forma(j / L), s = trenza && (j * 2 + (z ? 1 : 0)) % 2 ? -1 : 1;
        c.beginPath(); c.moveTo(q[0] - nx * r * s, q[1] - ny * r * s); c.quadraticCurveTo(q[0] + ((b[0] - a[0]) / l) * w * 0.5, q[1] + ((b[1] - a[1]) / l) * w * 0.5, q[0] + nx * r * s * 0.8, q[1] + ny * r * s * 0.8);
        c.lineWidth = Math.max(0.8, w * 0.13); c.strokeStyle = tinta(j % 2 ? this.luz : por(t, 0.45), 0.5); c.stroke();
      }
    }
  }

  /** Una trenza gruesa que sigue un recorrido. */
  private trenza(camino: P[], ancho: number) {
    const { c, d } = this, h = curva(camino, 24);
    pincelada(c, h, ancho * 1.05, tinta(por(this.base, 0.4)), (q) => 1 - 0.4 * q);
    for (let j = 0; j < 22; j++) {
      const a = h[j]!, b = h[Math.min(24, j + 2)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, r = (ancho / 2) * (1 - (j / 24) * 0.4), s = j % 2 ? 1 : -1;
      const de: P = [a[0] - dy * r * s, a[1] + dx * r * s], fin: P = [a[0] + dx * ancho * 0.62 + dy * r * 0.34 * s, a[1] + dy * ancho * 0.62 - dx * r * 0.34 * s], medio: P = [a[0] + dx * ancho * 0.5 - dy * r * 0.95 * s, a[1] + dy * ancho * 0.5 + dx * r * 0.95 * s];
      const lobulo = curva([de, medio, fin], 8);
      pincelada(c, lobulo, r * 1.15, tinta(por(this.base, 0.45)), (q) => Math.sin(Math.PI * (0.12 + q * 0.8)));
      pincelada(c, lobulo, r * 0.98, tinta(por(this.base, 0.92)), (q) => Math.sin(Math.PI * (0.12 + q * 0.8)));
      for (let i = 0; i < 5; i++) pincelada(c, lobulo.map(([x, y]): P => [x + dx * (i - 2) * r * 0.14, y + dy * (i - 2) * r * 0.14]), 1.5, tinta(i === 1 ? this.luz : this.tono(), 0.7));
    }
    const f = h[23]!;
    for (let i = 0; i < 9; i++) pincelada(c, curva([f, [f[0] + (d() - 0.5) * 9, f[1] + 12], [f[0] + (d() - 0.5) * 12, f[1] + 24]], 6), 3, tinta(this.tono()), (q) => 1 - q);
    pincelada(c, [[f[0] - ancho * 0.3, f[1] - 1], [f[0], f[1] + 1], [f[0] + ancho * 0.3, f[1] - 1]], 5, tinta(this.goma()), () => 1);
  }
  private goma(): Rgb { return ([[166, 52, 70], [44, 52, 74], [212, 168, 88], [70, 120, 116]] as Rgb[])[this.k.semilla % 4]!; }

  private bola(x: number, y: number, r: number) {
    const { c, d } = this, afro = this.rizo === 3;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = tinta(por(this.base, 0.5)); c.fill();
    if (afro) { this.rizos(() => { const a = d() * 6.283, q = Math.sqrt(d()) * r; return [x + Math.cos(a) * q, y + Math.sin(a) * q, 1 - q / r]; }, r * 7, 4.6); return; }
    for (let i = 0; i < 46; i++) {
      const a = d() * 6.283, q = r * (0.25 + d() * 0.72), giro = 1.3 + d() * 1.5;
      pincelada(c, Array.from({ length: 10 }, (_, j): P => { const z = a + (j / 9) * giro; return [x + Math.cos(z) * q, y + Math.sin(z) * q * 0.92]; }), 3.4, tinta(this.tono(), 0.85));
    }
    for (let i = 0; i < 9; i++) { const q = r * (0.45 + d() * 0.4); pincelada(c, Array.from({ length: 8 }, (_, j): P => { const z = 3.6 + (j / 7) * 1.2; return [x + Math.cos(z) * q, y + Math.sin(z) * q * 0.92]; }), 2, tinta(this.luz, 0.45)); }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); mancha(c, x + r * 0.4, y + r * 0.6, r, r * 0.7, por(this.base, 0.3), 0.5); c.restore();
  }

  /** Textura de pelo muy rizado. El tercer número dice cuánta luz le da, de 0 a 1. */
  private rizos(donde: () => [number, number, number], n: number, r: number) {
    const { c, d } = this;
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const [x, y, l] = donde(), a = d() * 6.283, q = r * (0.45 + d() * 0.65), cana = d() < this.k.canas;
      c.beginPath(); c.arc(x, y, q, a, a + 2.4 + d() * 2.4);
      c.lineWidth = r * (0.24 + d() * 0.2);
      c.strokeStyle = cana ? tinta(por(CANA, 0.7 + d() * 0.4), 0.8) : tinta(d() < 0.22 + l * 0.35 ? mezcla(this.k.color, this.luz, 0.3 + l * 0.5) : por(this.k.color, 0.45 + d() * 0.6), 0.75); c.stroke();
    }
  }

  // ——— Formas de la cabeza ———
  /** Contorno exterior del pelo, de la oreja izquierda (−1) a la derecha (1). */
  private silueta(s: number, e: number, baja = 2): P {
    const w = this.m.sien + 2 + e, a = Math.min(1, Math.abs(s) / 0.78), k = Math.sign(s) || 1, x = Math.sin((a * Math.PI) / 2) ** 0.94 * w, y = -38 - Math.cos((a * Math.PI) / 2) ** 0.92 * (81 + e);
    const q = Math.max(0, (Math.abs(s) - 0.78) / 0.22);
    return [k * (x - q * q * (baja > 10 ? e * 0.72 + 4 : Math.min(8, e * 0.55))), y + q * (38 + baja)];
  }
  /** Nacimiento del pelo; con la calvicie retrocede. */
  private linea(s: number): P {
    const { m, k } = this, q = k.calvicie, f = m.frente, hombre = this.p.sexo === 'hombre' && k.entradas ? 1 : 0, a = Math.abs(s), g = Math.sign(s) || 1;
    const p: P[] = [[0, f + 1 - q * 30], [30, f - 1 - hombre * 2 - q * 36], [m.sien - 24, f + 12 - hombre * 7 - q * 34], [m.sien - 9, -34 - q * 14], [m.pomulo - 7, -10], [m.pomulo - 2, 8]];
    const x = a * 5, i = Math.min(4, Math.floor(x)), z = curva(p.slice(Math.max(0, i - 1), i + 3), 1).length ? x - i : 0, h = this.interpola(p, i, z);
    return [g * h[0], h[1]];
  }
  private interpola(p: P[], k: number, t: number): P {
    const a = p[k - 1] ?? [-p[1]![0], p[1]![1]], b = p[k]!, c = p[k + 1]!, d = p[Math.min(p.length - 1, k + 2)]!;
    return [0, 1].map((j) => 0.5 * (2 * b[j]! + (c[j]! - a[j]!) * t + (2 * a[j]! - 5 * b[j]! + 4 * c[j]! - d[j]!) * t * t + (3 * b[j]! - a[j]! - 3 * c[j]! + d[j]!) * t ** 3)) as P;
  }
  private arco(f: (s: number) => P, de = -1, a = 1, n = 40) { return Array.from({ length: n + 1 }, (_, i) => f(de + ((a - de) * i) / n)); }

  /** Pelo pegado a la cabeza. `lados` va de 0, afeitado, a 1, tupido. */
  private casco(e: number, lados = 1, fuerza = 1, baja = 2) {
    const { c, d } = this;
    trazar(c, [...this.arco((s) => this.silueta(s, e, baja)), ...this.arco((s) => this.linea(s)).reverse()], true);
    const g = c.createLinearGradient(0, -92, 0, 4), t = por(this.base, 0.66);
    g.addColorStop(0, tinta(t, fuerza)); g.addColorStop(0.3, tinta(t, fuerza * (0.5 + lados * 0.5))); g.addColorStop(1, tinta(t, fuerza * lados));
    c.fillStyle = g; c.fill();
    // Los bordes no son una línea: nacen pelos cortos.
    const n = 130 * Math.min(1, this.k.densidad + 0.2);
    for (let i = 0; i < n; i++) {
      const s = d() * 2 - 1, a = this.linea(s), b = this.silueta(s, e, baja), q = d() * 0.5, o = entre(a, b, q), l = 0.1 + d() * 0.12, z = entre(a, b, q + l), y = tramo(o[1], -70, 0);
      pincelada(c, [o, entre(o, z, 0.5), z], 1.7, tinta(this.tono(), fuerza * (0.8 - y * (1 - lados) * 0.7)), (x) => 1 - x * 0.6);
    }
  }
  /** Pelo de punto: rapados y laterales muy cortos. */
  private punteado(donde: () => P, n: number, fuerza: number) {
    for (let i = 0; i < n; i++) { const [x, y] = donde(); this.c.fillStyle = tinta(por(this.tono(), 0.9), fuerza * (0.4 + this.d() * 0.6)); this.c.fillRect(x, y, 0.9, 1.7); }
  }
  /** Lo que cae a un lado (−1 izquierda, 1 derecha) desde la raya. */
  private lado(k: number, raya: number, o: { e?: number; fin: number; alza?: number; dentro?: number; abre?: number; n?: number; suelto?: number; finDentro?: number }) {
    const { m } = this, e = o.e ?? this.e, w = m.sien, alza = o.alza ?? 0, abre = o.abre ?? 0, i = this.linea(raya / w), arriba = this.silueta((raya / w) * 0.55, e), v = (a: number, y: number): P => [k * a, y];
    const f1 = this.silueta(k * 0.36, e), f2 = this.silueta(k * 0.68, e), lejos = Math.abs(k * (w - 8) - raya) / w;
    const fuera: P[] = [arriba, f1, f2, v(w + e + 1, -20)], dentro: P[] = [[i[0], i[1] - 1], [raya + (k * (w - 10) - raya) * 0.42, i[1] + 8 - alza * lejos], [raya + (k * (w - 6) - raya) * 0.84, -46 + (o.dentro ?? 0) * 0.3 - alza * 0.4], v(w - 3 - (o.dentro ?? 0) * 0.6, -16)];
    if (o.fin < 45) { fuera.push(v(w + e - 1, o.fin)); dentro.push(v(m.pomulo - 3, (o.finDentro ?? o.fin) - 2)); }
    else {
      const largo = tramo(o.fin, 110, 260), y1 = Math.min(56, o.fin * 0.5), y2 = (y1 + o.fin) / 2;
      fuera.push(v(w + e + 3 + abre, y1), v(w + e + 2 + abre * 1.2, y2), v(w + e * 0.4 - 6 + abre + largo * 6, o.fin));
      dentro.push(v(m.carrillo + 1 - (o.dentro ?? 0), y1), v(m.mandibula + 6 - (o.dentro ?? 0) - largo * 8, y2), v(m.mandibula - 2 - largo * 12, (o.finDentro ?? o.fin) - 5));
    }
    this.panel([fuera, this.medio(fuera, dentro), dentro], { n: o.n ?? 74, suelto: o.suelto ?? 0.8 });
  }
  private medio(a: P[], b: P[]): P[] { return a.map((q, i) => { const z = entre(q, b[i]!, 0.5); return i && i < 3 ? [z[0], z[1] - 2] : z; }); }
  /** La mata que queda detrás del cuello. */
  private trasera(fin: number, abre = 0, e = this.e) {
    const w = this.m.sien + e, y = Math.max(30, fin);
    this.panel([-1, -0.5, 0, 0.5, 1].map((s): P[] => [[s * w * 0.86, -72], [s * (w + 2), 0], [s * (w + abre), y * 0.62], [s * (w * 0.84 + abre * 0.45), y + (1 - s * s) * (7 + abre * 0.5)]]), { n: 90, ancho: 4.4, oscuro: 0.56, brillo: 0 });
  }
  /** Peinado hacia atrás desde la frente. */
  private atras(e: number, n = 110, liso = false) {
    this.panel(Array.from({ length: 11 }, (_, i): P[] => { const s = -1 + i / 5, a = this.linea(s), b = this.silueta(s * 0.74, e), q = this.silueta(s * 0.94, e); return [a, entre(entre(a, q, 0.42), b, 0.2), entre(q, b, 0.62), [b[0] * 0.86, b[1] - 0.5]]; }), { n, ancho: 2.7, liso, suelto: 0.4, puntas: 0.5 });
  }
  /** Mechones de punta. */
  private picos(de: number, a: number, e: number, n: number, sube: number) {
    const { d } = this;
    for (let i = 0; i < n; i++) {
      const capa = i / n, s = de + (a - de) * d(), r = entre(this.linea(s), this.silueta(s, e), 0.98 - capa * 0.86), f = this.silueta(s, e + sube * (0.5 + d() * 0.7)), giro = (d() - 0.35) * 16, fin: P = entre(r, [f[0] + giro, f[1]], 0.62 + d() * 0.38 - capa * 0.22), w = 9 + d() * 7;
      const h = curva([r, [(r[0] * 0.6 + fin[0] * 0.4) + giro * 0.1, (r[1] + fin[1]) / 2], fin], 8), t = this.tono();
      pincelada(this.c, h, w, tinta(por(t, 0.62)), (q) => (1 - q) ** 0.75);
      pincelada(this.c, h.map(([x, y]): P => [x - 1.2, y]), w * 0.66, tinta(t), (q) => (1 - q) ** 0.8);
      if (i % 2) pincelada(this.c, h.map(([x, y]): P => [x - 2, y]).slice(2), 1.8, tinta(this.luz, 0.5));
    }
  }
  private flequillo(que: NonNullable<Corte['flequillo']>, raya: number) {
    const { m, e } = this, w = m.sien;
    if (que === 'recto' || que === 'corto' || que === 'abierto') {
      const y = que === 'recto' ? m.cejaY - 5 : que === 'corto' ? m.frente + 23 : m.frente + 27, borde = que === 'recto' ? 0.9 : 0.84;
      this.panel(Array.from({ length: 9 }, (_, i): P[] => { const s = -1 + i / 4; return [[s * 25, -116 - e * 0.8], [s * w * 0.66, -92 - e * 0.3 + Math.abs(s) * 14], [s * w * (borde - 0.02), -52 + Math.abs(s) * 10], [s * w * borde + (que === 'abierto' ? 5 : 0), y + Math.abs(s) ** 2 * 7]]; }), { n: que === 'abierto' ? 70 : 96, ancho: que === 'abierto' ? 4 : 3.3, puntas: que === 'recto' ? 0.6 : 3.4, relleno: que === 'abierto' ? 0.85 : 1 });
      if (que !== 'recto') this.mechones(y, borde * w, que === 'corto' ? 12 : 9);
    } else if (que === 'lado') {
      const k = raya > 0 ? -1 : 1, x = -k * Math.abs(raya || 20);
      this.panel([[[x, -114 - e], [x + k * 46, -108 - e * 0.5], [k * (w - 6), -58], [k * (w - 1), -6]], [[x, -92], [x + k * 34, -72], [k * (w * 0.62), -40], [k * (w - 9), -14]], [[x - k * 4, m.frente], [x + k * 14, m.frente + 22], [k * w * 0.36, m.cejaY - 7], [k * (w * 0.74), m.cejaY + 3]]], { n: 80 });
    } else for (const k of [-1, 1]) this.panel([[[raya, -112 - e], [k * 38, -94 - e * 0.5], [k * (w - 3), -40], [k * (w + 3), 26]], [[raya, m.frente], [k * 22, m.frente + 26], [k * (w * 0.68), -18], [k * (w * 0.86), 30]]], { n: 40 });
  }
  /** Rompe el borde recto del flequillo. */
  private mechones(y: number, w: number, n: number) {
    for (let i = 0; i < n; i++) { const x = -w + ((i + 0.3 + this.d() * 0.4) / n) * 2 * w; pincelada(this.c, curva([[x * 0.86, y - 22], [x * 0.95, y - 8], [x + 2 + this.d() * 4, y + 3 + this.d() * 7]], 7), 8 + this.d() * 4, tinta(por(this.tono(), 0.85)), (q) => Math.min(1, q * 3) * (1 - q) ** 0.8); }
  }

  // ——— Peinados ———
  private get pegado() { return this.k.corte.mechas === 'pegadas'; }
  /** El pelo largo suelto cubre las orejas. */
  get tapaOrejas() { const { corte } = this.k; return !this.calvo && !corte.recogido && corte.hacia !== 'atras' && !this.pegado && (this.fin > 60 || (this.afro && corte.largo[0] * this.k.largo > 0.4)); }
  private get fin() { const { corte, largo } = this.k; return (corte.hasta ? 116 + (6.2 - corte.hasta) * 82 : -10 + corte.largo[1] * largo * U) - this.m.nino * 14; }
  private get afro() { return this.k.corte.hacia === 'fuera' && this.k.corte.largo[0] > 0.1 && !this.k.corte.recogido; }
  /** Con mucha calvicie solo quedan los lados. */
  private get calvo() { return this.k.calvicie > 0.62; }

  pintar(capa: Capa) {
    const { corte } = this.k, { m, e } = this, raya = (corte.raya ?? 0) * 82, larga = this.fin > 60, r = corte.recogido;
    if (this.k.densidad <= 0.01) return;
    if (this.calvo && capa === 'delante') return this.corona();
    if (capa === 'fondo') {
      if (corte.mechas === 'rastas' || corte.mechas === 'trencitas') { this.trasera(this.fin - 26, -6); return; }
      if (larga && !this.afro && !this.pegado) this.trasera(this.fin + (corte.hacia === 'atras' ? 6 : 0), corte.volumen! > 1.4 ? 16 : 3);
      if (corte.volumen! > 1.4 && corte.rizoMinimo) this.trasera(140, 30, e + 6);
      if (r === 'cola-alta') this.panel([[[-20, -122], [8, -166], [84, -146], [116, -30], [112, 70], [84, 168]], [[22, -116], [40, -136], [70, -100], [76, -20], [78, 70], [70, 172]]], { n: 74, ancho: 4, oscuro: 0.86 });
      if (r === 'mono') this.bola(m.pomulo - 14, 74, 31);
      if (corte.mechas === 'pegadas') this.cordones([[[-62, 20], [-66, 84], [-58, 150]], [[0, 20], [0, 84], [0, 150]], [[62, 20], [66, 84], [58, 150]]], 9, 11, true);
      return;
    }
    if (capa === 'medio') {
      if (r === 'mono-alto') this.bola(0, -138 - e * 0.6, 33);
      if (r === 'semi') this.bola(0, -128 - e * 0.6, 20);
      if (r === 'dos-monos') for (const k of [-1, 1]) this.bola(k * 56, -118, 27);
      if (r === 'cola') { this.panel([[[46, 66], [70, 92], [86, 150], [66, 236]], [[64, 46], [96, 90], [118, 154], [92, 244]]], { n: 60, ancho: 4 }); }
      if (r === 'trenza') this.trenza([[60, 56], [84, 108], [82, 180], [66, 250]], 34);
      if (r === 'dos-trenzas') for (const k of [-1, 1]) this.trenza([[k * 74, 36], [k * 88, 96], [k * 82, 160], [k * 70, 222]], 26);
      if (r === 'dos-colas') for (const k of [-1, 1]) this.panel([[[k * 72, -30], [k * 104, -40], [k * 134, 40], [k * 112, 146]], [[k * 74, -14], [k * 90, -6], [k * 98, 60], [k * 88, 150]]], { n: 48, ancho: 4 });
      return;
    }
    if (this.afro) return this.redondo(corte.largo[0] * this.k.largo);
    if (corte.mechas === 'rastas' || corte.mechas === 'trencitas') {
      const fino = corte.mechas === 'trencitas';
      this.casco(e);
      for (const k of [-1, 1]) {
        const w = m.sien, f = this.fin, s0 = this.silueta((raya / w) * 0.5, e), i = this.linea(raya / w);
        this.cordones([[s0, this.silueta(k * 0.42, e), this.silueta(k * 0.76, e), [k * (w + e + 6), 40], [k * (w + e + 4), f * 0.6], [k * (w + 4), f]], [i, [raya + k * 32, m.frente + (fino ? 2 : 6)], [k * (w - 5), -40], [k * (m.pomulo - 1), 20], [k * (m.mandibula + 6), f * 0.6], [k * (m.mandibula - 6), f - 6]]], fino ? 15 : 9, fino ? 7.4 : 12, fino);
      }
      return;
    }
    if (corte.mechas === 'pegadas') {
      this.casco(4, 1, 1);
      this.cordones(Array.from({ length: 11 }, (_, i): P[] => { const s = -1 + i / 5, a = this.linea(s), b = this.silueta(s * 0.78, 5), q = this.silueta(s * 0.94, 5); return [a, entre(entre(a, q, 0.42), b, 0.2), entre(q, b, 0.62), [b[0] * 0.9, b[1]]]; }), 11, 12, true);
      return;
    }
    const lados = corte.largo[1];
    // El cuero cabelludo asoma donde el pelo es muy corto.
    if (lados < 0.18) { trazar(this.c, [...this.arco((s) => this.silueta(s, 0.6)), ...this.arco((s) => this.linea(s)).reverse()], true); this.c.fillStyle = tinta(por(this.p.piel, 0.93)); this.c.fill(); }
    if (corte.largo[0] * this.k.largo < 0.12) return this.rapado(corte.largo[0]);
    if (corte.zona === 'cresta') { this.casco(2, 0.16, 0.34); this.puntosLados(420, 0.6); this.panel(Array.from({ length: 5 }, (_, i): P[] => { const s = -0.26 + i * 0.13, a = this.linea(s), b = this.silueta(s * 0.7, 26); return [a, [a[0] * 1.1, -100], [b[0] * 1.1, -128], b]; }), { n: 60, liso: true }); this.picos(-0.27, 0.27, 10, 40, 34); return; }
    if (r || (corte.hacia === 'atras' && lados > 0.3)) {
      if (r === 'semi') for (const k of [-1, 1]) this.lado(k, k * 16, { fin: this.fin, n: 64 });
      else if (larga) for (const k of [-1, 1]) { const w = m.sien, y = this.fin; this.panel([[[k * 40, -104], [k * (w + e), -52], [k * (w + e + 4), 20], [k * (w + e + 4), y * 0.6], [k * (w + 2), y]], [[k * (w - 12), -44], [k * (w - 5), -26], [k * (m.pomulo - 1), 24], [k * (m.mandibula + 8), y * 0.6], [k * (m.mandibula - 8), y - 4]]], { n: 64 }); }
      this.casco(e * 0.7);
      this.atras(e * (r ? 0.7 : 1), 120, !!r && this.rizo < 2);
      if (this.rizo === 3) this.rizos(() => this.dentro(e * 0.7), 240, 4);
      if (corte.raya === 0 && r) pincelada(this.c, curva([[0, m.frente + 2], [0, -96], [0, -118]]), 2.2, tinta(mezcla(this.p.piel, this.base, 0.35), 0.9));
      if (r === 'dos-colas') for (const k of [-1, 1]) pincelada(this.c, [[k * 74, -34], [k * 80, -24], [k * 76, -12]], 9, tinta(this.goma()), () => 1);
      return;
    }
    // Cortos y melenas.
    const corto = !larga, denso = tramo(lados, 0.04, 0.2);
    this.casco(corto ? 2 + lados * 14 : e * 0.8, denso, 0.5 + denso * 0.5);
    if (corto && denso < 0.7) this.puntosLados(520, 0.75);
    if (corte.hacia === 'arriba') { this.picos(-0.62, 0.62, 6, 60, 13 * (corte.volumen ?? 1)); }
    else if (corte.hacia === 'atras') this.tupe();
    else if (corte.hacia === 'delante') {
      if (lados > 0.45) for (const k of [-1, 1]) this.lado(k, 0, { fin: this.fin, dentro: 6, n: 50 });
      if (corte.largo[0] * this.k.largo > 0.3) this.flequillo(corte.flequillo ?? 'corto', raya); else this.panel(Array.from({ length: 9 }, (_, i): P[] => { const s = -0.72 + i * 0.18, a = this.linea(s), b = this.silueta(s * 0.6, 4); return [b, entre(b, a, 0.5), a]; }), { n: 90, ancho: 2.4, puntas: 2 });
    } else {
      const alza = corto ? (corte.volumen ?? 0.5) * 13 : 0, grande = raya > 0 ? -1 : 1, vuelo = corte.volumen! > 1.4 ? 16 : 0;
      const fin = corto ? Math.min(this.fin, 30) - (denso < 0.5 ? 26 : 0) : this.fin || 0, capas = !corte.hasta && larga;
      this.lado(-grande, raya, { fin, alza: alza * 0.5, abre: vuelo, n: larga ? 80 : 44, finDentro: capas ? fin * 0.8 : undefined });
      this.lado(grande, raya, { fin, alza, abre: vuelo, n: larga ? 84 : 78, finDentro: capas ? fin * 0.8 : undefined });
      if (corte.flequillo) this.flequillo(corte.flequillo, raya);
      if (corte.mechas === 'puntas') this.picos(-0.6, 0.6, e - 4, 26, 11);
      if (vuelo) this.rizos(() => this.dentro(e), 90, 6);
    }
    if (corto && this.rizo >= 2) { const h = corte.hacia === 'atras' || corte.hacia === 'arriba' ? 0.52 : 0.72; this.bultos(e + 1, 7, h); this.rizos(() => this.dentro(e + 2, h), 300, this.rizo === 3 ? 4 : 6.4); }
  }

  private dentro(e: number, hasta = 1, baja = 2): [number, number, number] { const s = (this.d() * 2 - 1) * hasta, q = 0.03 + this.d() * 0.95, [x, y] = entre(this.linea(s), this.silueta(s, e, baja), q); return [x, y, Math.max(0, Math.min(1, 0.5 - x / 190 - (y + 60) / 150))]; }
  private puntosLados(n: number, f: number) { this.punteado(() => { const s = (this.d() < 0.5 ? -1 : 1) * (0.62 + this.d() * 0.38); return entre(this.linea(s), this.silueta(s, 2), this.d()); }, n, f); }
  /** Contorno irregular del pelo rizado. */
  private bultos(e: number, r: number, hasta = 1, baja = 2) {
    const { c, d } = this; c.fillStyle = tinta(por(this.base, 0.62));
    for (let i = 0; i <= 44; i++) { if (baja > 10 && (i < 2 || i > 42)) continue; const [x, y] = this.silueta((-1 + i / 22) * hasta, e - r * 0.5, baja); c.beginPath(); c.arc(x, y, r * (0.7 + d() * 0.6), 0, 7); c.fill(); }
    for (let i = 0; i <= 30; i++) { const [x, y] = this.linea((-1 + i / 15) * Math.min(1, hasta)); c.beginPath(); c.arc(x, y - r * 0.2, r * (0.35 + d() * 0.3), 0, 7); c.fill(); }
  }
  private redondo(largo: number) {
    const e = Math.max(6, largo * U + 1), baja = largo > 0.4 ? 14 + largo * 42 : 2, r = largo > 0.4 ? 9 : 4.5;
    this.casco(e, 1, 1, baja);
    this.bultos(e, r, 1, baja);
    const area = 420 + largo * 1500;
    this.rizos(() => this.dentro(e + r * 0.4, 1, baja), area * Math.min(1, this.k.densidad + 0.15), largo > 0.4 ? 6.4 : 4.2);

  }
  private rapado(largo: number) {
    const f = Math.min(1, this.k.densidad + 0.1) * (0.42 + largo * 1.6);
    this.casco(1.5, 0.75, f * 0.82);
    this.punteado(() => { const [x, y] = this.dentro(1.5); return [x, y]; }, 1100 * this.k.densidad, 0.7);
  }
  private tupe() {
    this.panel(Array.from({ length: 9 }, (_, i): P[] => { const s = -0.66 + i * 0.165, a = this.linea(s), x = s * 88; return [a, [x * 1.02 - 3, m3(a[1], -104, 0.55)], [x + 5 * (1 - s * s * 2), -133 + s * s * 52], [x * 0.8 + 10 * (1 - s * s * 2), -141 + s * s * 66]]; }), { n: 110, ancho: 3.6, brillo: 1.3 });
  }
  /** Calvicie avanzada: pelo a los lados y la coronilla despejada. */
  private corona() {
    const { c } = this, f = 0.55 + this.k.densidad * 0.45;
    for (const k of [-1, 1]) {
      const w = this.m.sien;
      this.panel([[[k * (w - 7), -62], [k * (w + 6), -46], [k * (w + 11), -16], [k * (w + 7), 13]], [[k * (w - 9), -46], [k * (w - 6), -30], [k * (w - 3), -12], [k * (this.m.pomulo - 4), 8]]], { n: 54, ancho: 2.4, relleno: 0.7 * f, puntas: 2 });
    }
    mancha(c, -22, -94, 34, 15, [255, 244, 230], 0.34, -0.25);
  }

  // ——— Barba ———
  barba(tipo: Barba, bozo: number) {
    const b = BARBAS[tipo];
    if (tipo === 'afeitado' || bozo <= 0) return;
    const { c, d, m } = this, f = b.densidad * bozo, largo = b.largo * U * bozo, w = m.boca, zonas = b.zonas as readonly string[], y = m.bocaY + m.labioI;
    const rizo = this.rizo, corta = tipo === 'sombra', ex = corta ? 0 : 1 + largo * 0.22;
    this.rizo = Math.min(1, rizo);
    const mitad = (k: number): [P, P][] => [[[m.pomulo - 9, 4], [m.pomulo - 1, 4]], [[m.carrillo - 13, 40], [m.carrillo + ex * 0.7, 46]], [[w + 21, m.bocaY - 8], [m.mandibula + ex, m.barbilla - 33 + ex]], [[w + 5, m.bocaY + 5], [m.menton + 10 + ex * 0.8, m.barbilla - 14 + largo * 0.5]], [[14, y + 7], [m.menton * 0.62, m.barbilla + 1 + largo * 0.86]], [[0, y + 5], [0, m.barbilla + 2 + largo]]].map(([a, z]) => [[k * a![0]!, a![1]!], [k * z![0]!, z![1]!]]);
    const todo = [...mitad(-1), ...mitad(1).reverse().slice(1)], menton: [P, P][] = ([[-1, 1], [-0.5, 0.94], [0, 1], [0.5, 0.94], [1, 1]] as P[]).map(([s]) => [[s * 17, y + 5 + Math.abs(s) * 1], [s * 21, m.barbilla + largo * 0.9 - Math.abs(s) * 7]]);
    const bigote = [-1, 1].map((k): [P, P][] => [[[k * 0.6, m.narizY + 8], [k * 1, m.bocaY - m.labioS + 1]], [[k * 10, m.narizY + 6.5], [k * 15, m.bocaY - m.labioS + 1]], [[k * (w * 0.7), m.narizY + 11], [k * (w * 0.92), m.bocaY - 1]], [[k * (w * 0.92), m.bocaY - 9], [k * (w + 5), m.bocaY + 5 + (zonas.length === 1 ? largo * 0.4 : 0)]]]);
    if (corta) {
      const tonoB = por(this.base, 0.6), zona = (l: [P, P][]) => { const a = curva(l.map((q) => q[0]), 26), z = curva(l.map((q) => q[1]), 26); trazar(c, [...a, ...z.reverse()], true); c.fillStyle = tinta(tonoB, 0.16 * f); c.fill(); this.punteado(() => { const i = Math.floor(d() * 26), t = d(); return entre(entre(a[i]!, a[i + 1]!, t), entre(z[26 - i]!, z[25 - i]!, t), d()); }, l.length > 5 ? 900 * f : 130 * f, 0.62); };
      zona(todo); bigote.forEach(zona);
    } else {
      const pinta = (l: [P, P][], n: number, ancho: number, puntas = 2.4) => this.panel(l.map(([a, z]) => [a, [a[0] + (z[0] - a[0]) * 0.45, a[1] + (z[1] - a[1]) * 0.55], z]), { n: n * bozo, ancho, relleno: 0.66 * f, puntas, brillo: 0.6, suelto: 1 });
      if (zonas.includes('mandibula')) { pinta(todo, 210, 2.7); }
      else if (zonas.includes('perilla')) { pinta(menton, 74, 2.6); for (const k of [-1, 1]) pinta([[[k * (w + 1), m.bocaY - 1], [k * 16, y + 6]], [[k * (w + 7), m.bocaY - 1], [k * 22, y + 15]]], 14, 2.3); }
      for (const g of bigote) pinta(g, 34, 2.4, 1.4);
    }
    this.rizo = rizo;
  }
}
const m3 = (a: number, b: number, t: number) => a + (b - a) * t;
