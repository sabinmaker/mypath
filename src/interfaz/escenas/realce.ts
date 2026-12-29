/** Da volumen a un dibujo plano: cada pieza recibe su degradado, un canto de luz, otro de sombra y la sombra que deja en lo de detrás. */
export interface Bulto {
  /** Cuánto mide el dibujo para calcular el grosor de los cantos: a menor número, más finos. */
  ancho: number;
  /** Ancho real del lienzo, si es mayor. */
  lienzo?: number;
  relieve?: number; brillo?: number;
}
/** El volumen que le sienta bien a cada clase de dibujo. */
export const BULTO = {
  estampa: { ancho: 64 }, edificio: { ancho: 90, lienzo: 160, brillo: 0.7, relieve: 0.75 }, mascota: { ancho: 84, lienzo: 120, brillo: 0.65, relieve: 0.8 }, objeto: { ancho: 86, lienzo: 130, brillo: 0.75, relieve: 0.85 },
  vehiculo: { ancho: 80, lienzo: 160, brillo: 0.3, relieve: 0.5 }, casa: { ancho: 150, lienzo: 320, brillo: 0.45, relieve: 0.6 }, lugar: { ancho: 240, lienzo: 800, brillo: 0.45, relieve: 0.7 }, sala: { ancho: 120, lienzo: 300, brillo: 0.45, relieve: 0.7 },
} as const satisfies Record<string, Bulto>;

const rgb = (c: string) => { const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]; };
const mezcla = (c: string, con: readonly number[], k: number) => `#${rgb(c).map((x, i) => Math.max(0, Math.min(255, Math.round(x + (con[i]! - x) * k))).toString(16).padStart(2, '0')).join('')}`;
const claro = (c: string, k: number) => mezcla(c, [255, 250, 238], k);
const oscuro = (c: string, k: number) => { const [r, g, b] = rgb(c), m = (r + g + b) / 75; return mezcla(c, [r * 0.5 - m, g * 0.42 - m, b * 0.52 + 6], k); };
const luz = (c: string) => { const [r, g, b] = rgb(c); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
const paradas = (l: [number, string][]) => l.map(([a, b]) => `<stop offset="${a}" stop-color="${b}"/>`).join('');
const numero = (t: string, a: string) => Number(new RegExp(` ${a}="([-\\d.]+)"`).exec(t)?.[1] ?? 0);

/** Ancho y alto aproximados de una pieza, solo para decidir cuánto relieve lleva. */
function medida(etiqueta: string, t: string, u: number): [number, number] {
  if (etiqueta === 'rect') return [numero(t, 'width'), numero(t, 'height')];
  if (etiqueta === 'ellipse') return [numero(t, 'rx') * 2, numero(t, 'ry') * 2];
  if (etiqueta === 'circle') return [numero(t, 'r') * 2, numero(t, 'r') * 2];
  const d = / d="([^"]+)"/.exec(t)?.[1] ?? '';
  if (/[hvlqcast]/.test(d)) return [6 * u, 6 * u];
  if (/[HV]/.test(d)) return [99 * u, 99 * u];
  const n = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2);
  return [Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)];
}
type Forma = 'v' | 'h' | 'd' | 'b';
function degradado(id: string, c: string, k: Forma): string {
  const [, , azul] = rgb(c), blanco = luz(c) > 0.86 && azul > 205, bola = k === 'b';
  const L = blanco ? '#ffffff' : claro(c, luz(c) < 0.2 ? 0.3 : bola ? 0.5 : 0.34), M = blanco ? mezcla(c, [232, 238, 244], 0.35) : c, O = blanco ? mezcla(c, [168, 184, 204], 0.6) : oscuro(c, bola ? 0.55 : 0.42);
  if (bola) return `<radialGradient id="${id}" cx=".34" cy=".27" r=".82">${paradas([[0, L], [0.45, M], [1, O]])}</radialGradient>`;
  if (k === 'h') return `<linearGradient id="${id}">${paradas([[0, O], [0.32, L], [0.6, M], [1, O]])}</linearGradient>`;
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${k === 'v' ? 0 : 0.55}" y2="1">${paradas([[0, L], [0.42, M], [1, O]])}</linearGradient>`;
}

