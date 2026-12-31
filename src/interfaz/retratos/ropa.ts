/** El cuerpo hasta la cintura y las prendas. Se dibuja con medidas de adulto y se encoge para los niños. */
import type { Prenda } from '../../datos/aspecto';
import type { Medidas, Piel } from './cara';
import { claridad, contorno, curva, espejo, mancha, mezcla, pincelada, por, rgb, tinta, tramo, trazar, type Lienzo, type P, type Rgb } from './pincel';
import type { Pose } from './pose';

type Corte = 'camiseta' | 'pico' | 'camisa' | 'traje' | 'peto' | 'chaqueta';
interface Diseno { corte: Corte; ribete?: true; rayas?: true; corbata?: true; cruzado?: true; larga?: true; blusa?: true }
const DISENOS: Record<Prenda, Diseno> = {
  female_casualsuit01: { corte: 'pico' }, female_casualsuit02: { corte: 'camiseta' }, female_elegantsuit01: { corte: 'camisa', rayas: true, blusa: true }, toigo_female_suit: { corte: 'traje', blusa: true },
  male_casualsuit01: { corte: 'camisa' }, male_casualsuit02: { corte: 'camiseta', larga: true }, male_casualsuit03: { corte: 'camisa', rayas: true }, male_casualsuit04: { corte: 'camiseta', ribete: true },
  male_casualsuit05: { corte: 'chaqueta' }, male_casualsuit06: { corte: 'camiseta' }, male_elegantsuit01: { corte: 'traje', corbata: true }, male_worksuit01: { corte: 'peto' }, 'toigo_male_double-breasted_suit': { corte: 'traje', corbata: true, cruzado: true },
};
/** Donde acaba la barbilla empieza el cuerpo. */
export const escalaCuerpo = (edad: number) => 0.6 + 0.14 * tramo(edad, 1, 6) + 0.1 * tramo(edad, 6, 12) + 0.16 * tramo(edad, 12, 18);

export function pintarCuerpo(c: Lienzo, p: Pose, m: Medidas, t: Piel) {
  const k = escalaCuerpo(p.edad), hombre = p.sexo === 'hombre', h = hombre ? tramo(p.edad, 12, 20) : 0, viejo = tramo(p.edad, 62, 90);
  const n = Math.min(m.cuello / Math.max(0.72, k), 52), hombro = 143 + h * 28 + Math.max(0, p.peso) * 16 + p.peso * 5, y = 91 + viejo * 7 - (1 - k) * 12;
  c.save();
  c.translate(0, m.barbilla + 3 - m.nino * 9 - m.bebe * 7); c.scale(k, k);
  // Cuello y escote.
  const cuello: P[] = [[n, -60], [n - 1, -14], [n + 3, 22], [n + 12, 40], [n + 34, 74], [n + 30, 170]];
  contorno(c, [...cuello, ...espejo(cuello).reverse()]); c.fillStyle = tinta(t.base); c.fill();
  c.save(); c.clip();
  mancha(c, 6, -16, n * 1.7, 48, t.honda, 0.62); mancha(c, n, 20, 24, 60, t.sombra, 0.7); mancha(c, -n, 14, 15, 46, t.sombra, 0.45);
  mancha(c, -12, 58, 40, 22, t.luz, 0.4);
  for (const s of [-1, 1]) {
    pincelada(c, curva([[s * (n * 0.8), 4], [s * n * 0.45, 32], [s * 9, 54]]), 6, tinta(t.sombra, 0.22 * (1 - m.nino)));
    pincelada(c, curva([[s * 11, 58], [s * 42, 54], [s * 86, 58]]), 5, tinta(t.sombra, 0.3 * (1 - m.nino * 0.7)));
  }
  if (p.vejez > 0.4) for (let i = 0; i < 2; i++) pincelada(c, curva([[-n * 0.8, 12 + i * 13], [0, 17 + i * 13], [n * 0.8, 12 + i * 13]]), 1.8, tinta(t.honda, 0.32 * p.vejez));
  c.restore();
  prenda(c, DISENOS[p.ropa as Prenda], rgb(p.colorRopa), n, hombro, y, p, t);
  c.restore();
}

