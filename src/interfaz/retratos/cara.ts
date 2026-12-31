/** La cara: proporciones según edad, sexo, origen y rasgos, y cómo se pinta. */
import type { Pose } from './pose';
import { claridad, contorno, curva, dado, espejo, mancha, mezcla, pincelada, por, rgb, tinta, tramo, trazar, type Lienzo, type P, type Rgb } from './pincel';

/** Medidas de una cara. El centro está entre las cejas y los ojos; la barbilla de un adulto, a unos 116. */
export interface Medidas {
  borde: P[]; sien: number; pomulo: number; carrillo: number; mandibula: number; menton: number; barbilla: number;
  ojoX: number; ojoY: number; ojoAncho: number; ojoAlto: number; iris: number; giroOjo: number; pliegue: number;
  cejaY: number; nariz: number; narizY: number; aleta: number; bocaY: number; boca: number; labioS: number; labioI: number; sonrisa: number;
  frente: number; oreja: number; orejaFuera: number; cuello: number; nino: number; bebe: number;
}

/** Caras de personaje de simulación: cortas, con los ojos de tamaño normal y la mandíbula llena. */
export function medir(p: Pose): Medidas {
  const m = medirBase(p), k = 1 - m.nino * 0.45, q = (x: number, f: number) => x * (1 + (f - 1) * k), h = p.sexo === 'hombre' ? 1 - m.nino : 0;
  const barbilla = 107 + (m.barbilla - 116) * 0.75 + h * 3, mandibula = q(m.mandibula, h ? 0.915 : 0.9), menton = q(m.menton, h ? 0.93 : 0.88), carrillo = q(m.carrillo, 0.935), pomulo = q(m.pomulo, 0.965);
  const lado: P[] = [[46, -108], [70, -76], [m.sien, -34], [pomulo, 8], [carrillo, 42], [mandibula, barbilla - 28], [menton, barbilla - 5]];
  const narizY = m.narizY - 7 * k;
  return { ...m, barbilla, pomulo, carrillo, mandibula, menton, borde: [[0, -118], ...lado, [0, barbilla], ...espejo(lado).reverse()], narizY,
    ojoX: q(m.ojoX, 0.94), ojoY: m.ojoY - 1 - m.nino * 3, ojoAncho: q(m.ojoAncho, 0.8), ojoAlto: q(m.ojoAlto, 0.66), iris: q(m.iris, 0.69), cejaY: m.cejaY + (3 + h * 2.4) * k, nariz: q(m.nariz, 1.04),
    bocaY: narizY + (barbilla - narizY) * 0.42, boca: q(m.boca, 1.06), labioS: q(m.labioS, h ? 0.8 : 0.9), labioI: q(m.labioI, h ? 0.86 : 0.95), sonrisa: m.sonrisa * 0.9 + 1, cuello: q(m.cuello, 1.12), frente: m.frente + 4 * k };
}
function medirBase(p: Pose): Medidas {
  const { r, edad, peso } = p, hombre = p.sexo === 'hombre', [, af, as] = p.origen;
  const bebe = 1 - tramo(edad, 0, 5), nino = 1 - tramo(edad, 3, 16), h = (hombre ? 1 : 0) * tramo(edad, 11, 19), f = (hombre ? 0 : 1) * tramo(edad, 11, 18), viejo = tramo(edad, 55, 88);
  const barbilla = 116 - nino * 9 - bebe * 7 + h * 3 + r.alto! * 7 + r.altoMenton! * 4 - r.redondez! * 3;
  const sien = 77 + r.cara! * 2 + bebe * 3 + h, pomulo = 80 + r.pomulos! * 3.5 + r.redondez! * 2.5 + nino * 1.5 + bebe * 3 + as * 2 + peso * 2;
  const carrillo = 73.5 + r.mejillas! * 4 + r.redondez! * 3.5 + r.cara! * 2 + nino * 3 + bebe * 6 + h * 2 - f + peso * 6 - viejo * 1.5;
  const mandibula = 55 + r.mandibula! * 6 + r.cara! * 5 + r.redondez! * 2 + h * 7 - f * 1.5 + nino * 1 + bebe * 6 + peso * 8 + viejo * 3;
  const menton = 24 + r.menton! * 4 + r.mandibula! * 3 + r.cara! * 3.5 + h * 6 - f * 1.5 + bebe * 3 + peso * 3;
  const lado: P[] = [[44, -110], [70, -76], [sien, -32], [pomulo, 14], [carrillo, 50], [mandibula, barbilla - 33], [menton, barbilla - 6.5]];
  const narizY = 51 - nino * 5 - bebe * 3 + r.narizLarga! * 5 + h * 2;
  return {
    borde: [[0, -118], ...lado, [0, barbilla], ...espejo(lado).reverse()], sien, pomulo, carrillo, mandibula, menton, barbilla,
    ojoX: 35.5 + r.separacion! * 2.8 + bebe * 1.5, ojoY: 6 + nino * 6 + bebe * 6, ojoAncho: (18 + f * 1 + nino * 1.9) * (1 + r.ojos! * 0.09),
    ojoAlto: (8.7 + f * 1.5 + nino * 3.1 + bebe * 0.6 - as * 1.2 - viejo * 1.5) * (1 + r.ojos! * 0.14), iris: (9.2 + f * 0.4 + nino * 1.7 + bebe * 0.7) * (1 + r.ojos! * 0.06),
    giroOjo: 0.05 + r.rasgados! * 0.09 + as * 0.07 - viejo * 0.05, pliegue: Math.max(0, Math.min(1, 0.75 - as * 0.75 + r.parpado! * 0.35)),
    cejaY: -19 + nino * 5 + bebe * 4 - r.cejas! * 4 + h * 2.5 - f * 1.5, nariz: (12.6 + h * 2 - nino * 1.6 + af * 4 + as * 1.2 + r.narizAncha! * 2.6) * (1 - bebe * 0.05), narizY, aleta: 1 + r.aletas! * 0.18,
    bocaY: narizY + (barbilla - narizY) * (0.39 - bebe * 0.02), boca: 23.5 + h * 1.8 - nino * 3.5 - bebe * 3 + r.boca! * 3.6 + af * 1.5,
    labioS: (5.4 + f * 1.3 - h * 0.8 + af * 2.2 + r.labioSuperior! * 2.1) * (1 - viejo * 0.35), labioI: (7.6 + f * 1.4 - h * 0.6 + af * 2 + r.labioInferior! * 2.4) * (1 - viejo * 0.25), sonrisa: 2.6 + p.gesto * 3.4 + r.comisuras! * 2,
    frente: -73 - r.frente! * 6 - h * 1.5 + bebe * 4, oreja: (1 + r.orejasTam! * 0.13) * (1 + viejo * 0.1), orejaFuera: r.orejas! * 3.5, cuello: 34 + h * 9 - f * 2.5 + peso * 5 + r.cuello! * 4, nino, bebe,
  };
}

