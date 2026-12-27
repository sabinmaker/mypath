/** Fertilidad: cuánto cuenta la edad, qué se puede hacer en el hospital y cuánto cuesta. Aquí solo hay datos. */

/** Cuántas veces al año se puede intentar cada cosa con la misma persona. */
export const INTENTOS = 3;
/** Lo que puede pasar en un año entero, repartido entre los intentos. */
export const RIESGO = { con: 0.012, sin: 0.42, buscando: 1 };

export const NIVELES_FERTILIDAD = ['Alta', 'Normal', 'Baja', 'Muy baja'] as [string, string, string, string];

/** Lo que cuenta la edad de un hombre. La de una mujer está en `familias.ts`. */
export const EDAD_PADRE: [hasta: number, cuenta: number][] = [[40, 1], [50, 0.88], [60, 0.65], [75, 0.4], [200, 0.15]];

export const MEJORAS = {
  vida: { nombre: 'Cuidarte unos meses', detalle: 'Dormir, comer bien y dejar lo que no ayuda', coste: 0, sube: 4 },
  tratamiento: { nombre: 'Tratamiento médico', detalle: 'Medicación y seguimiento', coste: 900, sube: 11 },
} as const;
export type Mejora = keyof typeof MEJORAS;
export const TOPE_MEJORA = 26;

export const PRECIOS = { prueba: 140, larga: 220, ovulos: 2900, esperma: 320, operarse: 850, revertir: 3200, donante: 900 };
/** Los años que dura el anticonceptivo de larga duración. */
export const DURA_LARGA = 5;

export const ASISTIDA = {
  inseminacion: { nombre: 'Inseminación', detalle: 'Es más sencilla y más barata', coste: 1100, exito: 0.2 },
  invitro: { nombre: 'Fecundación in vitro', detalle: 'Es más larga, y funciona más veces', coste: 5600, exito: 0.4 },
} as const;
export type Asistida = keyof typeof ASISTIDA;
export const EDAD_ASISTIDA = 50;
