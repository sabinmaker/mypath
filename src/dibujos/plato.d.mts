export type LuzPlato = 'duda' | 'tension' | 'bien' | 'mal';
export const VISTA_PLATO: string;
export function fondoPlato(luz: LuzPlato): string;
export function mesasPlato(luz: LuzPlato, nombres: [presenta: string, tu: string], confeti?: boolean): string;
