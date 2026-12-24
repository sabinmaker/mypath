/** Las caras que se ponen según lo que acaba de pasar. */
import type { Medidas } from './cara';
import type { Lienzo } from './pincel';
import type { Pose } from './pose';

export type Gesto = 'bien' | 'triste' | 'enfado' | 'sorpresa';

/** Mueve cejas, ojos y comisuras. */
export function gesticular(p: Pose, g: Gesto): Pose {
  const r = { ...p.r }, mas = (k: string, n: number) => { r[k] = (r[k] ?? 0) + n; };
  if (g === 'bien') mas('cejas', 0.9);
  else if (g === 'triste') { r.anguloCejas = -5.5; mas('rasgados', -1.2); }
  else if (g === 'enfado') { r.anguloCejas = 5; mas('cejas', -2); mas('ojos', -1.3); }
  else { mas('cejas', 3); mas('ojos', 2.2); r.boca = -2.4; r.labioInferior = 2.5; r.labioSuperior = 2; }
  // Una comisura caída de nacimiento no debe tapar la sonrisa, ni al revés.
  r.comisuras = (r.comisuras ?? 0) * 0.3;
  return { ...p, r, gesto: { bien: 2.6, triste: -2.6, enfado: -1.9, sorpresa: -0.6 }[g] };
}

/** Lo que se pinta encima: dientes, boca abierta o una lágrima. */
export function pintarGesto(c: Lienzo, p: Pose, m: Medidas, g: Gesto) {
  const y = m.bocaY, w = m.boca * 0.68, ovalo = (cy: number, a: number, b: number, color: string) => { c.fillStyle = color; c.beginPath(); c.ellipse(0, cy, a, b, 0, 0, 7); c.fill(); };
  if (g === 'sorpresa') { ovalo(y + 3, m.boca * 0.42, 12, '#5a1f22'); ovalo(y + 10, m.boca * 0.28, 4, '#c4606a'); }
  if (g === 'bien' && p.edad >= 1) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-w, y - 3); c.quadraticCurveTo(0, y + 1, w, y - 3); c.quadraticCurveTo(0, y + 13, -w, y - 3); c.fill(); }
  if (g === 'triste') { const x = -m.ojoX - 4, t = m.ojoY + 17; c.fillStyle = '#9fd6f5e8'; c.beginPath(); c.moveTo(x, t); c.quadraticCurveTo(x - 9, t + 18, x, t + 21); c.quadraticCurveTo(x + 9, t + 18, x, t); c.fill(); }
}