/** El mismo dibujo con volumen. Los nombres de sus degradados son fijos, así que hay que enseñarlo siempre como imagen aparte. */
export function realzar(s: string, { ancho, lienzo = ancho, relieve = 1, brillo = 1 }: Bulto, vista = `0 0 ${lienzo} ${lienzo}`): string {
  const [vx, vy, vw, vh] = vista.split(' ').map(Number) as [number, number, number, number];
  const u = ancho / 64, min = 3.2 * u, defs = new Map<string, string>(), usados = new Set<string>();
  const cuerpo = s.replace(/<(rect|path|ellipse|circle)\b[^>]*?\/>/g, (t: string, etiqueta: string) => {
    const relleno = / fill="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/.exec(t), trazo = / stroke="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/.test(t) ? numero(t, 'stroke-width') : 0;
    const [w, h] = medida(etiqueta, t, u);
    let z = t;
    if (relleno) {
      const k: Forma = etiqueta === 'ellipse' || etiqueta === 'circle' ? 'b' : etiqueta === 'path' ? 'd' : h > w * 2.4 ? 'h' : 'v', id = k + relleno[1]!.slice(1);
      if (!defs.has(id)) defs.set(id, degradado(id, relleno[1]!, k));
      z = z.replace(relleno[0], ` fill="url(#${id})"`);
    }
    const seVe = relleno ? Math.min(w, h) >= min || Math.max(w, h) >= min * 3 : trazo >= 1.7 * u, esFondo = etiqueta === 'rect' && w >= (lienzo > ancho ? lienzo : ancho * 1.6) * 0.93;
    // Lo que ya trae su propia luz se queda con ella: con dos, el navegador no sabe leer el dibujo.
    if (!seVe || esFondo || t.includes(' filter=')) return z;
    // Las líneas rectas no tienen ancho propio: su relieve se calcula sobre lo que se ve, y nada más, porque es lo que más cuesta.
    const filtro = (relleno ? 'P' : 'L') + ((relleno ? Math.min(w, h) < 9 * u : trazo < 3 * u) ? 'f' : 'g');
    usados.add(filtro);
    return z.replace(/\/>$/, ` filter="url(#${filtro})"/>`);
  });
  for (const f of usados) {
    const fino = f[1] === 'f', q = fino ? 0.75 : 1, n = (x: number) => +(x * u * relieve * (fino ? 0.5 : 1)).toFixed(2), op = (x: number) => +(x * q).toFixed(3);
    const zona = f[0] === 'L' ? `filterUnits="userSpaceOnUse" x="${vx}" y="${vy}" width="${vw}" height="${vh}"` : 'x="-40%" y="-40%" width="180%" height="190%"';
    const canto = (dx: number, dy: number, r: string, color: string, o: number) => `<feOffset in="b" dx="${n(dx)}" dy="${n(dy)}" result="${r}1"/><feComposite in="SourceAlpha" in2="${r}1" operator="out" result="${r}2"/><feFlood flood-color="${color}" flood-opacity="${op(o)}"/><feComposite in2="${r}2" operator="in" result="${r}"/>`;
    defs.set(f, `<filter id="${f}" ${zona}><feGaussianBlur in="SourceAlpha" stdDeviation="${n(0.75)}" result="b"/>${canto(0.9, 1.1, 'l', '#fffaf0', 0.62 * brillo)}${canto(-0.9, -1.1, 'k', '#0d1a33', 0.16 * (brillo + 1))}<feOffset in="b" dx="${n(0.5)}" dy="${n(1.1)}" result="c1"/><feFlood flood-color="#0a1530" flood-opacity="${op(0.3)}"/><feComposite in2="c1" operator="in" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/><feMergeNode in="k"/><feMergeNode in="l"/></feMerge></filter>`);
  }
  return `<defs>${[...defs.values()].join('')}</defs>${cuerpo}`;
}

/** Un fondo cuadrado con luz propia en vez de un color liso. */
function fondoConLuz(c: string, a: number): string {
  const noche = luz(c) < 0.4;
  return `<defs><linearGradient id="ff" x1="0" y1="0" x2="0" y2="1">${paradas([[0, claro(c, noche ? 0.12 : 0.35)], [1, oscuro(c, noche ? 0.35 : 0.2)]])}</linearGradient><radialGradient id="fl" cx=".4" cy=".34" r=".62"><stop offset="0" stop-color="#fff" stop-opacity="${noche ? 0.26 : 0.7}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="${a}" height="${a}" fill="url(#ff)"/><rect width="${a}" height="${a}" fill="url(#fl)"/>`;
}

const imagen = (vista: string, w: number, h: number, s: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vista}" font-family="system-ui, Segoe UI, Helvetica, Arial, sans-serif">${s}</svg>`)}`;

/** Un dibujo con volumen, como imagen suelta. */
export function imagenRealzada(vista: string, s: string, b: Bulto): string {
  const [, , w, h] = vista.split(' ').map(Number) as [number, number, number, number], k = Math.max(1, 480 / w);
  return imagen(vista, Math.round(w * k), Math.round(h * k), realzar(s, b, vista));
}
/** Un dibujo de `src/dibujos`, que ya trae su volumen: solo le hacen falta sus luces. */
export interface Luces { luces: string; /** Ancho de la foto en puntos. */ foto?: number }
export function imagenConLuces(vista: string, s: string, { luces, foto = 480 }: Luces): string {
  const [, , w, h] = vista.split(' ').map(Number) as [number, number, number, number], k = Math.max(1, foto / w);
  return imagen(vista, Math.round(w * k), Math.round(h * k), luces + s);
}
export const imagenEstampa = (fondo: string, s: string) => imagen('0 0 64 64', 256, 256, fondoConLuz(fondo, 64) + realzar(s, BULTO.estampa));
/** La misma sin volumen, que se pinta al momento. */
export const imagenLlana = (fondo: string, s: string) => imagen('0 0 64 64', 256, 256, `<rect width="64" height="64" fill="${fondo}"/>${s}`);
