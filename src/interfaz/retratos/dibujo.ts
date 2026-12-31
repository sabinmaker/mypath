/** Dibuja a una persona de atrás adelante. Todo sale de aquí: no hay modelos ni imágenes. */
import { medir, pielDe, pintarCara, pintarGafas, pintarOrejas } from './cara';
import { gesticular, pintarGesto, type Gesto } from './gestos';
import { Peluquero } from './pelo';
import type { Lienzo } from './pincel';
import type { Pose } from './pose';
import { pintarCuerpo } from './ropa';

/** Dos lienzos de trabajo que se reutilizan en cada foto: crear uno por capa sería lento en las listas largas. */
const taller: HTMLCanvasElement[] = [];
function limpio(i: number, ancho: number, alto: number): Lienzo {
  const k = (taller[i] ??= document.createElement('canvas')), c = k.getContext('2d')!;
  if (k.width !== ancho || k.height !== alto) { k.width = ancho; k.height = alto; } else { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, ancho, alto); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowColor = 'transparent';
  return c;
}
/** Lo que se sale por arriba y por la izquierda, para que solo se vea la sombra. */
const FUERA = 6000;

/** `cuerpo` enseña hasta la cintura, y ahí se nota la altura; si no, es un retrato de medio busto. */
export function dibujar(c: Lienzo, pose: Pose, ancho: number, alto: number, cuerpo = false, gesto: Gesto | null = null) {
  const p = gesto ? gesticular(pose, gesto) : pose;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, ancho, alto);
  const e = (alto / 500) * (cuerpo ? 0.8 + p.talla * 0.03 : 1.04);
  const hondo = p.piel.map((v) => Math.round(v * 0.26)).join();
  const alta = Math.round(alto * 1.25);
  const x0 = ancho / 2, y0 = alto * (cuerpo ? 0.415 - p.talla * 0.085 : 0.455), ladeo = ((p.melena.semilla % 5) - 2 || 1) * 0.004;
  /** Cada parte va en su capa: así una da sombra sobre la otra y se le puede dar bulto. */
  const capa = (pinta: (k: Lienzo) => void, bulto: number, sombra: number, gira = true, [claro, oscuro]: [number, number] = [0.16, 0.3]) => {
    const k = limpio(0, ancho, alta), a = k.canvas;
    k.save();
    k.setTransform(e, 0, 0, e, x0, y0); if (gira) { k.translate(0, 110); k.rotate(ladeo); k.translate(0, -110); } k.lineJoin = 'round';
    pinta(k); k.restore();
    if (bulto) for (const [dx, dy, color, f] of [[1, 1.1, 'rgb(255,238,218)', claro], [-1.2, -1, `rgb(${hondo})`, oscuro]] as const) {
      if (!f) continue;
      const q = limpio(1, ancho, alta), b = q.canvas; q.fillStyle = color; q.fillRect(0, 0, ancho, alta);
      // El desenfoque se hace con una sombra: en Safari los lienzos no tienen filtros.
      q.globalCompositeOperation = 'destination-out'; q.shadowColor = '#000'; q.shadowBlur = bulto * e * 2; q.shadowOffsetX = FUERA; q.drawImage(a, dx * bulto * e * 0.9 - FUERA, dy * bulto * e * 0.9);
      k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = f; k.drawImage(b, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over';
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (sombra) { c.globalCompositeOperation = 'source-atop'; c.shadowColor = 'rgba(38,16,14,.42)'; c.shadowBlur = sombra * e * 1.1; c.shadowOffsetX = sombra * e * 0.25; c.shadowOffsetY = sombra * e * 0.6; }
    c.drawImage(a, 0, 0); c.restore();
    if (sombra) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(a, 0, 0); c.restore(); }
  };
  const m = medir(p), piel = pielDe(p), pelo = new Peluquero(c, p, m), peina = (parte: 'fondo' | 'medio' | 'delante') => (k: Lienzo) => { pelo.c = k; pelo.pintar(parte); };
  capa(peina('fondo'), 9, 0, true, [0, 0.3]);
  capa((k) => pintarCuerpo(k, p, m, piel), 11, 0, false, [0.12, 0.2]);
  capa(peina('medio'), 7, 4, true, [0, 0.3]);
  capa((k) => {
    if (!pelo.tapaOrejas) pintarOrejas(k, m, piel);
    pintarCara(k, p, m, piel);
    if (gesto) pintarGesto(k, p, m, gesto);
    pelo.c = k; pelo.barba(p.barba, p.bozo);
  }, 8, 13);
  if (p.gafas) capa((k) => pintarGafas(k, p.gafas, m), 0, 4);
  capa(peina('delante'), 8, 6, true, [0, 0.34]);
}
