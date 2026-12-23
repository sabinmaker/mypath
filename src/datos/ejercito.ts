import type { Habilidad } from './caracter';
import type { Sector } from './oficios';

/** La vida militar, contada por sus oficios y sus temporadas fuera. Nunca se describe cómo se combate. */
export type Cuerpo = 'tierra' | 'mar' | 'aire';
export const CUERPOS: Record<Cuerpo, { nombre: string; detalle: string; base: string }> = {
  tierra: { nombre: 'Ejército de Tierra', detalle: 'El más numeroso. Muchas especialidades y destinos', base: 'Base' },
  mar: { nombre: 'Marina', detalle: 'Temporadas embarcado y puertos lejanos', base: 'Puerto' },
  aire: { nombre: 'Fuerza Aérea', detalle: 'Mucha técnica y bases con pista', base: 'Base aérea' },
};
export type Escala = 'tropa' | 'oficial';
export const ESCALAS: Record<Escala, { nombre: string; oficio: string; edad: [number, number]; fisico: number; pide: string }> = {
  tropa: { nombre: 'Tropa y suboficiales', oficio: 'militar', edad: [18, 29], fisico: 42, pide: 'La enseñanza obligatoria' },
  oficial: { nombre: 'Oficiales', oficio: 'oficialMilitar', edad: [21, 32], fisico: 38, pide: 'Una carrera universitaria' },
};

/** `civil`: donde sirve fuera lo que se aprende. */
export interface EspecialidadMilitar { id: string; nombre: string; cuerpos: Cuerpo[]; habilidad: Habilidad; civil: Sector }
export const ESPECIALIDADES_MILITARES: EspecialidadMilitar[] = [
  { id: 'sanidad', nombre: 'Sanidad', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'intelecto', civil: 'sanidad' },
  { id: 'logistica', nombre: 'Logística y abastecimiento', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'negocios', civil: 'transporte' },
  { id: 'comunicaciones', nombre: 'Comunicaciones', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'ingenio', civil: 'tecnologia' },
  { id: 'mecanica', nombre: 'Mecánica y mantenimiento', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'manualidades', civil: 'tecnicos' },
  { id: 'obras', nombre: 'Puentes y obras', cuerpos: ['tierra'], habilidad: 'manualidades', civil: 'construccion' },
  { id: 'rescate', nombre: 'Rescate y emergencias', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'deporte', civil: 'seguridad' },
  { id: 'navegacion', nombre: 'Navegación', cuerpos: ['mar'], habilidad: 'intelecto', civil: 'transporte' },
  { id: 'vuelo', nombre: 'Apoyo al vuelo', cuerpos: ['aire'], habilidad: 'intelecto', civil: 'transporte' },
  { id: 'informatica', nombre: 'Seguridad informática', cuerpos: ['tierra', 'mar', 'aire'], habilidad: 'ingenio', civil: 'tecnologia' },
  { id: 'musica', nombre: 'Banda de música', cuerpos: ['tierra', 'mar'], habilidad: 'musica', civil: 'arte' },
];
export const especialidadMilitar = (id: string) => ESPECIALIDADES_MILITARES.find((e) => e.id === id)!;

/** Años en el empleo y formación que hacen falta para el siguiente. */
export const REQUISITOS_ASCENSO: Record<Escala, { anios: number; formacion: number }[]> = {
  tropa: [{ anios: 2, formacion: 30 }, { anios: 3, formacion: 40 }, { anios: 3, formacion: 52 }, { anios: 5, formacion: 64 }, { anios: 5, formacion: 76 }],
  oficial: [{ anios: 3, formacion: 40 }, { anios: 5, formacion: 52 }, { anios: 5, formacion: 62 }, { anios: 5, formacion: 74 }, { anios: 5, formacion: 86 }],
};
export const ANIOS_CONTRATO = 4, PERMANENTE = 12;

