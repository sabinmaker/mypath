export const VISTA_PISTA: string;
/** Dónde se juega un deporte, a pie de campo. */
export function pista(deporte: string): string;
export function circuito(o?: { curva?: number; ox?: number; extra?: string; dentro?: string; lluvia?: boolean; sitio?: number }): string;
export const VISTA_NOCHE: string;
export function noche(cesped?: [string, string], vallas?: string[]): string;
