export const ORIENTACIONES = { hombres: 'Los hombres', mujeres: 'Las mujeres', ambos: 'Los hombres y las mujeres' } as const;
export type Orientacion = keyof typeof ORIENTACIONES;

/** Cambiar de nombre: lo que cuesta en euros de 2026 y cada cuántos años se puede. */
export const NOMBRE = { edad: 18, coste: 90, cada: 5 };

export const TATUAJES = {
  golondrina: 'Una golondrina', ola: 'Una ola', luna: 'La luna', brujula: 'Una brújula', rosa: 'Una rosa', ancla: 'Un ancla', dragon: 'Un dragón', arbol: 'Un árbol', montana: 'Unas montañas',
  fecha: 'Una fecha importante', nombre: 'El nombre de alguien', frase: 'Una frase en otro idioma', mascota: 'La cara de un perro', notas: 'Unas notas musicales', geometrico: 'Un dibujo geométrico', calavera: 'Una calavera con flores',
} as const;
export type MotivoTatuaje = keyof typeof TATUAJES;
export const SITIOS = { muneca: 'en la muñeca', brazo: 'en el brazo', hombro: 'en el hombro', espalda: 'en la espalda', tobillo: 'en el tobillo', costado: 'en el costado', pierna: 'en la pierna', cuello: 'en el cuello' } as const;
export type SitioTatuaje = keyof typeof SITIOS;
export const TAMANOS_TATUAJE = { pequeno: { nombre: 'Pequeño', coste: 80 }, mediano: { nombre: 'Mediano', coste: 220 }, grande: { nombre: 'Grande', coste: 700 } } as const;
export type TamanoTatuaje = keyof typeof TAMANOS_TATUAJE;
export const TATUAJE = { edad: 18, energia: 3, porAnio: 2, tope: 14 };
export const BORRAR = { coste: 900, energia: 6 };

export interface Cirugia {
  id: string; nombre: string; detalle: string; coste: number;
  /** Cuánto se nota en la cara y el cuerpo, si sale bien. */
  rasgos?: Record<string, number>;
  peso?: number;
  pelo?: true;
  gracia: number;
  /** De 0 a 1: que no quede como querías. */
  riesgo: number;
  solo?: 'hombre' | 'mujer';
}
export const CIRUGIAS: Cirugia[] = [
  { id: 'narizFina', nombre: 'Nariz más fina', detalle: 'Se estrecha la nariz', coste: 4800, rasgos: { narizAncha: -45, aletas: -35 }, gracia: 9, riesgo: 0.12 },
  { id: 'narizCorta', nombre: 'Nariz más corta', detalle: 'Se acorta y se levanta un poco la punta', coste: 4800, rasgos: { narizLarga: -45, punta: 20 }, gracia: 9, riesgo: 0.12 },
  { id: 'orejas', nombre: 'Orejas más pegadas', detalle: 'La operación más sencilla de todas', coste: 2300, rasgos: { orejas: -60, orejasTam: -15 }, gracia: 6, riesgo: 0.05 },
  { id: 'labios', nombre: 'Labios más gruesos', detalle: 'Un poco más de volumen', coste: 900, rasgos: { labioSuperior: 40, labioInferior: 32 }, gracia: 6, riesgo: 0.14 },
  { id: 'menton', nombre: 'Mentón y mandíbula', detalle: 'Una cara más marcada', coste: 5200, rasgos: { mandibula: 30, menton: 32 }, gracia: 9, riesgo: 0.13 },
  { id: 'pomulos', nombre: 'Pómulos más altos', detalle: 'La cara gana relieve', coste: 3400, rasgos: { pomulos: 42, mejillas: -20 }, gracia: 8, riesgo: 0.13 },
  { id: 'parpados', nombre: 'Párpados', detalle: 'La mirada, más despejada', coste: 2900, rasgos: { parpado: -35, ojos: 16 }, gracia: 8, riesgo: 0.08 },
  { id: 'estirar', nombre: 'Estirar la cara', detalle: 'La piel, más tersa. En el retrato apenas se nota', coste: 8500, rasgos: { mejillas: -14 }, gracia: 15, riesgo: 0.17 },
  { id: 'cuerpo', nombre: 'Quitar grasa del cuerpo', detalle: 'Bajas de talla sin pasar por el gimnasio', coste: 5600, peso: -34, gracia: 12, riesgo: 0.16 },
  { id: 'pelo', nombre: 'Injerto de pelo', detalle: 'Vuelve el pelo que se fue', coste: 3200, pelo: true, gracia: 11, riesgo: 0.07, solo: 'hombre' },
];
export const cirugiaPorId = (id: string): Cirugia => { const x = CIRUGIAS.find((c) => c.id === id); if (!x) throw new Error(`Cirugía desconocida: ${id}`); return x; };
export const CIRUGIA = { edad: 18, hasta: 82, energia: 16, porAnio: 1, muchas: 4, /** Lo que baja si sale mal, por cada punto que habría subido. */ mal: 1.25 };
