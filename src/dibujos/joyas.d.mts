import type { Gema, Metal } from '../datos/joyas';
export const VISTA: string;
export const LUCES: string;
export function pano(color: string): string;
/** La joya entera, sobre su paño. */
export function joya(clase: string, estilo: string, metal: Metal, piedra?: Gema): string;
