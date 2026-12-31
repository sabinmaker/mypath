/** Las cartas van de 0 a 51: el palo es n / 13 y el valor, n % 13 (0 es el as). Las apuestas, en euros de España. */
export const PALOS = ['Picas', 'Corazones', 'Rombos', 'Tréboles'] as const;
export const SIGNOS = ['♠', '♥', '♦', '♣'] as const;
export const FIGURAS = ['As', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
export const valorCarta = (n: number) => { const v = n % 13; return v === 0 ? 11 : Math.min(10, v + 1); };
export function sumar(cartas: number[]): { total: number; blanda: boolean } {
  let total = cartas.reduce((n, c) => n + valorCarta(c), 0), ases = cartas.filter((c) => c % 13 === 0).length;
  while (total > 21 && ases) { total -= 10; ases--; }
  return { total, blanda: ases > 0 };
}
export const natural = (cartas: number[]) => cartas.length === 2 && sumar(cartas).total === 21;

/** Los rojos de la ruleta europea, que tiene un solo cero. */
export const ROJOS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export type ApuestaRuleta = 'rojo' | 'negro' | 'par' | 'impar' | 'baja' | 'alta' | 'docena1' | 'docena2' | 'docena3' | 'pleno';
export const RULETA: Record<ApuestaRuleta, { nombre: string; paga: number; gana: (n: number, elegido: number) => boolean }> = {
  rojo: { nombre: 'Rojo', paga: 1, gana: (n) => ROJOS.has(n) },
  negro: { nombre: 'Negro', paga: 1, gana: (n) => n > 0 && !ROJOS.has(n) },
  par: { nombre: 'Par', paga: 1, gana: (n) => n > 0 && n % 2 === 0 },
  impar: { nombre: 'Impar', paga: 1, gana: (n) => n % 2 === 1 },
  baja: { nombre: 'Del 1 al 18', paga: 1, gana: (n) => n >= 1 && n <= 18 },
  alta: { nombre: 'Del 19 al 36', paga: 1, gana: (n) => n >= 19 },
  docena1: { nombre: 'Del 1 al 12', paga: 2, gana: (n) => n >= 1 && n <= 12 },
  docena2: { nombre: 'Del 13 al 24', paga: 2, gana: (n) => n >= 13 && n <= 24 },
  docena3: { nombre: 'Del 25 al 36', paga: 2, gana: (n) => n >= 25 },
  pleno: { nombre: 'Un número', paga: 35, gana: (n, elegido) => n === elegido },
};
export const FICHAS_CASINO = [5, 20, 100, 500, 2000, 10_000, 50_000, 200_000, 1_000_000];
/** A partir de este cambio, en una sola jugada, se cuenta en el diario. */
export const SONADO = 1500;
export const ENERGIA_JUGADA = 1;
