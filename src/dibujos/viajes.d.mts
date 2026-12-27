export type Epoca = 'primavera' | 'verano' | 'otono' | 'invierno';
export const EPOCAS: Epoca[];
/** Dónde se ha estado, en un lienzo de 440 × 300. Con los mismos datos sale siempre igual. */
export function viaje(v: { lugar: string; pais: string; entorno?: 'costa' | 'montana' | 'interior'; epoca?: Epoca }): string;
/** Los nombres que tienen su propia escena. */
export const CON_ESCENA: string[];
export const ESCENAS: string[];
export function estiloDe(pais: string): string;
