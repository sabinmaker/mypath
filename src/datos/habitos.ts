import type { Factor } from './enfermedades';

export type Habito = 'ejercicio' | 'comida' | 'sueno' | 'higiene';
/** 0 es lo peor; 2, lo más sano. */
export type Grado = 0 | 1 | 2;

export const HABITOS: Record<Habito, { nombre: string; factor: Factor; grados: { nombre: string; detalle: string; salud: number; animo: number; coste: number }[] }> = {
  ejercicio: {
    nombre: 'Ejercicio', factor: 'sedentario',
    grados: [
      { nombre: 'Nada', detalle: 'Del sofá a la nevera y de la nevera al sofá.', salud: -5, animo: -1, coste: 0 },
      { nombre: 'Algo', detalle: 'Te mueves varias veces por semana.', salud: 0, animo: 0, coste: 0 },
      { nombre: 'Mucho', detalle: 'Entrenas en serio. Ocupa un hueco de tu tiempo libre.', salud: 5, animo: 1, coste: 250 },
    ],
  },
  comida: {
    nombre: 'Alimentación', factor: 'comida',
    grados: [
      { nombre: 'Cualquier cosa', detalle: 'Rápida, barata y muy rica. Tu cuerpo lleva la cuenta.', salud: -5, animo: 0.5, coste: -200 },
      { nombre: 'Normal', detalle: 'De todo un poco.', salud: 0, animo: 0, coste: 0 },
      { nombre: 'Sana', detalle: 'Fruta, verdura y cocina casera. Sale algo más cara.', salud: 4, animo: 0, coste: 450 },
    ],
  },
  sueno: {
    nombre: 'Sueño', factor: 'sueno',
    grados: [
      { nombre: 'Poco', detalle: 'Ganas un hueco de tiempo libre a costa de tu salud.', salud: -5, animo: -2, coste: 0 },
      { nombre: 'Normal', detalle: 'Unas siete horas, con alguna noche mala.', salud: 0, animo: 0, coste: 0 },
      { nombre: 'Bien', detalle: 'Ocho horas sagradas. Pierdes alguna noche de fiesta.', salud: 2, animo: 0.5, coste: 0 },
    ],
  },
  higiene: {
    nombre: 'Higiene', factor: 'higiene',
    grados: [
      { nombre: 'Descuidada', detalle: 'La ropa aguanta un día más. Y otro. Los resfriados, también.', salud: -2, animo: -1, coste: -40 },
      { nombre: 'Normal', detalle: 'Ducha, dientes y sábanas limpias cuando toca.', salud: 0, animo: 0, coste: 0 },
      { nombre: 'Cuidada', detalle: 'Dentista cada año y manos limpias siempre. Te contagias menos.', salud: 1, animo: 0, coste: 110 },
    ],
  },
};

export type Adiccion = 'tabaco' | 'alcohol' | 'apuestas' | 'pastillas' | 'pantallas' | 'compras';

export const ADICCIONES: Record<Adiccion, { nombre: string; con: string; detalle: string; dejar: string; salud: number; animo: number; coste: number }> = {
  tabaco: { nombre: 'Tabaco', con: 'el tabaco', detalle: 'Fumas', dejar: 'Dejar de fumar', salud: -9, animo: 0, coste: 1900 },
  alcohol: { nombre: 'Alcohol', con: 'el alcohol', detalle: 'Bebes demasiado', dejar: 'Dejar de beber', salud: -11, animo: -5, coste: 1700 },
  apuestas: { nombre: 'Apuestas', con: 'las apuestas', detalle: 'Apuestas dinero', dejar: 'Dejar de apostar', salud: 0, animo: -7, coste: 5500 },
  pastillas: { nombre: 'Tranquilizantes', con: 'las pastillas', detalle: 'Dependes de las pastillas', dejar: 'Dejar las pastillas', salud: -6, animo: -4, coste: 250 },
  compras: { nombre: 'Compras', con: 'las compras', detalle: 'Compras cosas que no llegas a abrir', dejar: 'Dejar de comprar', salud: 0, animo: -4, coste: 3200 },
  pantallas: { nombre: 'Pantallas', con: 'las pantallas', detalle: 'Vives pegad[o|a] al móvil', dejar: 'Soltar el móvil', salud: -3, animo: -4, coste: 0 },
};