/** Los tonos de una piel: base, sombra, luz y sangre. */
export interface Piel { base: Rgb; sombra: Rgb; honda: Rgb; luz: Rgb; sangre: Rgb; labio: Rgb }
export function pielDe(p: Pose): Piel {
  const b = p.piel, k = claridad(b);
  return {
    base: b, sombra: por(b, [0.76, 0.62, 0.57]), honda: por(b, [0.45, 0.31, 0.29]), luz: mezcla(b, [255, 236, 214], 0.2 + k * 0.42),
    sangre: mezcla(b, [205, 62, 58], 0.5), labio: mezcla(por(b, [0.86, 0.6, 0.58]), p.sexo === 'mujer' ? [186, 72, 78] : [176, 104, 92], (p.sexo === 'mujer' && p.edad > 15 ? 0.46 : 0.3) * (0.55 + k * 0.5)),
  };
}

export function pintarOrejas(c: Lienzo, m: Medidas, t: Piel) {
  for (const s of [-1, 1]) {
    c.save();
    c.translate(s * (m.pomulo - 3), 14 + m.nino * 5); c.scale(s * m.oreja, m.oreja);
    const x = 11 + m.orejaFuera, o: P[] = [[-4, -20], [x * 0.55, -28], [x + 2, -20], [x + 2, -3], [x * 0.62, 14], [2, 24], [-5, 18]];
    contorno(c, o); c.fillStyle = tinta(mezcla(t.base, t.sangre, 0.2)); c.fill();
    c.save(); c.clip();
    mancha(c, 0, 0, 13, 30, t.honda, 0.5);
    mancha(c, x, -14, 7, 14, t.luz, s < 0 ? 0.5 : 0.2);
    c.restore();
    pincelada(c, curva([[1, -13], [x * 0.6, -20], [x - 2, -11], [x * 0.68, 3], [3, 11]]), 2.2, tinta(t.honda, 0.42));
    c.restore();
  }
}

