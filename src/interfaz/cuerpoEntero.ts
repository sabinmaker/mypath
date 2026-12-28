/** Quien juega, de cuerpo entero: el cuerpo ya viene dibujado por zonas, y aquí se pinta con su piel y sus colores y se le pone su cara. */
import { deportePorId, type DeporteId } from '../datos/deportes/deportes';
import { estiloDe } from '../datos/deportes/estilos';
import medidas from '../dibujos/deportistas/medidas.json';
import type { Sexo } from '../motor/tipos';
import type { Aspecto } from '../sistemas/aspecto';
import { CAMPOS, claridad, DIBUJO, EMBLEMAS, FORMAS, queSeVea, type VistaClub } from './Equipacion';
import { medir, pielDe, pintarCara, pintarGafas, pintarOrejas } from './retratos/cara';
import { gesticular, pintarGesto, type Gesto } from './retratos/gestos';
import { Peluquero } from './retratos/pelo';
import { poseDe } from './retratos/pose';

interface Medida { x: number; y: number; w: number; h: number; cabeza?: number[]; pies?: number[][]; apoyos?: number[][] }
const MEDIDAS = medidas as Record<string, Medida>;
/** Lo que va detrás de quien compite. */
const DETRAS: Partial<Record<DeporteId, string>> = { ciclismo: 'bici', automovilismo: 'coche' };
const GORRO: Partial<Record<DeporteId, 'visera' | 'gorro' | 'casco' | 'nieve'>> = { beisbol: 'visera', natacion: 'gorro', ciclismo: 'casco', invierno: 'nieve' };
/** Dónde se planta en el lienzo de 960 por 540, por la mitad del cuerpo. */
const SITIO: Partial<Record<DeporteId, number>> = { automovilismo: 455, ciclismo: 560, tenis: 660, baloncesto: 690, rugby: 690 };
const NIVEL = 506;
/** Lo que mide un metro. */
const METRO = 232;

export interface Deportista { aspecto: Aspecto; sexo: Sexo; edad: number; apellido: string; deporte: DeporteId; club?: VistaClub | undefined; pais: [string, string]; semilla: number; gesto: Gesto | null }
export const hojasDe = (deporte: DeporteId, sexo: Sexo) => [`${deporte}-${sexo}`, ...(DETRAS[deporte] ? [DETRAS[deporte]] : [])];

type Rgb = [number, number, number];
const hex = (c: string): Rgb => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as Rgb;
const viveza = (c: string) => { const v = hex(c); return Math.max(...v) - Math.min(...v); };
/** `pecho` pinta en milímetros, con el cuello arriba y el centro en cero. */
interface Ropa { cuerpo: string; manga: string; pantalon: string; medias: string; detalle: string; pecho?: (c: CanvasRenderingContext2D) => void }
const EQUIPOS: [string, string][] = [['#b3202c', '#1d222b'], ['#1f4e8c', '#e9b52a'], ['#14705a', '#f0f2f4'], ['#d8661c', '#1c2b4a'], ['#23262d', '#d9b23c'], ['#5a2f86', '#f0f2f4'], ['#0f7f97', '#e8463a']];

