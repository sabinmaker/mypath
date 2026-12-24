/** Dónde se compran los vehículos nuevos. Los nombres y lo que hay expuesto cambian cada año, y en cada vida y ciudad son otros. */
import { aparecido } from './epocas';
import { VEHICULOS, type FichaVehiculo, type Medio } from './vehiculos';

export type IdTienda = 'normal' | 'premium' | 'agua' | 'aire';
export interface Tienda { id: IdTienda; medio: Medio; nombre: string; que: string; modelos: string[] }

const APELLIDOS = ['Arizmendi', 'Beltrán', 'Cordero', 'Duval', 'Echarri', 'Ferrer', 'Galindo', 'Hartmann', 'Iriarte', 'Kessler', 'Lombardi', 'Montalvo', 'Navarro', 'Olmedo', 'Pacheco', 'Quiroga', 'Rosales', 'Santacana', 'Tremblay', 'Urrutia', 'Valverde', 'Winter', 'Zabala'];
const NOMBRES: Record<IdTienda, { delante: string[]; detras: string[]; que: string }> = {
  normal: { delante: ['Autos', 'Motor', 'Automóviles', 'Autocentro', 'Mundo Motor', 'Garaje', 'Ruedas'], detras: [...APELLIDOS, 'La Rotonda', 'Vía Norte', 'El Semáforo', 'Kilómetro Cero', 'Buen Viaje', 'Las Afueras'], que: 'Coches, motos y furgonetas para el día a día' },
  premium: { delante: ['Galería', 'Casa', 'Salón', 'Colección', 'Atelier'], detras: [...APELLIDOS.map((a) => `${a} Prestigio`), 'Gran Turismo', 'Doce Cilindros', 'Cuero y Cromo', 'La Pole', 'Villa Motor', 'Medianoche'], que: 'Alta gama, superdeportivos y clásicos' },
  agua: { delante: ['Náutica', 'Astilleros', 'Marina', 'Barcos'], detras: [...APELLIDOS, 'Marea Alta', 'Punta Clara', 'El Faro', 'Viento del Sur', 'Siete Nudos'], que: 'Embarcaciones nuevas' },
  aire: { delante: ['Aeroventas', 'Alas', 'Hangar', 'Aviación'], detras: [...APELLIDOS, 'Cielo Abierto', 'Pista Dos', 'Altos Vuelos', 'La Manga', 'Nube Nueve'], que: 'Helicópteros y aviones nuevos' },
};
function cifra(texto: string): number { let h = 2166136261; for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h ^ (h >>> 13)) >>> 0; }
/** Nunca se repite de un año al siguiente. */
const turno = <T,>(lista: T[], base: string, anio: number, paso: number): T => lista[(cifra(base) + anio * paso) % lista.length]!;

const esPremium = (v: FichaVehiculo) => (v.tipo === 'coche' ? v.clase === 'Superdeportivos' || v.clase === 'Clásicos' || v.precio >= 48_000 : v.tipo === 'moto' && v.precio >= 14_000);
export const tiendaDe = (v: FichaVehiculo): IdTienda => (v.medio !== 'tierra' ? v.medio : esPremium(v) ? 'premium' : 'normal');

/** De cada clase sale una parte. Cada año entran los siguientes, así que en pocos años han pasado todos. */
const PARTE = 0.4;
function expuestos(id: IdTienda, clave: string, anio: number): string[] {
  const suyos = VEHICULOS.filter((v) => tiendaDe(v) === id && aparecido('vehiculo', v.id, anio)), clases = [...new Set(suyos.map((v) => v.clase))];
  return clases.flatMap((c) => {
    const lista = suyos.filter((v) => v.clase === c).sort((a, b) => cifra(clave + a.id) - cifra(clave + b.id)), n = Math.min(lista.length, Math.max(2, Math.round(lista.length * PARTE)));
    return Array.from({ length: n }, (_, k) => lista[(anio * n + k) % lista.length]!).sort((a, b) => a.precio - b.precio).map((v) => v.id);
  });
}
let ultima: [clave: string, tiendas: Tienda[]] = ['', []];
export function tiendas(semilla: number, ciudadId: string, anio: number): Tienda[] {
  const clave = `${semilla}:${ciudadId}`;
  if (ultima[0] !== `${clave}:${anio}`) {
    ultima = [`${clave}:${anio}`, (['normal', 'premium', 'agua', 'aire'] as const).map((id) => {
      const n = NOMBRES[id];
      return { id, medio: id === 'agua' || id === 'aire' ? id : 'tierra', nombre: `${turno(n.delante, `${clave}${id}d`, anio, 3)} ${turno(n.detras, `${clave}${id}n`, anio, 5)}`, que: n.que, modelos: expuestos(id, clave, anio) };
    })];
  }
  return ultima[1];
}
