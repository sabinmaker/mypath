/** Alumnos por aula, contigo incluido, en un país de renta alta: mínimo, máximo y cuántos siguen contigo al pasar a esa etapa. */
export const AULA = {
  infantil: { de: 15, a: 23, siguen: 0 },
  primaria: { de: 19, a: 26, siguen: 0.85 },
  eso: { de: 22, a: 30, siguen: 0.6 },
  bach: { de: 21, a: 32, siguen: 0.45 },
  medio: { de: 15, a: 26, siguen: 0.12 },
  superior: { de: 16, a: 28, siguen: 0.1 },
  grado: { de: 24, a: 36, siguen: 0.06 },
  master: { de: 12, a: 24, siguen: 0.1 },
  doctorado: { de: 4, a: 8, siguen: 0 },
  adultos: { de: 10, a: 19, siguen: 0 },
} as const;
export type Aula = keyof typeof AULA;

/** Donde hay menos medios, las aulas van más llenas; en un pueblo, más vacías. */
export const APRETURA = { rentaBaja: 0.5, alumnos: 1.3, pueblo: 0.6, habitantesPueblo: 12 };
/** De un año a otro alguien se va del centro y llega alguien nuevo. */
export const LLEGA_ALGUIEN = 0.45;
/** Los que siguen en tu clase cuando repites. */
export const SIGUEN_AL_REPETIR = 0.08;

/** Compañeros de equipo con los que trabajas codo con codo. */
export const EQUIPO = { completa: [4, 8], parcial: [3, 6], verano: [2, 5] } as const;