export function pintarCara(c: Lienzo, p: Pose, m: Medidas, t: Piel) {
  const hombre = p.sexo === 'hombre', v = p.vejez, d = dado(p.melena.semilla + 5), oscura = 1 - claridad(p.piel);
  contorno(c, m.borde);
  c.fillStyle = tinta(t.base); c.fill();
  c.save(); c.clip();
  // Volumen: la luz viene de arriba a la izquierda.
  mancha(c, m.pomulo + 8, 26, 48, 118, t.sombra, 0.82);
  mancha(c, -m.pomulo - 10, 34, 30, 100, t.sombra, 0.62);
  mancha(c, 0, m.barbilla + 10, 74, 30, t.sombra, 0.72);
  mancha(c, m.mandibula, m.barbilla - 20, 42, 38, t.sombra, 0.45);
  mancha(c, -14, -56, 62, 42, t.luz, 0.62);
  mancha(c, -40, 34, 27, 22, t.luz, 0.62, -0.4); mancha(c, 38, 35, 22, 18, t.luz, 0.38, 0.4);
  mancha(c, -2, m.barbilla - 13, 17, 11, t.luz, 0.45);
  for (const s of [-1, 1]) {
    // Mejillas, hueco bajo el pómulo y cuenca del ojo.
    mancha(c, s * (m.ojoX + 13), 43 + m.nino * 4, 29, 22, t.sangre, 0.13 + p.rubor * 0.2 + m.nino * 0.1);
    mancha(c, s * (m.carrillo - 5), 62, 18, 32, t.sombra, (0.36 + p.r.pomulos! * 0.2) * (1 - m.nino) * (1 - Math.max(0, p.peso) * 0.7), s * 0.35);
    mancha(c, s * (m.ojoX - 4), m.ojoY - 11, 25, 12, t.sombra, 0.5 + (hombre ? 0.1 : 0));
    mancha(c, s * m.ojoX, m.ojoY + 12, 20, 8, t.sombra, 0.24 + v * 0.35);
  }
  // Modelado suave, como de figura en tres dimensiones.
  const adulta = 1 - m.nino;
  mancha(c, m.pomulo + 6, 16, 34, 110, t.honda, 0.26);
  mancha(c, 0, m.frente - 2, 72, 20, t.honda, 0.34);
  for (const s of [-1, 1]) { mancha(c, s * 13, m.cejaY + 13, 9, 17, t.honda, (s > 0 ? 0.26 : 0.17) * adulta, s * 0.12); mancha(c, s * (m.ojoX + 6), m.ojoY + 14, 17, 5, t.luz, 0.28); }
  mancha(c, -1, m.cejaY + 6, 7, 12, t.luz, 0.3 * adulta);
  for (const s of [-1, 1]) {
    mancha(c, s * (m.sien + 2), -26, 12, 44, t.honda, 0.3);
    mancha(c, s * (m.ojoX - 10), m.ojoY - 8, 12, 9, t.honda, 0.24 * adulta + 0.06);
    mancha(c, s * (m.ojoX + 3), m.ojoY - 10, 17, 5, t.luz, 0.22);
    mancha(c, s * (m.ojoX + 9), 27, 21, 12, t.luz, s < 0 ? 0.5 : 0.3, s * -0.3);
    mancha(c, s * (m.carrillo - 8), 52, 14, 26, t.honda, (hombre ? 0.2 : 0.12) * adulta, s * 0.5);
  }
  mancha(c, 0, m.barbilla - 9, 15, 9, t.luz, hombre ? 0.4 - 0.25 * adulta : 0.4);
  if (p.pecas > 0.04) for (let i = 0; i < 95 * p.pecas; i++) {
    const s = d() < 0.5 ? -1 : 1, x = s * d() ** 0.8 * 62, y = 34 + (d() + d() - 1) * 24 - (Math.abs(x) < 14 ? 8 : 0);
    c.beginPath(); c.ellipse(x, y, 0.7 + d() * 0.95, 0.6 + d() * 0.8, 0, 0, 7); c.fillStyle = tinta(por(t.base, [0.66, 0.46, 0.34]), 0.3 + d() * 0.4); c.fill();
  }
  // La barba afeitada deja un tono en la mandíbula y sobre el labio.
  if (hombre && p.edad > 17) { const z = Math.min(1, (p.edad - 17) / 8) * 0.15; for (const s of [-1, 1]) mancha(c, s * m.mandibula * 0.72, m.barbilla - 24, 26, 26, [70, 62, 62], z); mancha(c, 0, m.barbilla - 9, 34, 15, [70, 62, 62], z); mancha(c, 0, m.bocaY - 11, 22, 6, [70, 62, 62], z); }
  // Poros: la piel no es lisa del todo. En las fotos pequeñas no se verían, y ahí no se pintan.
  const seVen = c.getTransform().a > 0.6;
  for (let i = 0; i < 2200 * (1 - m.nino * 0.8); i++) { const x = (d() - 0.5) * 164, y = -96 + d() * (m.barbilla + 96), z = d() < 0.55, grano = d(); if (!seVen) continue; c.beginPath(); c.arc(x, y, 0.22 + grano * 0.26, 0, 7); c.fillStyle = tinta(z ? t.sombra : t.luz, z ? 0.13 : 0.1); c.fill(); }
  if (v > 0.03) arrugas(c, m, t, v, p.edad);
  c.restore();
  nariz(c, m, t, p, oscura);
  boca(c, m, t, p);
  for (const s of [-1, 1] as const) ojo(c, m, t, p, s);
  for (const s of [-1, 1] as const) ceja(c, m, p, s);
}

