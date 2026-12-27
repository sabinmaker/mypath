import type { Epoca } from '../../dibujos/viajes.mjs';
import { ciudadPorId, paisPorId } from '../../datos/paises';
import type { Mundo } from '../../motor/tipos';
import type { Viaje } from '../../sistemas/viajes';

/** El sitio concreto al que se ha ido: su paisaje sale del país, del entorno y de la época del año. */
export interface Destino { lugar: string; pais: string; entorno: 'costa' | 'montana' | 'interior'; epoca: Epoca }

/** Sobre todo se viaja en verano, y siempre sale la misma época para el mismo viaje. */
const EPOCAS: Epoca[] = ['verano', 'primavera', 'verano', 'otono', 'verano', 'invierno', 'primavera'];
const epocaDe = (lugar: string, anio: number): Epoca => EPOCAS[([...lugar].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 997, 3) + anio * 3) % EPOCAS.length]!;

/** Sitios con nombre propio que no son una ciudad: la mayoría son de montaña. */
export function destinoEn(paisId: string, lugar: string, anio: number): Destino {
  const pais = paisPorId(paisId), ciudad = pais.ciudades.find((c) => c.nombre === lugar);
  return { lugar, pais: paisId, entorno: ciudad?.entorno ?? (lugar === pais.nombre ? pais.ciudades[0]!.entorno : 'montana'), epoca: epocaDe(lugar, anio) };
}
export const destinoDe = (v: Viaje): Destino | undefined => (v.crucero ? undefined : destinoEn(v.paisId, v.lugar, v.anio));
/** Para enseñar un país antes de elegirlo: su primera ciudad. */
export const destinoPais = (paisId: string, anio: number): Destino => destinoEn(paisId, paisPorId(paisId).ciudades[0]!.nombre, anio);
export const destinoCiudad = (ciudadId: string, paisId: string, anio: number): Destino => destinoEn(paisId, ciudadPorId(ciudadId).nombre, anio);
/** El viaje que se acaba de hacer. */
export const viajeNuevo = (a: Mundo, m: Mundo): Viaje | undefined => (m.datos.ocio.viajes.length > a.datos.ocio.viajes.length ? m.datos.ocio.viajes.at(-1) : undefined);
