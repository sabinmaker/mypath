/** Dibuja a una persona de atrás adelante. Todo sale de aquí: no hay modelos ni imágenes. */
import { medir, pielDe, pintarCara, pintarGafas, pintarOrejas } from './cara';
import { gesticular, pintarGesto, type Gesto } from './gestos';
import { Peluquero } from './pelo';
import type { Lienzo } from './pincel';
import type { Pose } from './pose';
import { pintarCuerpo } from './ropa';

/** `cuerpo` enseña hasta la cintura, y ahí se nota la altura; si no, es un retrato de medio busto. */
export function dibujar(c: Lienzo, pose: Pose, ancho: number, alto: number, cuerpo = false, gesto: Gesto | null = null) {
  const p = gesto ? gesticular(pose, gesto) : pose;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, ancho, alto);
  const e = (alto / 500) * (cuerpo ? 0.8 + p.talla * 0.03 : 1.02);
  c.setTransform(e, 0, 0, e, ancho / 2, alto * (cuerpo ? 0.415 - p.talla * 0.085 : 0.455));
  c.lineJoin = 'round';
  const m = medir(p), piel = pielDe(p), pelo = new Peluquero(c, p, m);
  pelo.pintar('fondo');
  pintarCuerpo(c, p, m, piel);
  pelo.pintar('medio');
  if (!pelo.tapaOrejas) pintarOrejas(c, m, piel);
  pintarCara(c, p, m, piel);
  if (gesto) pintarGesto(c, p, m, gesto);
  pelo.barba(p.barba, p.bozo);
  if (p.gafas) pintarGafas(c, p.gafas, m);
  pelo.pintar('delante');
}