function arrugas(c: Lienzo, m: Medidas, t: Piel, v: number, edad: number) {
  const linea = (p: P[], w: number, a: number) => { pincelada(c, curva(p), w, tinta(t.honda, a * v)); pincelada(c, curva(p.map(([x, y]) => [x, y + w * 0.9])), w * 0.8, tinta(t.luz, a * v * 0.6)); };
  const bien = tramo(edad, 45, 70);
  for (let i = 0; i < 3; i++) linea([[-36 + i * 4, -46 - i * 10], [-12, -49.5 - i * 10], [14, -48 - i * 10], [38 - i * 5, -46 - i * 10]], 1.5, 0.3 * bien);
  for (const s of [-1, 1]) {
    linea([[s * (m.nariz + 5), m.narizY - 5], [s * (m.boca + 1), m.bocaY - 12], [s * (m.boca + 8), m.bocaY + 6]], 2.4, 0.42);
    linea([[s * (m.boca + 5), m.bocaY + 9], [s * (m.boca + 7), m.bocaY + 23]], 2, 0.26 * bien);
    linea([[s * (m.ojoX - 15), m.ojoY + 12], [s * m.ojoX, m.ojoY + 18], [s * (m.ojoX + 14), m.ojoY + 12]], 2, 0.36);
    for (let i = -1; i < 2; i++) linea([[s * (m.ojoX + 21), m.ojoY + i * 3], [s * (m.ojoX + 31), m.ojoY + i * 7 - 1]], 1.3, 0.36 * bien);
    linea([[s * 5, m.cejaY + 5], [s * 4, m.cejaY - 7]], 1.5, 0.26 * bien);
    mancha(c, s * (m.mandibula - 3), m.barbilla - 29, 17, 16, t.sombra, 0.45 * bien * v);
  }
}

