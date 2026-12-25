/** Las manos de póker de cinco cartas. Las cartas van como en el casino: de 0 a 51, y n % 13 = 0 es el as. */
export const MANOS = ['Carta alta', 'Pareja', 'Dobles parejas', 'Trío', 'Escalera', 'Color', 'Full', 'Póker', 'Escalera de color'] as const;
export interface ManoPoker { tipo: number; /** Para desempatar, de más a menos importante. */ orden: number[] }
const valor = (c: number) => (c % 13 === 0 ? 14 : (c % 13) + 1);
export function leerMano(cartas: number[]): ManoPoker {
  const cuenta = new Map<number, number>();
  for (const c of cartas) cuenta.set(valor(c), (cuenta.get(valor(c)) ?? 0) + 1);
  const grupos = [...cuenta].sort((a, b) => b[1] - a[1] || b[0] - a[0]), n = grupos.map((g) => g[1]), vs = grupos.map((g) => g[0]);
  const color = cartas.every((c) => Math.floor(c / 13) === Math.floor(cartas[0]! / 13)), seguida = n.length === 5 && (vs[0]! - vs[4]! === 4 || vs.join() === '14,5,4,3,2'), orden = seguida && vs[0] === 14 && vs[1] === 5 ? [5, 4, 3, 2, 1] : vs;
  return { tipo: seguida && color ? 8 : n[0] === 4 ? 7 : n[0] === 3 && n[1] === 2 ? 6 : color ? 5 : seguida ? 4 : n[0] === 3 ? 3 : n[0] === 2 && n[1] === 2 ? 2 : n[0] === 2 ? 1 : 0, orden };
}
/** Positivo si gana la primera. */
export function comparar(a: ManoPoker, b: ManoPoker): number {
  if (a.tipo !== b.tipo) return a.tipo - b.tipo;
  for (let i = 0; i < a.orden.length; i++) if (a.orden[i] !== b.orden[i]) return a.orden[i]! - b.orden[i]!;
  return 0;
}
/** Lo que cambiaría alguien con sentido común. */
export function descartes(cartas: number[]): number[] {
  const m = leerMano(cartas);
  if (m.tipo >= 4) return [];
  const palo = [0, 1, 2, 3].find((p) => cartas.filter((c) => Math.floor(c / 13) === p).length === 4);
  if (m.tipo === 0 && palo !== undefined) return cartas.filter((c) => Math.floor(c / 13) !== palo);
  if (m.tipo === 0) return [...cartas].sort((a, b) => valor(b) - valor(a)).slice(2);
  const repetidas = new Set(cartas.map(valor).filter((v, _, l) => l.filter((x) => x === v).length > 1));
  return cartas.filter((c) => !repetidas.has(valor(c)));
}