const LETRA = (px: number, peso = 900) => `${peso} ${px}px "Mona Sans Variable", "Segoe UI", sans-serif`;
function letrero(c: CanvasRenderingContext2D, texto: string, x: number, y: number, px: number, color: string, ancho: number, borde?: string) {
  c.font = LETRA(px); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const k = Math.min(1, ancho / c.measureText(texto).width);
  c.save(); c.translate(x, y); c.scale(k, 1); c.lineJoin = 'round';
  if (borde) { c.strokeStyle = borde; c.lineWidth = px * 0.09; c.strokeText(texto, 0, 0); }
  c.fillStyle = color; c.fillText(texto, 0, 0); c.restore();
}
/** El escudo del club, bien grande. */
function escudo(c: CanvasRenderingContext2D, club: VistaClub, x: number, y: number, k: number) {
  const e = estiloDe(club), forma = new Path2D(FORMAS[e.forma]), jefe = e.campo === 'jefe', fondo = e.cuerpo, otro = e.segundo;
  const disco = e.campo === 'liso' ? fondo : claridad(fondo) < claridad(otro) ? fondo : otro, signo = queSeVea(disco, otro, e.detalle, fondo), cinta = queSeVea(disco, e.detalle, otro, fondo);
  c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round';
  c.strokeStyle = c.fillStyle = '#d9b45c'; c.lineWidth = 5; c.stroke(forma); c.fill(forma);
  c.translate(40, 48); c.scale(0.93, 0.93); c.translate(-40, -48);
  c.save(); c.clip(forma);
  c.fillStyle = fondo; c.fillRect(0, 0, 80, 96); c.fillStyle = otro; c.fill(new Path2D(CAMPOS[e.campo]));
  if (jefe) letrero(c, e.iniciales, 40, 29, 21, queSeVea(otro, fondo, e.detalle), 58);
  else { c.fillStyle = cinta; c.fillRect(0, 13, 80, 22); letrero(c, e.iniciales, 40, 31, e.forma === 'rombo' ? 17 : 20, queSeVea(cinta, disco, fondo, otro), e.forma === 'rombo' ? 34 : e.forma === 'redondo' || e.forma === 'ovalo' ? 46 : 58); if (e.campo !== 'liso') { c.beginPath(); c.arc(40, 60, 19, 0, 7); c.fillStyle = disco; c.fill(); c.strokeStyle = '#d9b45c'; c.lineWidth = 2.5; c.stroke(); } }
  c.translate(26, 46); c.scale(1.17, 1.17); c.fillStyle = jefe ? queSeVea(fondo, otro, e.detalle) : signo; c.fill(new Path2D(EMBLEMAS[e.emblema]), 'evenodd');
  c.restore(); c.strokeStyle = 'rgb(0 0 0 / .45)'; c.lineWidth = 2; c.stroke(forma); c.restore();
}
/** Un par de patrocinadores inventados, solo la forma. */
function marca(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, fondo: string) {
  c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = fondo; c.beginPath(); c.moveTo(x - r * 0.62, y + r * 0.42); c.lineTo(x - r * 0.1, y - r * 0.5); c.lineTo(x + r * 0.16, y); c.lineTo(x + r * 0.34, y - r * 0.24); c.lineTo(x + r * 0.66, y + r * 0.42); c.fill();
}
function dibujoTela(c: CanvasRenderingContext2D, club: VistaClub) {
  const e = estiloDe(club), k = 2.74;
  c.save(); c.translate(-110 * k, -206 * k + 40); c.scale(k, k); c.fillStyle = e.segundo; if (e.patron !== 'mangas') c.fill(new Path2D(DIBUJO[e.patron]));
  if (e.patron === 'faja') { c.fillStyle = e.detalle; c.fillRect(76, 0, 8, 220); c.fillRect(136, 0, 8, 220); }
  c.restore();
}