function prenda(c: Lienzo, d: Diseno, color: Rgb, n: number, hombro: number, y: number, p: Pose, t: Piel) {
  const cintura = hombro * (p.sexo === 'hombre' ? 0.7 : 0.6) + Math.max(0, p.peso) * 26, pecho = p.sexo === 'mujer' ? tramo(p.edad, 12, 17) : 0;
  /** Todo el busto, con la abertura del cuello que tenga cada prenda. */
  const busto = (abre: number, escote: P[], ancho = 0) => {
    const lado = curva([[n + abre, 32 - abre * 0.1], [hombro * 0.56, 52 - ancho], [hombro * 0.84, y - 20 - ancho], [hombro + 1 + ancho, y + 20], [hombro + 9 + ancho, y + 80], [hombro + 12 + ancho, y + 170], [hombro + 13 + ancho, y + 280], [hombro + 13 + ancho, 700]], 42);
    trazar(c, [...lado, ...espejo(lado).reverse(), ...escote], true);
  };
  const sombras = (base: Rgb, fuerza = 1) => {
    const o = por(base, [0.55, 0.52, 0.6]), l = mezcla(base, [255, 250, 240], 0.22);
    c.save(); c.clip();
    mancha(c, hombro + 6, 260, 74, 280, o, 0.72 * fuerza); mancha(c, -hombro - 14, 290, 50, 250, o, 0.55 * fuerza);
    mancha(c, 10, 30, n * 2.1, 40, o, 0.55 * fuerza);
    mancha(c, -hombro * 0.6, y + 4, 74, 34, l, 0.7 * fuerza, -0.3); mancha(c, hombro * 0.55, y + 2, 56, 24, l, 0.32 * fuerza, 0.3);
    mancha(c, -34, y + 70, 60, 54, l, 0.34 * fuerza);
    if (pecho) for (const s of [-1, 1]) { mancha(c, s * 48, y + 126, 48, 17, o, 0.36 * pecho); mancha(c, s * 48 - 8, y + 84, 36, 30, l, 0.24 * pecho); }
    // Brazos separados del cuerpo y pliegues de la tela.
    for (const s of [-1, 1]) {
      pincelada(c, curva([[s * hombro * 0.8, y + 62], [s * hombro * 0.76, y + 110], [s * (cintura + 6), y + 240], [s * (cintura + 10), 640]], 20), 9, tinta(o, 0.62), (q) => Math.min(1, q * 5) * 0.9);
      pincelada(c, curva([[s * hombro * 0.8, y + 62], [s * hombro * 0.62, y + 82], [s * hombro * 0.45, y + 86]]), 6, tinta(o, 0.34));
      pincelada(c, curva([[s * hombro * 0.93, y + 38], [s * hombro * 0.83, y + 70], [s * hombro * 0.86, y + 120]]), 5, tinta(o, 0.26));
      pincelada(c, curva([[s * cintura * 0.9, y + 200], [s * cintura * 0.5, y + 222], [s * cintura * 0.2, y + 218]]), 6, tinta(o, 0.24));
    }
    c.restore();
  };
  const tela = (escote: P[], base: Rgb, abre = 8, ancho = 0) => { busto(abre, escote, ancho); c.fillStyle = tinta(base); c.fill(); sombras(base); busto(abre, escote, ancho); };
  const redondo = (abre: number, hondo: number) => curva([[-n - abre, 32], [-n * 0.93, 32 + (hondo - 32) * 0.56], [-n * 0.5, 32 + (hondo - 32) * 0.92], [0, hondo], [n * 0.5, 32 + (hondo - 32) * 0.92], [n * 0.93, 32 + (hondo - 32) * 0.56], [n + abre, 32]], 24);
  const ribete = (hondo: number, base: Rgb, w = 8) => { pincelada(c, redondo(6, hondo + 2), w, tinta(base), () => 1); pincelada(c, redondo(6, hondo + 2 + w * 0.5), 1.6, tinta(por(base, 0.62), 0.7), () => 1); };
  const claro = claridad(color) > 0.5;

  if (d.corte === 'camiseta') {
    tela(redondo(6, 62), color);
    ribete(62, d.ribete ? (claro ? por(color, 0.5) : mezcla(color, [255, 255, 255], 0.75)) : por(color, 0.9));
    // Costura de la manga: corta salvo en la de manga larga.
    if (!d.larga) for (const s of [-1, 1]) { const l = curva([[s * (cintura + 2), y + 146], [s * hombro * 0.9, y + 156], [s * (hombro + 18), y + 142]]); c.save(); busto(6, redondo(6, 62)); c.clip(); pincelada(c, l, d.ribete ? 9 : 4, tinta(d.ribete ? (claro ? por(color, 0.5) : mezcla(color, [255, 255, 255], 0.75)) : por(color, 0.6), d.ribete ? 1 : 0.6), () => 1); trazar(c, [...l.map(([u, v]) => [u, v + 3] as P), [s * (hombro + 40), 720], [s * (cintura + 12), 720]], true); c.fillStyle = tinta(t.base); c.fill(); c.clip(); mancha(c, s * (hombro + 14), y + 260, 24, 190, t.sombra, 0.7); mancha(c, s * (cintura + 16), y + 260, 16, 190, t.sombra, 0.7); c.restore(); }
  } else if (d.corte === 'pico') {
    const v = curva([[-n - 12, 34], [-n * 0.74, 66], [-n * 0.3, 92], [0, 100], [n * 0.3, 92], [n * 0.74, 66], [n + 12, 34]], 24);
    tela(v, color, 12);
    pincelada(c, v, 5, tinta(por(color, 0.84)), () => 1);
  } else if (d.corte === 'camisa') {
    tela([[-n - 6, 33], [-3, 84], [3, 84], [n + 6, 33]], color);
    if (d.rayas) { c.save(); c.clip(); c.lineWidth = 2.2; c.strokeStyle = tinta(claro ? por(color, [0.62, 0.66, 0.78]) : mezcla(color, [255, 255, 255], 0.5), 0.6); for (let x = -14; x <= 14; x++) { trazar(c, curva([[x * 15, 20], [x * 15.6, 140], [x * 14.4, 700]], 12)); c.stroke(); } c.restore(); }
    botonadura(c, color, 84);
    cuelloCamisa(c, color, n, d.blusa ? 84 : 78);
  } else if (d.corte === 'peto') {
    const debajo: Rgb = claridad(color) > 0.35 ? [232, 226, 214] : [186, 178, 164];
    tela(redondo(6, 62), debajo); ribete(62, por(debajo, 0.9));
    const w = hombro * 0.5;
    for (const s of [-1, 1]) { pincelada(c, curva([[s * (n + 26), 44], [s * w * 0.92, y + 26], [s * w * 0.8, y + 66]]), 23, tinta(por(color, 0.9)), () => 1); }
    const o = curva([[w, y + 52], [w + 4, y + 130], [cintura + 8, y + 200], [cintura + 12, 700]], 20);
    trazar(c, [...o, ...espejo(o).reverse()], true); c.fillStyle = tinta(color); c.fill(); sombras(color, 0.8);
    c.lineWidth = 1.8; c.setLineDash([6, 4]); c.strokeStyle = tinta(mezcla(color, [255, 235, 190], 0.5), 0.8);
    trazar(c, [[-w + 7, y + 130], [-w + 6, y + 59], [w - 6, y + 59], [w - 7, y + 130]]); c.stroke();
    trazar(c, [[-34, y + 82], [34, y + 82], [32, y + 142], [0, y + 152], [-32, y + 142]], true); c.stroke(); c.setLineDash([]);
    for (const s of [-1, 1]) boton(c, s * w * 0.8, y + 68, 7, [196, 166, 96]);
  } else if (d.corte === 'chaqueta') {
    const debajo: Rgb = [228, 222, 210];
    tela(redondo(6, 62), debajo); ribete(62, por(debajo, 0.92), 6);
    for (const s of [-1, 1]) solapa(c, s, color, n, hombro, y, cintura, 26, false);
    for (const s of [-1, 1]) {
      const x = s * hombro * 0.5;
      trazar(c, [[x - 27, y + 78], [x + 27, y + 78], [x + 27, y + 134], [x - 27, y + 134]], true); c.fillStyle = tinta(por(color, 0.94)); c.fill(); c.strokeStyle = tinta(por(color, 0.55), 0.7); c.lineWidth = 2; c.stroke();
      trazar(c, [[x - 29, y + 74], [x + 29, y + 74], [x + 29, y + 90], [x, y + 98], [x - 29, y + 90]], true); c.fillStyle = tinta(mezcla(color, [255, 255, 255], 0.07)); c.fill(); c.stroke();
      boton(c, x, y + 89, 4, por(color, 0.5));
      const q = curva([[s * (n - 2), 20], [s * (n + 22), 30], [s * (n + 34), 58], [s * (n + 4), 84], [s * (n - 8), 56]], 16);
      trazar(c, q, true); c.fillStyle = tinta(mezcla(color, [255, 255, 255], 0.09)); c.fill(); c.strokeStyle = tinta(por(color, 0.5), 0.7); c.stroke();
    }
  } else {
    const camisa: Rgb = [242, 240, 236];
    if (d.blusa) tela(curva([[-n - 8, 34], [-n * 0.6, 74], [0, 96], [n * 0.6, 74], [n + 8, 34]], 18), camisa);
    else { tela([[-n - 4, 33], [-2, 66], [2, 66], [n + 4, 33]], camisa); cuelloCamisa(c, camisa, n, 72); }
    if (d.corbata) {
      const x = mezcla(por(color, 0.7), claridad(color) > 0.2 ? [120, 26, 40] : [150, 44, 52], 0.8);
      trazar(c, [[-6, 74], [6, 74], [19, 230], [0, 260], [-19, 230]], true); c.fillStyle = tinta(x); c.fill();
      c.save(); c.clip(); mancha(c, 16, 170, 16, 110, por(x, 0.45), 0.8); mancha(c, -6, 150, 8, 80, mezcla(x, [255, 220, 210], 0.4), 0.5); c.restore();
      contorno(c, [[-12, 60], [12, 60], [8, 80], [-8, 80]]); c.fillStyle = tinta(por(x, 1.12)); c.fill();
    }
    for (const s of d.cruzado ? [-1, 1] : [1, -1]) solapa(c, s, color, n, hombro, y, cintura, d.cruzado ? -26 : 0, true, d.blusa);
    if (d.cruzado) for (const q of [0, 1]) for (const s of [-1, 1]) boton(c, s * 30, y + 178 + q * 48, 6.5, por(color, 0.45));
    else boton(c, 2, y + 176, 6.5, por(color, 0.45));
    if (!d.blusa) { trazar(c, [[-hombro * 0.62, y + 82], [-hombro * 0.34, y + 78], [-hombro * 0.34, y + 86], [-hombro * 0.62, y + 90]], true); c.fillStyle = tinta(por(color, 0.7)); c.fill(); trazar(c, [[-hombro * 0.58, y + 82], [-hombro * 0.52, y + 68], [-hombro * 0.46, y + 78], [-hombro * 0.4, y + 66], [-hombro * 0.37, y + 80]], true); c.fillStyle = 'rgb(240,236,230)'; c.fill(); }
  }
}

