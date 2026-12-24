/**
 * Épocas y contenido con fecha. Hoy solo se juega la contemporánea (D-22 y D-27): las otras dos están definidas para
 * poder añadirlas sin tocar el motor, y ninguna pantalla las enseña.
 */
export type IdEpoca = 'inicios' | 'setentas' | 'contemporanea';
export interface Epoca { id: IdEpoca; desde: number; hasta: number; jugable: boolean }
export const EPOCAS: Epoca[] = [
  { id: 'inicios', desde: 1900, hasta: 1930, jugable: false },
  { id: 'setentas', desde: 1970, hasta: 1990, jugable: false },
  { id: 'contemporanea', desde: 2020, hasta: 2200, jugable: true },
];
/** La época en la que empieza una vida que nace ese año. */
export const epocaDe = (anio: number): Epoca => EPOCAS.findLast((e) => anio >= e.desde) ?? EPOCAS[0]!;

/** Cualquier ficha puede decir desde cuándo y hasta cuándo existe, y en qué países. Sin datos, vale siempre. */
export interface Fechado { desde?: number; hasta?: number; paises?: string[] }
export const existe = (x: Fechado, anio: number, paisId?: string): boolean =>
  anio >= (x.desde ?? -Infinity) && anio <= (x.hasta ?? Infinity) && (!x.paises || !paisId || x.paises.includes(paisId));

/** Año en que cada cosa empezó a ser corriente. Lo que no figura ha existido siempre a efectos del juego. */
export const APARECE = {
  aficion: { videojuegos: 1978, padel: 1974, fotografia: 1905, baloncesto: 1920, artes: 1955, yoga: 1965 } as Record<string, number>,
  plan: { cine: 1910, atracciones: 1955, spa: 1985 } as Record<string, number>,
  vehiculo: { 'urbano-electrico': 2012, 'compacto-electrico': 2012, 'todocamino-electrico': 2015, 'electrico-lujo': 2013, 'scooter-electrico': 2012, 'berlina-electrica': 2012, 'voltara-relampago': 2020, 'sidur-chispa': 2020, 'pipistral-electro': 2020, 'cirral-vision': 2016, 'ikono-cinco': 2015 } as Record<string, number>,
  objeto: { teclado: 1984, electrica: 1950 } as Record<string, number>,
};
export const aparecido = (de: keyof typeof APARECE, id: string, anio: number) => anio >= (APARECE[de][id] ?? -Infinity);
