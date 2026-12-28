export type NombreLugar = 'aeropuerto' | 'celda' | 'hospital' | 'restaurante' | 'playa' | 'salon' | 'oficina' | 'casa' | 'aula' | 'graduacion' | 'comedor' | 'cocina' | 'dormitorio' | 'juegos' | 'calle' | 'callenoche' | 'parque' | 'columpios' | 'crucero' | 'campo' | 'hoguera' | 'portal' | 'despacho' | 'juzgado' | 'rejas' | 'fiesta' | 'bar' | 'boda' | 'bebe' | 'despedida' | 'escenario' | 'estadio' | 'gimnasio' | 'ciudad' | 'hotel' | 'tienda' | 'veterinario' | 'casino' | 'plato' | 'subasta' | 'atril' | 'palacio' | 'cuartel' | 'incendio' | 'barro' | 'manifestacion' | 'movil' | 'coche' | 'taller' | 'huerto' | 'nave' | 'gala' | 'concursoCocina' | 'concursoCasa' | 'concursoPreguntas';
export const VISTA: string;
export const LUGARES: NombreLugar[];
/** El sitio, ya desenfocado; `b` es cuánto. */
export function lugar(nombre: NombreLugar, b?: number): string;