export interface Mision { id: string; nombre: string; cuerpos: Cuerpo[]; dureza: 1 | 2 | 3; propuesta: string; vuelta: string[] }
export const MISIONES: Mision[] = [
  { id: 'inundaciones', nombre: 'Ayuda tras unas inundaciones', cuerpos: ['tierra', 'mar', 'aire'], dureza: 1, propuesta: 'Hay unas inundaciones y piden gente para ayudar a los vecinos.', vuelta: ['Has pasado semanas sacando barro de casas ajenas. Una señora te ha dado un bocadillo cada día, sin preguntar.'] },
  { id: 'incendios', nombre: 'Apoyo en los incendios del verano', cuerpos: ['tierra', 'aire'], dureza: 2, propuesta: 'El monte arde y tu unidad sale a ayudar a los bomberos.', vuelta: ['El humo no se te ha ido de la ropa en un mes. El pueblo, en cambio, sigue en su sitio.'] },
  { id: 'humanitaria', nombre: 'Reparto de comida y medicinas', cuerpos: ['tierra', 'mar', 'aire'], dureza: 1, propuesta: 'Tu unidad va a llevar comida y medicinas a otro país durante unos meses.', vuelta: ['Has descargado más cajas de las que se pueden contar. Un niño te ha enseñado a decir «gracias» y luego a jugar a las canicas.'] },
  { id: 'paz', nombre: 'Misión de paz', cuerpos: ['tierra', 'mar', 'aire'], dureza: 3, propuesta: 'Tu unidad sale a una misión de paz en una zona en conflicto.', vuelta: ['Has vuelto de la misión. Contestas que bien cuando te preguntan, y cambias de tema.', 'Meses lejos, muchas guardias y cartas releídas. Has vuelto con menos cosas que decir y más ganas de oír a los demás.'] },
  { id: 'costa', nombre: 'Rescate en el mar', cuerpos: ['mar', 'aire'], dureza: 2, propuesta: 'Piden voluntarios para una temporada de rescates en el mar.', vuelta: ['Habéis traído a tierra a mucha gente. De algunas caras te acuerdas todos los días.'] },
  { id: 'polar', nombre: 'Campaña científica', cuerpos: ['mar'], dureza: 1, propuesta: 'Un barco sale con científicos hacia el frío y necesita tripulación.', vuelta: ['Has visto hielo de todos los colores, que son dos. Los pingüinos no saludan, pero acompañan.'] },
];
export const misionPorId = (id: string) => MISIONES.find((m) => m.id === id)!;
export const MEDALLAS = { servicio: 'Medalla a los años de servicio', solidaria: 'Medalla de ayuda humanitaria', paz: 'Medalla de misión de paz', merito: 'Cruz al mérito' };

export type AccionMilitar = 'entrenar' | 'curso' | 'permiso' | 'companeros';
export const ACCIONES_MILITARES: { id: AccionMilitar; nombre: string; detalle: string; energia: number; fisica?: true; porAnio: number; textos: string[] }[] = [
  { id: 'entrenar', nombre: 'Entrenar', detalle: 'Mejora tu forma física y tu rendimiento', energia: 13, fisica: true, porAnio: 2, textos: ['Has corrido antes del amanecer con una mochila que no era tuya, pero pesaba como si lo fuera.', 'Has bajado tu marca. El instructor ha asentido, que en su idioma es un abrazo.'] },
  { id: 'curso', nombre: 'Hacer un curso', detalle: 'La formación cuenta para ascender', energia: 11, porAnio: 2, textos: ['Has hecho un curso de tu especialidad. Las siglas, a estas alturas, ya las sueñas.', 'Has aprobado un curso con buena nota. Tu expediente ha engordado una página.'] },
  { id: 'permiso', nombre: 'Pedir permiso para ir a casa', detalle: 'Recuperas energía y ves a los tuyos', energia: 0, porAnio: 1, textos: ['Has pasado el permiso en casa. Te han hecho la cama y casi se te saltan las lágrimas: estaba mal hecha.'] },
  { id: 'companeros', nombre: 'Echar una mano a la unidad', detalle: 'Mejora el trato con todos', energia: 6, porAnio: 2, textos: ['Le has cambiado la guardia a {persona}. Ahora te debe una, y lo sabe todo el cuartel.', 'Has ayudado a {persona} con los exámenes del ascenso. Habéis estudiado en las literas, con linterna.'] },
];
