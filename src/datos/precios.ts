/**
 * Precios de España en 2026, que son la referencia de todos los demás países (ver sistemas/lugar.ts). El juego no aplica inflación: todo se cuenta siempre en dinero «de hoy».
 * Fuentes: salario mínimo (RD 126/2026), Encuesta de Presupuestos Familiares del INE y precios de alquiler publicados en 2026.
 */
export const SALARIO_MINIMO = 17_094;

export type NivelVida = 'ajustado' | 'normal' | 'holgado';
export const NIVELES_VIDA: Record<NivelVida, { nombre: string; detalle: string; personal: number; tiron: number; casa: number; animo: number }> = {
  ajustado: { nombre: 'Ajustado', detalle: 'Pocas salidas y pocos caprichos.', personal: 0.55, tiron: 0.08, casa: 0.82, animo: -1.5 },
  normal: { nombre: 'Normal', detalle: 'Alguna salida y algún capricho.', personal: 1, tiron: 0.54, casa: 1, animo: 0 },
  holgado: { nombre: 'Holgado', detalle: 'Restaurantes, viajes y pocas renuncias.', personal: 1.9, tiron: 0.65, casa: 1.25, animo: 1.5 },
};

export type TipoVivienda = 'familia' | 'compartido' | 'alquiler' | 'propia' | 'pareja';
export const NOMBRE_VIVIENDA: Record<TipoVivienda, string> = { familia: 'Casa de tu familia', compartido: 'Habitación en piso compartido', alquiler: 'Piso de alquiler', pareja: 'Casa de tu pareja', propia: 'Tu casa' };

/** Gastos anuales de una persona adulta: solo lo que tú eliges con tu nivel de vida. La comida, los recibos y el transporte no se cobran (D-51). Quien gana más también gasta más: `tiron` es la parte de lo que pasa de 14.000 € que se va en vivir mejor. */
export const GASTOS = { personal: 8600, ayudaEnCasa: 2100 };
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
