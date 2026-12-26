import { ciudadPorId, paisEnAnio, type Ciudad, type Pais } from '../datos/paises';
import { GASTOS } from '../datos/precios';
import { escuelaDelPais, type Escuela } from '../datos/lugares/escuelas';
import { persona } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { porLey } from './legislacion';

/**
 * Lo que cambia según dónde se vive. Los demás sistemas trabajan con importes pensados para España (índice 1)
 * y los pasan por aquí. Las cantidades que ya existen nunca se convierten: solo cambia su símbolo (D-25).
 */
export type Sitio = { paisId: string; ciudadId: string };

export const paisDe = (mundo: Mundo, id = mundo.protagonistaId): Pais => paisEnAnio(persona(mundo, id).paisId, mundo.anio);
export const ciudadDe = (mundo: Mundo, id = mundo.protagonistaId): Ciudad => ciudadPorId(persona(mundo, id).ciudadId);
export const escuelaDe = (mundo: Mundo, id?: string): Escuela => { const p = paisDe(mundo, id); return escuelaDelPais(p.id, p.escuela); };
/** De 0,3 a 1,05: medios, profesorado y tamaño de las clases de la enseñanza pública. */
export const calidadEscolar = (p: Pais) => Math.min(1.05, Math.max(0.3, 0.42 + p.sueldos * 0.45 + p.ayudas * 0.13));
/** Las leyes de siempre del país y lo que haya cambiado desde que empezó la partida. */
export function leyesDe(mundo: Mundo, id?: string): Pais['leyes'] {
  const { id: paisId, leyes } = paisDe(mundo, id);
  return { ...leyes, jubilacion: leyes.jubilacion + porLey(mundo, paisId, 'jubilacion'), bodaIgualitaria: leyes.bodaIgualitaria || porLey(mundo, paisId, 'boda') > 0 };
}

/** Tres cifras significativas: precios que podrían estar en un escaparate. */
export function redondo(n: number): number {
  const paso = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, Math.abs(n)))) - 2);
  return Math.round(n / paso) * paso + 0;
}

/** Donde se gana menos también se consume menos: la cesta diaria baja más deprisa que los precios. */
export const cesta = (p: Pais) => Math.min(p.precios, Math.sqrt(p.precios * p.sueldos));
/** Una ciudad cara encarece casi todo. El centro es 1,25, la media de donde vive la gente. */
export const factorCiudad = (c: Ciudad) => Math.min(1.2, Math.max(0.88, 1 + (c.coste - 1.25) * 0.15));

/** Precio de algo corriente donde vives: ocio, ropa, trámites. */
export const aqui = (mundo: Mundo, n: number, id?: string): number => redondo(n * cesta(paisDe(mundo, id)) * factorCiudad(ciudadDe(mundo, id)));
/** Cantidad equivalente en ingresos: umbrales, ayudas y ahorros. */
export const renta = (mundo: Mundo, n: number, id?: string): number => Math.round(n * paisDe(mundo, id).sueldos);
/** Coches, tecnología y viajes se fabrican o se pagan casi igual en todas partes. */
export const factorMundial = (p: Pais) => p.precios ** 0.6;
export const mundial = (mundo: Mundo, n: number): number => redondo(n * factorMundial(paisDe(mundo)));

/** Alquiler mensual y precio de venta por metro cuadrado de una casa normal. */
export function alquilerMetro(ciudadId: string, anio: number): number {
  const c = ciudadPorId(ciudadId);
  return paisEnAnio(c.paisId, anio).alquiler * c.coste;
}
export function ventaMetro(ciudadId: string, anio: number): number {
  const c = ciudadPorId(ciudadId);
  return c.venta ?? paisEnAnio(c.paisId, anio).venta * c.coste ** 1.15;
}

/** Lo que gasta al mes una persona sola que vive de alquiler, sin lujos. */
export function costeVida(ciudadId: string, anio: number): number {
  const c = ciudadPorId(ciudadId);
  return redondo(((GASTOS.casa + GASTOS.persona) / 12) * cesta(paisEnAnio(c.paisId, anio)) * factorCiudad(c) + alquilerMetro(ciudadId, anio) * 45);
}
/** Lo que cobra al mes alguien con un sueldo corriente. */
export const sueldoHabitual = (ciudadId: string, anio: number) => { const c = ciudadPorId(ciudadId); return redondo((sueldoEn(paisEnAnio(c.paisId, anio), MEDIO) * factorSueldo(c)) / 12); };

/** Los sueldos de las fichas son de España: en cada país cambian la altura y la distancia entre altos y bajos. */
const MEDIO = 24_000;
/** En el juego no hay impuestos (D-51): todo sueldo es ya lo que llega al bolsillo. Aquí se pasa de la cifra de referencia a esa. */
export const loQueLlega = (p: Pais, referencia: number) => { const medio = MEDIO * p.sueldos; return medio * (1 - 0.14 * p.recorte) * (referencia / medio) ** (1 - 0.2 * p.recorte); };
export const sueldoEn = (p: Pais, referencia: number) => loQueLlega(p, MEDIO * p.sueldos * (referencia / MEDIO) ** p.abanico);
/** Donde la vivienda es más cara también se cobra algo más. */
export const factorSueldo = (c: Ciudad) => 1 + (c.coste - 1) * 0.088;

/** Cuánto hay para elegir en una ciudad: trabajo, estudios, gente. 1 es una ciudad de un millón de habitantes. */
export const oportunidades = (c: Ciudad) => Math.min(1.2, 0.55 + Math.log10(Math.max(1, c.poblacion)) * 0.15);
export const describirOportunidades = (c: Ciudad) => { const n = oportunidades(c); return n < 0.75 ? 'Pocas' : n < 0.92 ? 'Algunas' : n < 1.06 ? 'Muchas' : 'Muchísimas'; };
/** Sin universidad cerca, estudiar un grado obliga a pagar una residencia. */
export const tieneUniversidad = (c: Ciudad) => c.poblacion >= 60;

/** Años de más o de menos respecto a la esperanza de vida con la que están ajustados los riesgos. */
export const ajusteVida = (p: Pais) => (p.esperanza - 83) * 0.85;
/** Lo que cura la sanidad de un país respecto a la española. */
export const eficaciaMedica = (p: Pais) => 1 - (0.95 - p.sanidad.calidad) * 0.9;

/** Desde cuándo se puede trabajar, y desde cuándo se llevan cuentas propias. */
export const edadTrabajar = (mundo: Mundo) => leyesDe(mundo).trabajar;
export const edadCuentas = (mundo: Mundo) => Math.min(16, edadTrabajar(mundo));
/** Sueldo español de un puesto, a la altura del país donde vives. */
export const sueldoAqui = (mundo: Mundo, bruto: number) => sueldoEn(paisDe(mundo), bruto);
/** Cesta diaria del país de una ciudad: albañiles, materiales y comunidad de una casa que puede estar en otro sitio. */
export const obra = (ciudadId: string, anio: number) => cesta(paisEnAnio(ciudadPorId(ciudadId).paisId, anio));

/** Edad a la que alguien suele dejar de trabajar. */
export const jubilacionDe = (mundo: Mundo, id?: string) => leyesDe(mundo, id).jubilacion;
/** Parte de la prestación por desempleo española que existe en el país. */
export const subsidio = (p: Pais) => (p.ayudas < 0.3 ? 0 : Math.min(1, 0.5 + p.ayudas / 2));