/** Una de las dos mitades de una chaqueta. `abre` separa los bordes; en negativo se cruzan. */
function solapa(c: Lienzo, s: number, color: Rgb, n: number, hombro: number, y: number, cintura: number, abre: number, elegante: boolean, blusa = false) {
  const cierre = y + (elegante ? 164 : 640), l = curva([[n + 5, 24], [hombro * 0.56, 48], [hombro * 0.86, y - 22], [hombro + 8, y + 16], [hombro + 15, y + 80], [hombro + 18, y + 170], [hombro + 20, y + 280], [hombro + 20, 700]], 40);
  const borde: P[] = elegante ? [[-6, 700], [abre - 4, cierre + 30], [abre, cierre], [n * 0.72, 92], [n + 1, 40]] : [[abre + 14, 700], [abre + 8, 200], [abre + 14, 110], [n, 50]];
  const forma: P[] = [...l, ...borde].map(([x, v]) => [s * x, v]);
  const o = por(color, [0.5, 0.48, 0.56]), claro = mezcla(color, [255, 248, 236], 0.2);
  trazar(c, forma, true); c.fillStyle = tinta(color); c.fill();
  c.save(); c.clip();
  mancha(c, s * (hombro + 10), 270, s > 0 ? 76 : 52, 280, o, 0.75); mancha(c, s * hombro * 0.56, y + 2, 64, 30, claro, s < 0 ? 0.7 : 0.4, s * 0.3); mancha(c, s * 40, y + 90, 46, 70, claro, s < 0 ? 0.32 : 0.14);
  pincelada(c, curva([[s * hombro * 0.84, y + 60], [s * hombro * 0.78, y + 120], [s * (cintura + 12), y + 250], [s * (cintura + 14), 660]], 20), 9, tinta(o, 0.7), (q) => Math.min(1, q * 5) * 0.9);
  pincelada(c, curva([[s * (hombro * 0.9), y - 8], [s * hombro * 0.88, y + 40], [s * hombro * 0.84, y + 66]]), 4, tinta(o, 0.45));
  c.restore();
  trazar(c, borde.map(([x, v]) => [s * x, v] as P)); c.lineWidth = 2; c.strokeStyle = tinta(por(color, 0.4), 0.7); c.stroke();
  if (elegante) {
    const w = blusa ? 50 : 60, q: P[] = [[n - 4, 14], [n + 14, 22], [n + 32, 62], [n + 14, 78], [n + w * 0.72, 92], [abre + 4, cierre], [n * 0.72, 92], [n - 4, 46]].map(([x, v]) => [s * x!, v!]);
    trazar(c, q.map(([x, v]) => [x + s * 3, v + 5] as P), true); c.fillStyle = tinta(o, 0.4); c.fill();
    trazar(c, q, true); c.fillStyle = tinta(mezcla(color, [255, 250, 240], s < 0 ? 0.1 : 0.05)); c.fill(); c.lineWidth = 1.6; c.strokeStyle = tinta(por(color, 0.42), 0.75); c.stroke();
    trazar(c, [q[2]!, q[3]!, [s * (n + 2), 66]]); c.stroke();
  }
}
function cuelloCamisa(c: Lienzo, color: Rgb, n: number, hondo: number) {
  for (const s of [-1, 1]) {
    const q: P[] = [[n - 3, 6], [n + 7, 14], [n + 17, 44], [n + 1, hondo + 13], [1, hondo - 9], [n * 0.62, 48]].map(([x, v]) => [s * x!, v!]);
    trazar(c, q.map(([x, v]) => [x + 2, v + 5] as P), true); c.fillStyle = tinta(por(color, 0.42), 0.35); c.fill();
    trazar(c, q, true); c.fillStyle = tinta(mezcla(color, [255, 255, 255], s < 0 ? 0.2 : 0.1)); c.fill(); c.lineWidth = 1.5; c.strokeStyle = tinta(por(color, 0.58), 0.75); c.stroke();
  }
}
function botonadura(c: Lienzo, color: Rgb, desde: number) {
  for (const x of [-9, 9]) { trazar(c, [[x, desde], [x, 700]]); c.lineWidth = 1.5; c.strokeStyle = tinta(por(color, 0.6), 0.6); c.stroke(); }
  for (let v = desde + 26; v < 660; v += 50) boton(c, 0, v, 4.2, claridad(color) > 0.55 ? por(color, 0.78) : mezcla(color, [255, 255, 255], 0.55));
}
function boton(c: Lienzo, x: number, y: number, r: number, color: Rgb) {
  c.beginPath(); c.arc(x + 0.8, y + 1.8, r, 0, 7); c.fillStyle = 'rgba(20,10,10,.3)'; c.fill();
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = tinta(color); c.fill();
  c.beginPath(); c.arc(x - r * 0.25, y - r * 0.3, r * 0.4, 0, 7); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
}