function nariz(c: Lienzo, m: Medidas, t: Piel, p: Pose, oscura: number) {
  const w = m.nariz, y = m.narizY, alza = p.r.punta! * 2.2, puente = p.r.puente!, a = 1 - m.nino * 0.45;
  c.save();
  mancha(c, w * 1.1, y - 6, 7, 12, t.honda, 0.32 * a); mancha(c, -w * 1.15, y - 4, 6, 9, t.honda, 0.18 * a);
  mancha(c, w * 0.9, y - 22, 6, 22, t.honda, 0.2 * a, 0.14);
  for (const s of [-1, 1]) mancha(c, s * w * 0.8, y - 3, 5, 5, t.base, 0.7);
  mancha(c, w * 0.72, y - 26, 8, 30, t.sombra, 0.55 * a, 0.08);
  mancha(c, -w * 0.82, y - 24, 5.5, 25, t.sombra, 0.26 * a, -0.08);
  mancha(c, -1.5, y - 30, 4.6 + puente * 1.3, 31, t.luz, 0.68 * a);
  if (puente > 0.35) mancha(c, 0, y - 32, 7, 9, t.luz, puente * 0.4);
  mancha(c, 0, y - 5, w * 1.05, 11, t.sangre, 0.14 + p.rubor * 0.16);
  mancha(c, -2.5, y - 9 - alza * 0.6, 6.2, 5.4, t.luz, 0.8);
  mancha(c, 1, y + 6, w * 1.15, 6.5, t.sombra, 0.72);
  for (const s of [-1, 1]) {
    pincelada(c, curva([[s * (w * 0.84), y - 10], [s * w * 1.05 * m.aleta, y - 3.5], [s * w * 0.93 * m.aleta, y + 2.4], [s * w * 0.62, y + 2.4]], 10), 2.2, tinta(t.honda, s > 0 ? 0.24 : 0.15));
    pincelada(c, curva([[s * w * 0.68, y + 1.6 - alza * 0.5], [s * w * 0.42, y - 0.8 - alza * 0.5], [s * w * 0.18, y + 2.2]], 8), 2.9 * (1 - m.bebe * 0.3), tinta(por(t.honda, 0.8), 0.52 - oscura * 0.1));
  }
  pincelada(c, curva([[-w * 0.2, y + 2.4], [0, y + 4.4 - alza * 0.4], [w * 0.2, y + 2.4]], 6), 1.5, tinta(t.honda, 0.36));
  c.restore();
}

