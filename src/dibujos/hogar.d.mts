export type CuartoDibujado = 'salon' | 'cocina' | 'dormitorio' | 'ninos' | 'despacho' | 'garaje' | 'gimnasio' | 'musica' | 'invitados' | 'biblioteca' | 'bebe' | 'cosas' | 'jardin' | 'terraza';
export type EstiloDibujado = 'sencillo' | 'acogedor' | 'moderno' | 'lujo';
export interface Dibujada { ancho: number; fondo: string; frente: string; /** [x, y de abajo, ancho] de cada uno. */ sitios: [number, number, number][] }
/** Una habitación de 260 de alto y `ancho` metros. `altos`: cuántos de los que se sientan llegan al suelo con las piernas. */
export function habitacion(cual: CuartoDibujado, ancho: number, opc?: { e?: EstiloDibujado; gente?: number; altos?: number; coche?: string; piscina?: boolean }): Dibujada;
export function fachada(w: number, h: number, tejado?: 'casa' | 'bloque' | 'palacio', lado?: number, s?: number): { vista: string; x0: number; y0: number; ancho: number; alto: number; dibujo: string };
export const CUARTOS: CuartoDibujado[];
export const ESTILOS_DIBUJO: EstiloDibujado[];
export const DEFINICIONES: string;
