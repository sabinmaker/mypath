/**
 * Precios de España en 2026, que son la referencia de todos los demás países (ver sistemas/lugar.ts). El juego no aplica inflación: todo se cuenta siempre en dinero «de hoy».
 * Fuentes: salario mínimo (RD 126/2026), Encuesta de Presupuestos Familiares del INE y precios de alquiler publicados en 2026.
 */
export const SALARIO_MINIMO = 17_094;

export type TipoVivienda = 'familia' | 'compartido' | 'alquiler' | 'propia' | 'pareja';
export const NOMBRE_VIVIENDA: Record<TipoVivienda, string> = { familia: 'Casa de tu familia', compartido: 'Habitación en piso compartido', alquiler: 'Piso de alquiler', pareja: 'Casa de tu pareja', propia: 'Tu casa' };

/** Lo que cuesta al año llevar una casa, según cuántas personas adultas viven en ella: unos 500 € al mes cada una, lo que se gasta de media en España sin contar vivienda, vehículos, ropa, viajes ni ocio, que se pagan al hacerlos. No sube por ganar más (D-224). Los hijos y las mascotas van aparte. */
export const GASTOS = { casa: 1800, persona: 6000, ayudaEnCasa: 2100 };
/** Coste anual de un hijo según su edad. Con hermanos se comparte mucho: cada uno cuesta un 20 % menos que el anterior. */
export const costeHijo = (edad: number) => (edad < 3 ? 2900 : edad < 12 ? 2300 : edad < 18 ? 2900 : 3300);
export const INGRESO_MINIMO = 8_800;
/** Referencia de España; en cada país se piden cantidades a la altura de sus sueldos. */
export const IMPORTES_PRESTAMO = [3000, 6000, 12_000, 25_000];
export const INTERES_DESCUBIERTO = 0.12;
/** En cuántos años se puede devolver. */
export const PLAZOS_PRESTAMO = [2, 5, 8, 10];
export const PLAZOS_VEHICULO = [3, 5, 7];
/** Lo que se añade a la deuda por cada año sin pagar. */
export const RECARGO_IMPAGO = 0.05;
/** Confianza de los bancos con la que empieza cualquiera, de 0 a 100. */
export const CREDITO_INICIAL = 50;
