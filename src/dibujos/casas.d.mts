import type { TipoCasa } from '../datos/viviendas';
export const VISTA: string;
/** La casa entera. Con el mismo número sale siempre igual; `mejoras` son las que se ven desde fuera. */
export function casa(e: { id: number; tipo: TipoCasa; estado: number; entorno?: string; mejoras?: string[] }): string;
