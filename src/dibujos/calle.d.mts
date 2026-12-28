export const VISTA_CALLE: string;
export const LUCES_CALLE: string;
export const CALLES: string[];
/** Una situación del examen de conducir, vista desde detrás. */
export function situacion(id: string, o?: { freno?: boolean; int?: number; moto?: boolean }): string;