function boca(c: Lienzo, m: Medidas, t: Piel, p: Pose) {
  const w = m.boca, y = m.bocaY, s = m.sonrisa, a = m.labioS, b = m.labioI;
  const linea: P[] = [[-w, y - s], [-w * 0.55, y + 0.4 - s * 0.18], [-w * 0.18, y + 0.9], [0, y + 1.6], [w * 0.18, y + 0.9], [w * 0.55, y + 0.4 - s * 0.18], [w, y - s]], medio = curva(linea, 24);
  const arriba = curva([[w, y - s], [w * 0.55, y - a * 0.72 - s * 0.35], [w * 0.2, y - a], [0, y - a * 0.72], [-w * 0.2, y - a], [-w * 0.55, y - a * 0.72 - s * 0.35], [-w, y - s]], 24);
  const abajo = curva([[w * 0.97, y - s + 0.4], [w * 0.6, y + b * 0.72 - s * 0.1], [w * 0.22, y + b * 1.04], [0, y + b * 1.08], [-w * 0.22, y + b * 1.04], [-w * 0.6, y + b * 0.72 - s * 0.1], [-w * 0.97, y - s + 0.4]], 24);
  mancha(c, 0, y + b + 5.5, w * 0.72, 5.5, t.sombra, 0.75);
  mancha(c, 0, y - a - 5, 4, 7, t.sombra, 0.3);
  trazar(c, [...medio, ...arriba], true); c.fillStyle = tinta(por(mezcla(t.labio, t.base, 0.25), 0.86)); c.fill();
  trazar(c, [...medio, ...abajo], true); c.fillStyle = tinta(mezcla(t.labio, t.base, 0.28)); c.fill();
  c.save(); c.clip();
  mancha(c, 0, y + b * 1.3, w, b * 0.75, por(t.labio, 0.72), 0.5);
  mancha(c, -w * 0.16, y + b * 0.55, w * 0.42, b * 0.36, mezcla(t.labio, [255, 236, 230], 0.65), p.sexo === 'mujer' ? 0.6 : 0.3);
  c.restore();
  pincelada(c, medio, 1.8, tinta(por(t.labio, [0.42, 0.32, 0.34]), 0.92), (q) => 0.45 + 0.55 * Math.sin(Math.PI * q));
  for (const k of [-1, 1]) mancha(c, k * (w + 2), y - s, 5, 4.5, t.honda, 0.2);
}

function ojo(c: Lienzo, m: Medidas, t: Piel, p: Pose, s: 1 | -1) {
  const w = m.ojoAncho, h = m.ojoAlto, mujer = p.sexo === 'mujer', as = p.origen[2], v = p.vejez;
  c.save();
  c.translate(s * m.ojoX, m.ojoY); c.scale(s, 1); c.rotate(-m.giroOjo);
  const alto = curva([[-w, 2.4], [-w * 0.62, -h * 0.62], [-w * 0.08, -h * 1.02], [w * 0.52, -h * 0.74], [w, 0]], 18), bajo = curva([[w, 0], [w * 0.5, h * 0.72], [-w * 0.1, h * 0.86], [-w * 0.65, h * 0.6], [-w, 2.4]], 18);
  trazar(c, [...alto, ...bajo], true);
  c.fillStyle = tinta(mezcla([238, 233, 230], t.sangre, 0.05 + v * 0.05)); c.fill();
  c.save(); c.clip();
  const x = -0.6, y = -h * 0.1, i = m.iris, color = p.ojos;
  mancha(c, -w, 2, 6, 6, t.sangre, 0.5); mancha(c, w, 0, 9, h, t.sombra, 0.35);
  const g = c.createRadialGradient(x, y + i * 0.3, i * 0.15, x, y, i);
  const claro = mezcla(color, [255, 240, 205], 0.3);
  g.addColorStop(0, tinta(claro)); g.addColorStop(0.55, tinta(mezcla(color, claro, 0.25))); g.addColorStop(0.84, tinta(por(color, 0.72))); g.addColorStop(1, tinta(por(color, 0.3)));
  c.beginPath(); c.arc(x, y, i, 0, 7); c.fillStyle = g; c.fill();
  c.lineWidth = 0.5;
  for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283, z = 0.62 + ((k * 7) % 5) * 0.06; c.beginPath(); c.moveTo(x + Math.cos(a) * i * 0.45, y + Math.sin(a) * i * 0.45); c.lineTo(x + Math.cos(a) * i * z, y + Math.sin(a) * i * z); c.strokeStyle = tinta(k % 2 ? claro : por(color, 0.5), 0.5); c.stroke(); }
  c.beginPath(); c.arc(x, y, i * 0.44, 0, 7); c.fillStyle = '#0b0808'; c.fill();
  // Sombra del párpado sobre el ojo y reflejos, siempre del mismo lado.
  mancha(c, 0, -h * 1.05, w * 1.1, h * 0.78, [40, 20, 20], 0.62);
  c.beginPath(); c.arc(x - s * i * 0.34, y - i * 0.34, i * 0.2, 0, 7); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill();
  c.beginPath(); c.arc(x + s * i * 0.36, y + i * 0.42, i * 0.1, 0, 7); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
  c.restore();
  // Párpado superior con sus pestañas, pliegue y borde inferior.
  const pestana = por(mezcla(por(p.melena.color, 0.4), [20, 12, 10], 0.6), 1), fuerza = p.edad < 3 ? 0.65 : mujer ? 1 : 0.8;
  const cola: P[] = mujer && p.edad > 13 ? [...alto, [w + 3.2, -2.6]] : alto;
  pincelada(c, cola, (mujer && p.edad > 13 ? 3 : 1.9) + (p.edad < 12 ? 0.5 : 0), tinta(pestana, fuerza), (q) => 0.28 + 0.72 * Math.sin(Math.PI * Math.min(1, 0.1 + q * 0.78)));
  if (p.edad > 2) for (let k = 0; k < (mujer ? 9 : 6); k++) {
    const q = 0.4 + (k / (mujer ? 8 : 5)) * 0.6, a = alto[Math.round(q * 18)]!, l = (mujer ? (p.edad > 13 ? 3.4 : 2.4) : 0.7) * (0.55 + q * 0.5);
    pincelada(c, curva([a, [a[0] + l * (q - 0.35) * 0.5, a[1] - l * 0.6], [a[0] + l * (q - 0.2) * 1.15, a[1] - l]], 5), 1.25, tinta(pestana, fuerza * 0.92), (z) => 1 - z * 0.9);
  }
  pincelada(c, bajo, 1.3, tinta(mezcla(t.honda, pestana, 0.35), 0.55));
  const pl = m.pliegue * (1 - v * 0.3), sube = 3.2 + pl * 1.8;
  if (pl > 0.06) pincelada(c, alto.map(([a, b], k) => [a * 1.02, b - sube * Math.sin(Math.PI * (0.16 + (k / 18) * 0.72))] as P), 1.7, tinta(t.honda, 0.28 + pl * 0.36));
  if (as > 0.5) pincelada(c, curva([[-w - 2.2, 4.4], [-w - 0.4, 0.4], [-w * 0.6, -h * 0.72]], 8), 1.9, tinta(t.honda, 0.5 * as));
  if (v > 0.4) { const caido = (v - 0.4) * 1.3; mancha(c, w * 0.55, -h - 1, w * 0.6, 5, t.base, caido); pincelada(c, curva([[-w * 0.4, -h - 5], [w * 0.4, -h - 3.6], [w * 1.12, 0]], 10), 1.8, tinta(t.honda, 0.4 * caido)); }
  c.restore();
}

