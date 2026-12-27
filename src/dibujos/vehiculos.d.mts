export interface Silueta { x0: number; x1: number; cola: number; capo: number; nariz: number; techo: number; g: [number, number, number, number]; a: number; b: number; R: number; bajo: number; pilares: number[]; recto?: true; abierto?: true; curva?: number }
export type Llanta = 'cinco' | 'multi' | 'plato' | 'estrella' | 'radios' | 'acero';
export interface Pintura { faro?: 'raya' | 'redondo' | 'afilado' | 'cuadro'; techo2?: string; franja?: string; cromo?: true; aleron?: 'bajo' | 'alto'; toma?: string; barras?: true; repuesto?: true; alas?: true; electrico?: true; plastico?: true; interior?: string; bicolor?: string; llantaColor?: string }
export const VISTA: string;
export const DEF: string;
/** Pone el nombre con el que empiezan los degradados de un dibujo, y devuelve un número suyo. */
export function empieza(clave: string): number;
export function dos(s: string): string;
export function encogido(e: number, s: string): string;
export function carretera(numero: number, noche?: boolean): string;
export function mar(numero: number, tarde?: boolean): string;
export function agua(x0: number, x1: number, y: number, numero: number, estela?: number, tarde?: boolean): string;
export function pintaCasco(color: string): [relleno: string, definicion: string];
export function carroceria(s: Silueta, color: string, d: Pintura, tipo: Llanta): string;
export function mariquita(color?: string): string;
export function dosPatas(color?: string): string;
export function hippie(color?: string, techo?: string): string;
export function pickup(color: string, grande: boolean): string;
export function caravana(color: string, color2: string, lujo: boolean): string;
export function dado(color?: string): string;
export function motoPista(color: string, color2: string, color3?: string): string;
export function motoCustom(color: string, maletas: boolean): string;
export function motoCalle(color: string, viaje: boolean, color2?: string): string;
export function motoClasica(color?: string): string;
export function scooter(color: string, moderno: boolean, cofre?: string): string;
export function patinete(color: string, ancho: number): string;
export function bici(color: string, monte: boolean): string;
export function biciCarga(color?: string): string;
export function pista(numero: number): string;