function ropaDe(d: Deportista): Ropa {
  const { deporte, apellido, semilla } = d, enEquipo = deportePorId(deporte).formato === 'equipo', suyo = EQUIPOS[semilla % EQUIPOS.length]!,
    club = enEquipo ? d.club ?? { id: `sin-club-${semilla}`, nombre: 'Equipo', colores: suyo, deporte } : undefined, dorsal = String((semilla % 23) + 1);
  if (club) {
    const e = estiloDe(club), pecho = e.patron === 'franja' || e.patron === 'faja' || e.patron === 'cruz' ? e.segundo : e.cuerpo, letra = queSeVea(pecho, e.detalle, e.segundo, e.cuerpo);
    return { cuerpo: e.cuerpo, manga: e.patron === 'mangas' ? e.segundo : e.patron === 'mitades' || e.patron === 'cuartos' ? e.segundo : e.cuerpo, pantalon: e.pantalon, medias: deporte === 'baloncesto' || deporte === 'voleibol' ? '#f1f3f5' : e.medias, detalle: e.detalle,
      pecho: (c) => { dibujoTela(c, club);
        if (deporte === 'baloncesto') { letrero(c, e.iniciales, 0, -262, 62, letra, 190, pecho); letrero(c, dorsal, 0, -112, 150, letra, 200, pecho); return; }
        if (deporte === 'beisbol') { c.strokeStyle = letra; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -480); c.lineTo(0, 100); c.stroke(); }
        if (deporte === 'voleibol') { letrero(c, dorsal, -58, -290, 92, letra, 90, pecho); escudo(c, club, 4, -390, 1.25); return; }
        if (deporte !== 'beisbol') marca(c, deporte === 'rugby' ? 66 : -66, -345, 21, letra, pecho);
        escudo(c, club, deporte === 'rugby' ? -140 : 14, -408, 1.6);
      } };
  }
  const [a, b] = d.pais, vivo = viveza(a) >= 60 ? a : viveza(b) >= 60 ? b : claridad(a) < 0.7 ? a : b, otro = queSeVea(vivo, vivo === a ? b : a, '#f2f4f6'), blanco = '#f2f4f6', [uno, dos] = suyo, sobreUno = queSeVea(uno, blanco, dos);
  switch (deporte) {
    case 'tenis': return { cuerpo: blanco, manga: blanco, pantalon: vivo, medias: blanco, detalle: vivo, pecho: (c) => { marca(c, 66, -345, 22, vivo, blanco); c.strokeStyle = '#9fb0c4'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -470); c.lineTo(0, -392); c.stroke(); } };
    case 'golf': return { cuerpo: vivo, manga: vivo, pantalon: '#e6dfcf', medias: blanco, detalle: otro, pecho: (c) => { marca(c, 70, -340, 21, otro, vivo); c.strokeStyle = 'rgb(0 0 0 / .3)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -470); c.lineTo(0, -372); c.stroke(); } };
    case 'boxeo': return { cuerpo: vivo, manga: vivo, pantalon: vivo, medias: blanco, detalle: hex(vivo)[0] > hex(vivo)[2] * 1.4 && hex(vivo)[0] > hex(vivo)[1] * 1.6 ? blanco : '#c3242f' };
    case 'mma': return { cuerpo: vivo, manga: vivo, pantalon: claridad(vivo) < 0.5 ? vivo : '#1b2540', medias: blanco, detalle: queSeVea(claridad(vivo) < 0.5 ? vivo : '#1b2540', otro, '#d9a21c') };
    case 'atletismo': return { cuerpo: vivo, manga: vivo, pantalon: '#1b2233', medias: blanco, detalle: otro, pecho: (c) => { c.fillStyle = blanco; c.fillRect(-88, -300, 176, 122); c.fillStyle = vivo; c.fillRect(-88, -300, 176, 26); letrero(c, String((semilla % 890) + 100), 0, -196, 82, '#17212e', 150); } };
    case 'natacion': return { cuerpo: '#1a2642', manga: vivo, pantalon: '#1a2642', medias: blanco, detalle: vivo, pecho: (c) => { c.fillStyle = vivo; for (const x of [-1, 1]) { c.beginPath(); c.moveTo(x * 190, -420); c.quadraticCurveTo(x * 62, -200, x * 150, 60); c.lineTo(x * 200, 60); c.fill(); } } };
    case 'ciclismo': return { cuerpo: uno, manga: uno, pantalon: '#16181d', medias: blanco, detalle: sobreUno, pecho: (c) => { c.fillStyle = dos; c.fillRect(-220, -250, 440, 74); letrero(c, 'Solmar', 0, -193, 54, queSeVea(dos, uno, blanco), 210); marca(c, 62, -345, 21, sobreUno, uno); marca(c, -62, -345, 21, sobreUno, uno); c.strokeStyle = 'rgb(0 0 0 / .4)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -480); c.lineTo(0, 100); c.stroke(); } };
    case 'invierno': return { cuerpo: vivo, manga: vivo, pantalon: '#1b2438', medias: blanco, detalle: otro, pecho: (c) => { c.fillStyle = otro; c.beginPath(); c.moveTo(-220, -300); c.lineTo(0, -215); c.lineTo(220, -300); c.lineTo(220, -244); c.lineTo(0, -159); c.lineTo(-220, -244); c.fill(); marca(c, 70, -345, 21, otro, vivo); } };
    default: return { cuerpo: uno, manga: uno, pantalon: uno, medias: blanco, detalle: dos, pecho: (c) => { c.fillStyle = blanco; c.fillRect(-220, -268, 440, 74); letrero(c, apellido.toUpperCase(), 0, -212, 56, '#17191f', 210); marca(c, 76, -345, 21, sobreUno, uno); marca(c, -76, -345, 21, sobreUno, uno); marca(c, -60, -130, 18, sobreUno, uno); marca(c, 60, -130, 18, sobreUno, uno); c.strokeStyle = 'rgb(0 0 0 / .45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -500); c.lineTo(0, -268); c.moveTo(0, -194); c.lineTo(0, 20); c.stroke(); } };
  }
}

const TW = 660, TH = 990;
function tela(color: string, pinta?: (c: CanvasRenderingContext2D) => void): Uint8ClampedArray {
  const l = document.createElement('canvas'); l.width = TW; l.height = TH;
  const c = l.getContext('2d', { willReadFrequently: true })!; c.fillStyle = color; c.fillRect(0, 0, TW, TH); c.setTransform(TW / 440, 0, 0, TH / 660, TW / 2, (TH * 530) / 660); pinta?.(c);
  return c.getImageData(0, 0, TW, TH).data;
}
/** Convierte las zonas en colores. La mitad de arriba dice qué es cada punto y cuánta sombra lleva; la de abajo, su color o su sitio en la tela. */
function tenir(hoja: ImageData, colores: Record<number, Rgb>, delante: Uint8ClampedArray, espalda: Rgb): HTMLCanvasElement {
  const w = hoja.width, h = hoja.height / 2, l = document.createElement('canvas'); l.width = w; l.height = h;
  const c = l.getContext('2d')!, sale = c.createImageData(w, h), q = sale.data, d = hoja.data;
  for (let i = 0, j = w * h * 4; i < w * h * 4; i += 4, j += 4) {
    const id = Math.round(d[i]! / 30); if (!id) continue;
    let r: number, g: number, b: number;
    if (id === 7) { r = d[j]!; g = d[j + 1]!; b = d[j + 2]!; }
    else if (id === 2 && d[j + 2]! > 60) { const k = (Math.min(TH - 1, Math.round((d[j + 1]! / 255) * TH)) * TW + Math.min(TW - 1, Math.round((d[j]! / 255) * TW))) * 4; r = delante[k]!; g = delante[k + 1]!; b = delante[k + 2]!; }
    else [r, g, b] = id === 2 ? espalda : colores[id]!;
    const s = (d[i + 1]! / 255) * 0.62, piel = id === 1;
    q[i] = r * (1 - s * (piel ? 0.82 : 1)); q[i + 1] = g * (1 - s * (piel ? 1.06 : 1)); q[i + 2] = b * (1 - s * (piel ? 1.12 : 0.92)); q[i + 3] = 255;
  }
  c.putImageData(sale, 0, 0);
  return l;
}

const cabezal = (c: CanvasRenderingContext2D, trazo: string, color: string, borde = 'rgb(0 0 0 / .35)') => { const p = new Path2D(trazo); c.fillStyle = color; c.fill(p); c.strokeStyle = borde; c.lineWidth = 2; c.stroke(p); };
function pintarGorro(c: CanvasRenderingContext2D, tipo: 'visera' | 'gorro' | 'casco' | 'nieve', ropa: Ropa, club?: VistaClub) {
  const uno = ropa.cuerpo, otro = queSeVea(uno, ropa.detalle, ropa.pantalon, '#f2f4f6');
  if (tipo === 'visera') {
    cabezal(c, 'M-85 -36C-92 -108 -52 -146 0 -146S92 -108 85 -36Q0 -74 -85 -36Z', uno); c.strokeStyle = 'rgb(0 0 0 / .25)'; c.lineWidth = 2; c.stroke(new Path2D('M-34 -139Q-52 -100 -50 -58M34 -139Q52 -100 50 -58'));
    if (club) letrero(c, estiloDe(club).iniciales, 0, -80, 40, otro, 74);
    cabezal(c, 'M-72 -50Q0 -92 72 -50Q84 -30 66 -27Q0 -50 -66 -27Q-84 -30 -72 -50Z', otro);
  } else if (tipo === 'gorro') {
    cabezal(c, 'M-84 -20C-96 -100 -56 -138 0 -138S96 -100 84 -20Q50 -62 0 -62T-84 -20Z', ropa.detalle); c.fillStyle = 'rgb(255 255 255 / .22)'; c.fill(new Path2D('M-58 -96Q-40 -126 -8 -128Q-36 -112 -46 -84Z'));
    c.strokeStyle = '#15181e'; c.lineWidth = 9; c.stroke(new Path2D('M-87 -58Q0 -104 87 -58'));
    for (const x of [-1, 1]) { c.beginPath(); c.ellipse(x * 30, -84, 25, 14, x * 0.14, 0, 7); c.fillStyle = '#15181e'; c.fill(); c.beginPath(); c.ellipse(x * 30, -84, 19, 9, x * 0.14, 0, 7); c.fillStyle = '#5fb2d8'; c.fill(); }
  } else if (tipo === 'casco') {
    c.strokeStyle = '#1b1e25'; c.lineWidth = 5; c.stroke(new Path2D('M-80 -30Q-78 40 -52 84Q-24 120 0 121Q24 120 52 84Q78 40 80 -30'));
    cabezal(c, 'M-90 -38C-100 -112 -58 -156 0 -156S100 -112 90 -38Q50 -72 0 -72T-90 -38Z', uno); c.fillStyle = '#15181e';
    for (const t of ['M-9 -146Q0 -150 9 -146L12 -84Q0 -87 -12 -84Z', 'M-42 -138Q-30 -146 -22 -145L-26 -82Q-38 -80 -48 -75Z', 'M42 -138Q30 -146 22 -145L26 -82Q38 -80 48 -75Z', 'M-74 -112Q-64 -126 -56 -131L-60 -71Q-70 -65 -79 -58Z', 'M74 -112Q64 -126 56 -131L60 -71Q70 -65 79 -58Z']) c.fill(new Path2D(t));
  } else {
    c.strokeStyle = '#1b1e25'; c.lineWidth = 6; c.stroke(new Path2D('M-84 40Q-60 122 0 124Q60 122 84 40'));
    cabezal(c, 'M-94 50C-112 -90 -70 -158 0 -158S112 -90 94 50Q80 56 74 44Q86 -30 58 -58Q0 -84 -58 -58Q-86 -30 -74 44Q-80 56 -94 50Z', uno); c.strokeStyle = otro; c.lineWidth = 12; c.stroke(new Path2D('M0 -157V-122'));
    cabezal(c, 'M-101 -66Q0 -112 101 -66L102 -92Q0 -134 -102 -92Z', '#1b1e25'); const luz = c.createLinearGradient(-60, -120, 60, -60); luz.addColorStop(0, '#f5b544'); luz.addColorStop(0.5, '#e4602f'); luz.addColorStop(1, '#5a3fa0');
    cabezal(c, 'M-66 -108Q0 -128 66 -108Q78 -84 62 -66Q34 -58 12 -72Q0 -78 -12 -72Q-34 -58 -62 -66Q-78 -84 -66 -108Z', '#1b1e25'); c.fillStyle = luz; c.fill(new Path2D('M-59 -102Q0 -119 59 -102Q68 -84 56 -72Q34 -66 14 -79Q0 -85 -14 -79Q-34 -66 -56 -72Q-68 -84 -59 -102Z'));
  }
}
/** De pequeños, más bajos y con la cabeza grande para su cuerpo. */
const estatura = (edad: number) => (edad >= 17 ? 1 : 0.72 + Math.max(0, edad - 8) * 0.031);

/** Pinta la figura entera en un lienzo que hace de campo, con `f` puntos por cada unidad de 960 por 540. */
export function componer(c: CanvasRenderingContext2D, f: number, d: Deportista, hojas: Record<string, ImageData>) {
  const clave = `${d.deporte}-${d.sexo}`, m = MEDIDAS[clave]!, detras = DETRAS[d.deporte], ropa = ropaDe(d), alto = estatura(d.edad), k = METRO * alto, x0 = SITIO[d.deporte] ?? 700, SUELO = d.deporte === 'invierno' ? 470 : NIVEL, pose0 = poseDe(d.aspecto, d.sexo, d.edad), pose = d.gesto ? gesticular(pose0, d.gesto) : pose0, cara = medir(pose), piel = pielDe(pose), tono = piel.base as unknown as Rgb;
  const pon = () => c.setTransform(f, 0, 0, f, 0, 0), sombra = (x: number, y: number, rx: number, ry: number) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgb(5 10 16 / .5)'); g.addColorStop(1, 'rgb(5 10 16 / 0)'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
  const colores: Record<number, Rgb> = { 1: tono, 3: hex(ropa.manga), 4: hex(ropa.pantalon), 5: hex(ropa.medias), 6: hex(ropa.detalle) };
  c.imageSmoothingQuality = 'high'; pon();
  if (detras) {
    const q = MEDIDAS[detras]!, coche = detras === 'coche', sobre = queSeVea(ropa.cuerpo, '#f2f4f6', '#17191f');
    for (const [x, y, r] of q.apoyos ?? []) sombra(x0 + x! * METRO, SUELO + y! * METRO, r! * METRO, r! * METRO * 0.2);
    c.drawImage(tenir(hojas[detras]!, { ...colores, 3: hex(ropa.cuerpo) }, tela(ropa.cuerpo, coche ? (l) => letrero(l, d.apellido.toUpperCase(), -8, -32, 150, sobre, 310) : undefined), hex(ropa.cuerpo)), x0 + q.x * METRO, SUELO + q.y * METRO, q.w * METRO, q.h * METRO);
  }
  for (const [x, y] of m.pies ?? []) sombra(x0 + x! * k, SUELO + (y! + 0.008) * k, 0.15 * k, 0.03 * k);
  for (const [x, y, r] of m.apoyos ?? []) sombra(x0 + x! * k, SUELO + y! * k, r! * k, r! * k * 0.2);
  // La cabeza: el pelo largo cae por detrás del cuerpo.
  const [hx, hy, hk] = m.cabeza!, grande = 1 / alto ** 0.55, e = ((0.4 * hk! * k) / 330) * grande, cx = x0 + hx! * k, cy = SUELO + hy! * k - 4 * e - (grande - 1) * 60 * e, gorro = GORRO[d.deporte];
  const cabeza = () => c.setTransform(f * e, 0, 0, f * e, cx * f, cy * f), pelo = new Peluquero(c, pose, cara);
  const mechon = (parte: 'fondo' | 'medio' | 'delante') => { if (gorro === 'gorro') return; c.save(); if (gorro) { c.beginPath(); c.rect(-300, gorro === 'nieve' ? 20 : -62, 600, 700); c.clip(); } pelo.pintar(parte); c.restore(); };
  cabeza(); c.lineJoin = 'round'; mechon('fondo');
  pon(); c.drawImage(tenir(hojas[clave]!, colores, tela(ropa.cuerpo, ropa.pecho), hex(ropa.cuerpo)), x0 + m.x * k, SUELO + m.y * k, m.w * k, m.h * k);
  cabeza(); mechon('medio');
  if (gorro === 'gorro' || !pelo.tapaOrejas) pintarOrejas(c, cara, piel);
  pintarCara(c, pose, cara, piel); if (d.gesto) pintarGesto(c, pose, cara, d.gesto); pelo.barba(pose.barba, pose.bozo); if (pose.gafas && gorro !== 'gorro') pintarGafas(c, pose.gafas, cara); mechon('delante');
  if (gorro) pintarGorro(c, gorro, ropa, d.club);
}