/** Grosor, arco, largo y caída de cada forma de ceja. */
const FORMAS: [number, number, number, number][] = [[1, 5, 1, 2], [0.8, 7, 1, 3], [1.2, 3.5, 1.04, 1], [0.9, 8.5, 0.96, 4], [1.1, 5.5, 1.08, 3], [0.72, 5, 0.94, 1.5], [1.3, 5, 1, 2.5], [0.92, 3, 1.05, 0], [1.05, 7.5, 1.02, 4.5], [0.85, 6, 1.06, 2], [1.22, 6.5, 0.95, 3], [1, 4, 0.98, 1.5]];
function ceja(c: Lienzo, m: Medidas, p: Pose, s: 1 | -1) {
  const [g, arco, largo, cae] = FORMAS[p.ceja % 12]!, hombre = p.sexo === 'hombre', d = dado(p.melena.semilla + 31), adulto = tramo(p.edad, 4, 17);
  const grosor = (3.6 + adulto * (hombre ? 4.6 : 2.2)) * g, w = 18 * largo * (1 - m.bebe * 0.12), y = m.cejaY - (hombre ? 0 : 1.5), giro = p.r.anguloCejas! * 2, sube = arco * (hombre ? 0.62 - adulto * 0.24 : 0.6 - m.nino * 0.2);
  const eje = curva([[-w * 0.96, -giro * 0.5], [-w * 0.2, -sube * 0.62 - giro * 0.2], [w * 0.42, -sube - giro * 0.4], [w * 1.08, cae * 0.8 + 0.6 - giro]], 20);
  const base = mezcla(por(p.melena.color, claridad(p.melena.color) > 0.45 ? 0.62 : 0.8), [128, 122, 118], Math.max(0, p.melena.canas - 0.35)), fuerza = p.cejaFuerza;
  c.save();
  c.translate(s * (m.ojoX + 1.5), y); c.scale(s, 1);
  const forma = (q: number) => (0.5 + 0.5 * Math.min(1, q * 5)) * 0.8 + 0.22 * Math.sin(Math.PI * Math.min(1, q * 1.3)) - 0.62 * q ** 2.2;
  pincelada(c, eje, grosor, tinta(base, 0.62 * fuerza), forma);
  const n = Math.round(34 + grosor * 3);
  for (let i = 0; i < n; i++) {
    const q = (i + d()) / n, a = eje[Math.min(20, Math.round(q * 20))]!, alto = (d() - 0.5) * grosor * forma(q) * 0.8, l = 4.4 + adulto * 2.2, inc = -1.05 + q * 1.35;
    pincelada(c, [[a[0], a[1] + alto + l * 0.18], [a[0] + Math.cos(inc) * l * 0.5, a[1] + alto + Math.sin(inc) * l * 0.42], [a[0] + Math.cos(inc + 0.35) * l, a[1] + alto + Math.sin(inc + 0.3) * l * 0.5]], 1.15, tinta(por(base, 0.7 + d() * 0.5), (0.55 + d() * 0.35) * fuerza), (z) => 1 - z * 0.8);
  }
  c.restore();
}

