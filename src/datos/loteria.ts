/** Lo que cuesta un boleto. La cifra es la misma en todos los países, con la moneda de cada uno. */
export const PRECIO_BOLETO = 20;
/** Boletos que se pueden comprar de una vez. */
export const TOPE_BOLETOS = 1000;

/** Los premios, del mayor al menor, y uno de cada cuántos boletos lo lleva. En conjunto se reparte cerca de la mitad de lo que se juega. */
export const PREMIOS: { nombre: string; importe: number; cada: number }[] = [
  { nombre: 'El bote', importe: 50_000_000, cada: 25_000_000 },
  { nombre: 'Segundo premio', importe: 1_000_000, cada: 3_000_000 },
  { nombre: 'Tercer premio', importe: 100_000, cada: 300_000 },
  { nombre: 'Cuarto premio', importe: 10_000, cada: 25_000 },
  { nombre: 'Quinto premio', importe: 1_000, cada: 2_000 },
  { nombre: 'Sexto premio', importe: 200, cada: 200 },
  { nombre: 'Séptimo premio', importe: 50, cada: 25 },
  { nombre: 'Te devuelven el boleto', importe: PRECIO_BOLETO, cada: 6 },
];

/** Qué le toca a un boleto según un número entre 0 y 1: la posición en PREMIOS, o -1 si nada. */
export function premioDe(numero: number): number {
  let hasta = 0;
  for (let i = 0; i < PREMIOS.length; i++) if (numero < (hasta += 1 / PREMIOS[i]!.cada)) return i;
  return -1;
}
