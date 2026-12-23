import type { CSSProperties } from 'react';

/** Una vida es un día: cada edad tiene su luz, del amanecer a la noche. Claridad, intensidad y tono (OKLCH). */
const HORAS: [edad: number, l: number, c: number, h: number][] = [
  [0, 0.87, 0.065, 20], [7, 0.89, 0.115, 88], [13, 0.85, 0.12, 135], [20, 0.8, 0.105, 218], [32, 0.68, 0.125, 243],
  [45, 0.7, 0.105, 182], [55, 0.76, 0.115, 118], [63, 0.77, 0.14, 72], [74, 0.63, 0.165, 34], [84, 0.47, 0.13, -20], [95, 0.35, 0.1, -75],
];

export function luz(edad: number): CSSProperties {
  const i = Math.max(1, HORAS.findIndex((x) => x[0] >= Math.min(edad, 95)));
  const a = HORAS[i - 1]!, b = HORAS[i]!, t = Math.min(1, (edad - a[0]) / (b[0] - a[0]));
  const [l, c, h] = [1, 2, 3].map((k) => a[k]! + (b[k]! - a[k]!) * t) as [number, number, number];
  const claro = l > 0.6;
  return {
    '--h': h.toFixed(1),
    '--fondo': `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h.toFixed(1)})`,
    '--numero': `oklch(${(claro ? l - 0.085 : l + 0.1).toFixed(3)} ${(c * 1.08).toFixed(3)} ${h.toFixed(1)})`,
    '--tinta': claro ? `oklch(0.23 0.05 ${h.toFixed(1)})` : 'oklch(0.98 0.01 0)',
  } as CSSProperties;
}