export function pintarGafas(c: Lienzo, tipo: number, m: Medidas) {
  c.save(); c.translate(0, m.ojoY); c.scale(0.93, 0.9); c.translate(0, -m.ojoY); gafas(c, tipo, m); c.restore();
}
function gafas(c: Lienzo, tipo: number, m: Medidas) {
  const [w, h, n, g, color] = ([[0, 0, 2, 0, '#000000'], [24, 23, 2, 1.9, '#8a6d3a'], [26.5, 17, 4.6, 2.5, '#1d1d22'], [26, 18, 3, 1.2, '#7d838b'], [27, 20.5, 3.3, 4.8, '#3d241a']] as [number, number, number, number, string][])[tipo]!;
  const y = m.ojoY + 1, x = Math.max(m.ojoX, w + 5), tono = rgb(color), a = 1 - m.nino * 0.1;
  const linea = (p: P[]) => { trazar(c, p); c.lineWidth = g; c.strokeStyle = color; c.stroke(); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const aro = Array.from({ length: 48 }, (_, i): P => { const q = (i / 48) * 6.2832, C = Math.cos(q), S = Math.sin(q); return [s * x + Math.sign(C) * Math.abs(C) ** (2 / n) * w * a, y + Math.sign(S) * Math.abs(S) ** (2 / n) * h * a]; });
    trazar(c, aro, true);
    c.fillStyle = 'rgba(226,240,250,.03)'; c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.07)'; trazar(c, [[s * x - 2, y - h], [s * x + 12, y - h], [s * x - 8, y + h], [s * x - 22, y + h]], true); c.fill(); c.restore();
    trazar(c, aro.map(([u, v]) => [u + 0.6, v + 2.4] as P), true); c.lineWidth = g; c.strokeStyle = 'rgba(40,15,10,.2)'; c.stroke();
    trazar(c, aro, true); c.lineWidth = g; c.strokeStyle = color; c.stroke();
    trazar(c, aro.slice(26, 40)); c.lineWidth = Math.max(0.6, g * 0.3); c.strokeStyle = tinta(mezcla(tono, [255, 255, 255], 0.55), 0.8); c.stroke();
    linea([[s * (x + w * a), y - 4], [s * (m.pomulo + 1), y - 6]]);
  }
  linea(curva([[-x + w * a, y - 2], [0, y - 7], [x - w * a, y - 2]], 10));
}
