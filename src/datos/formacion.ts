import type { Atributo, Habilidad } from './caracter';
import type { Sector } from './oficios';
import type { Campo } from './titulos';

/** Lo que puedes hacer por tus estudios durante el año. */
export interface AccionEstudio {
  id: string;
  nombre: string;
  detalle: string;
  edad: [min: number, max: number];
  energia: number;
  /** En precios de España. */
  coste: number;
  /** Décimas que suma a la nota del curso. */
  puntos: number;
  porAnio: number;
  estres?: number;
  animo?: number;
  atributos?: Partial<Record<Atributo, number>>;
  habilidad?: [Habilidad, number];
  /** Solo en el colegio y el instituto, o solo donde hay exámenes de verdad. */
  solo?: 'escolar' | 'examenes';
  /** Con quién se hace. */
  con?: 'profesor' | 'clase';
  /** Nota media que piden. */
  media?: number;
  textos: string[];
}
export const ACCIONES_ESTUDIO: AccionEstudio[] = [
  { id: 'repasar', nombre: 'Estudiar por tu cuenta', detalle: 'Repasar lo que peor llevas', edad: [7, 120], energia: 6, coste: 0, puntos: 0.25, porAnio: 2, atributos: { inteligencia: 0.4, disciplina: 0.6 }, textos: ['Has repasado los temas que ibas dejando para luego. Resulta que «luego» era hoy.', 'Has pasado varias tardes con los apuntes. Los márgenes ya no tienen sitio.', 'Has entendido por fin algo que llevabas meses fingiendo entender.'] },
  { id: 'deberes', nombre: 'Llevar los deberes al día', detalle: 'Cuesta poco y crea costumbre', edad: [6, 19], energia: 4, coste: 0, puntos: 0.15, porAnio: 2, solo: 'escolar', atributos: { inteligencia: 0.15, disciplina: 0.6 }, textos: ['Has hecho los deberes antes de cenar. En casa sospechan algo.', 'Llevas los deberes al día. El perro se ha quedado sin excusas que comerse.'] },
  { id: 'biblioteca', nombre: 'Ir a la biblioteca', detalle: 'Silencio, libros y menos distracciones', edad: [9, 120], energia: 5, coste: 0, puntos: 0.2, porAnio: 2, estres: -2, atributos: { inteligencia: 0.45, disciplina: 0.2 }, textos: ['Has cogido sitio junto a la ventana de la biblioteca. Cunde el doble.', 'Has ido a la biblioteca a por un libro y has vuelto con cuatro.'] },
  { id: 'grupo', nombre: 'Estudiar en grupo', detalle: 'Con gente de tu clase', edad: [10, 120], energia: 5, coste: 0, puntos: 0.18, porAnio: 2, animo: 1.5, con: 'clase', atributos: { inteligencia: 0.2, carisma: 0.3 }, textos: ['Has quedado para estudiar con {persona}. La primera hora ha sido de charla; la segunda, de verdad.', 'Has estudiado con {persona}. Explicarle un tema te ha servido más que leerlo.'] },
  { id: 'clases', nombre: 'Clases particulares', detalle: 'Alguien que te explica solo a ti', edad: [6, 120], energia: 5, coste: 320, puntos: 0.45, porAnio: 1, atributos: { inteligencia: 0.6, disciplina: 0.2 }, textos: ['Unos meses de clases particulares y lo que era un muro ahora es un escalón.', 'En clases particulares has preguntado todo lo que no te atrevías a preguntar delante de los demás.'] },
  { id: 'tutoria', nombre: 'Pedir una tutoría', detalle: 'Hablar con quien te da clase', edad: [8, 120], energia: 2, coste: 0, puntos: 0.14, porAnio: 1, con: 'profesor', estres: -1, atributos: { inteligencia: 0.2, carisma: 0.2 }, textos: ['Has hablado con {persona} de cómo vas. Has salido con un plan y menos nudo en el estómago.', '{persona} te ha dedicado media hora y te ha dicho qué mirar primero.'] },
  { id: 'examenes', nombre: 'Preparar los exámenes a fondo', detalle: 'Mejores notas a cambio de nervios', edad: [11, 120], energia: 9, coste: 0, puntos: 0.4, porAnio: 1, estres: 5, animo: -1, solo: 'examenes', atributos: { inteligencia: 0.45, disciplina: 0.8 }, textos: ['Has preparado los exámenes con un calendario de colores. Lo has cumplido casi todo.', 'Semanas de exámenes: café, resúmenes y una lámpara encendida hasta tarde.'] },
  { id: 'extraescolar', nombre: 'Actividad extraescolar', detalle: 'Teatro, robótica, coro o deporte en el centro', edad: [6, 18], energia: 7, coste: 110, puntos: 0.05, porAnio: 1, animo: 3, solo: 'escolar', atributos: { carisma: 0.6, creatividad: 0.6, disciplina: 0.3 }, textos: ['Te has apuntado al grupo de teatro del centro. Has hecho de árbol, pero un árbol con presencia.', 'Has pasado las tardes del martes en el taller de robótica. El robot anda; hacia atrás, pero anda.', 'Has entrado en el equipo del centro. Lo mejor son los viajes en furgoneta.'] },
  { id: 'competicion', nombre: 'Competición académica', detalle: 'Olimpiadas y concursos. Un buen puesto se reconoce', edad: [10, 26], energia: 8, coste: 0, puntos: 0.05, porAnio: 1, media: 7, estres: 2, atributos: { inteligencia: 0.9, disciplina: 0.4 }, textos: [] },
];
export const accionEstudioPorId = (id: string): AccionEstudio => {
  const a = ACCIONES_ESTUDIO.find((x) => x.id === id);
  if (!a) throw new Error(`Acción de estudio desconocida: ${id}`);
  return a;
};
/** Hasta dónde puede subir la nota lo que hagas aparte. */
export const TOPE_REFUERZO = 1.2;
export const COMPETICIONES = ['Olimpiada de matemáticas', 'Olimpiada de física', 'Olimpiada de historia', 'Concurso de ortografía', 'Concurso de robótica', 'Concurso de ciencias', 'Torneo de debate', 'Concurso de cultura general'];
export type PuestoAcademico = 'oro' | 'plata' | 'bronce' | 'semifinal' | 'segunda' | 'primera';
/** Hasta dónde se llega en una competición académica, y lo que se siente. */
export const COMPETICION: Record<PuestoAcademico, { titulo: string; puesto: string; felicidad: number; textos: string[] }> = {
  oro: { titulo: '¡Has ganado la competición académica!', puesto: 'Primer puesto', felicidad: 0, textos: ['Has quedado en primer lugar. Tu nombre sale mal escrito en el diploma, pero es tuyo.', 'Has ganado la final. En el centro han colgado tu foto junto al reloj.'] },
  plata: { titulo: 'Has llegado a la final', puesto: 'Segundo puesto', felicidad: 4, textos: ['Has perdido la final por una sola pregunta. Aún te despiertas sabiendo la respuesta.', 'Has quedado en segundo lugar. La medalla de plata pesa igual que la otra, ya lo has comprobado.'] },
  bronce: { titulo: 'Has quedado en tercer lugar', puesto: 'Tercer puesto', felicidad: 2.5, textos: ['Has ganado el duelo por el tercer puesto y te llevas una medalla de bronce.', 'Has subido al podio, al escalón más bajo. Desde ahí también se ve bien.'] },
  semifinal: { titulo: 'Has caído en la semifinal', puesto: 'Semifinales', felicidad: 0.5, textos: ['Has llegado mucho más lejos de lo que esperabas, hasta que ha salido el único tema que no habías mirado.', 'Te has quedado a un paso de la final. Te han dado un diploma y muchas palmadas en la espalda.'] },
  segunda: { titulo: 'Te han eliminado en la segunda ronda', puesto: 'Segunda ronda', felicidad: 0, textos: ['Has pasado la primera ronda con soltura. La segunda ya era otra cosa.', 'No has ganado, pero has conocido a gente tan rara como tú.'] },
  primera: { titulo: 'Has perdido en la primera ronda', puesto: 'Primera ronda', felicidad: -1.5, textos: ['Has fallado la segunda pregunta por contestar antes de que terminaran de leerla.', 'Te ha tocado contra quien ganó el año pasado. Ha durado poco.'] },
};

/** Cursos cortos, a cualquier edad y sin dejar lo que estés haciendo. */
export interface CursoCorto {
  id: string;
  nombre: string;
  energia: number;
  coste: number;
  /** Donde te lo valoran al buscar trabajo. */
  sectores: Sector[];
  habilidad?: [Habilidad, number];
  atributos?: Partial<Record<Atributo, number>>;
}
export const CURSOS_CORTOS: CursoCorto[] = [
  { id: 'auxilios', nombre: 'Primeros auxilios', energia: 7, coste: 90, sectores: ['cuidados', 'educacion', 'sanidad', 'servicios', 'deporte'] },
  { id: 'ofimatica', nombre: 'Informática y ofimática', energia: 8, coste: 140, sectores: ['oficina', 'finanzas', 'comercio', 'derecho'], atributos: { inteligencia: 0.4 } },
  { id: 'programacion', nombre: 'Programación desde cero', energia: 13, coste: 390, sectores: ['tecnologia', 'ciencia', 'finanzas', 'ingenieria'], habilidad: ['ingenio', 6] },
  { id: 'marketing', nombre: 'Marketing y redes', energia: 9, coste: 220, sectores: ['comunicacion', 'comercio'], habilidad: ['negocios', 5] },
  { id: 'contabilidad', nombre: 'Contabilidad básica', energia: 9, coste: 210, sectores: ['oficina', 'finanzas', 'comercio'], habilidad: ['negocios', 5] },
  { id: 'atencion', nombre: 'Atención al público', energia: 6, coste: 80, sectores: ['comercio', 'hosteleria', 'turismo', 'servicios'], habilidad: ['social', 5] },
  { id: 'alimentos', nombre: 'Cocina y manipulación de alimentos', energia: 7, coste: 120, sectores: ['hosteleria', 'comercio'], habilidad: ['cocina', 7] },
  { id: 'carretilla', nombre: 'Manejo de carretillas y almacén', energia: 7, coste: 190, sectores: ['transporte', 'industria'] },
  { id: 'prevencion', nombre: 'Prevención de riesgos', energia: 7, coste: 160, sectores: ['construccion', 'industria', 'transporte', 'tecnicos'] },
  { id: 'dependencia', nombre: 'Cuidado de personas mayores', energia: 9, coste: 180, sectores: ['cuidados', 'sanidad'], habilidad: ['social', 4] },
  { id: 'bricolaje', nombre: 'Reparaciones y mantenimiento', energia: 9, coste: 170, sectores: ['construccion', 'industria', 'campo', 'tecnicos'], habilidad: ['manualidades', 7] },
  { id: 'oratoria', nombre: 'Hablar en público', energia: 7, coste: 190, sectores: ['derecho', 'educacion', 'comunicacion'], atributos: { carisma: 1.5 } },
  { id: 'equipos', nombre: 'Dirección de equipos', energia: 9, coste: 340, sectores: ['oficina', 'industria', 'hosteleria', 'tecnologia', 'turismo', 'ingenieria'], habilidad: ['liderazgo', 7] },
  { id: 'dibujoDigital', nombre: 'Fotografía y diseño digital', energia: 9, coste: 240, sectores: ['comunicacion', 'tecnologia', 'arte'], habilidad: ['dibujo', 7] },
  { id: 'escritura', nombre: 'Taller de escritura', energia: 7, coste: 150, sectores: ['comunicacion', 'educacion', 'arte'], habilidad: ['escritura', 7] },
];
export const cursoCortoPorId = (id: string): CursoCorto => {
  const c = CURSOS_CORTOS.find((x) => x.id === id);
  if (!c) throw new Error(`Curso desconocido: ${id}`);
  return c;
};
export const CURSO_IDIOMA = { energia: 11, coste: 260, puntos: 6 };

/** Lo que se te tiene que dar bien en cada rama, además del estudio en general. */
export const DON_DEL_CAMPO: Record<Campo, Habilidad> = {
  salud: 'intelecto', educacion: 'social', derecho: 'escritura', empresa: 'negocios', ingenieria: 'ingenio', informatica: 'ingenio', ciencias: 'intelecto', letras: 'escritura',
  comunicacion: 'escritura', arte: 'dibujo', social: 'social', oficios: 'manualidades', hosteleria: 'cocina', imagen: 'manualidades', deporte: 'deporte',
};
export const CAMPOS_CREATIVOS: Campo[] = ['arte', 'comunicacion', 'letras', 'imagen', 'hosteleria'];

/** Las ramas entre las que se elige al final de una carrera, y los sectores que las buscan. */
export interface Especialidad { id: string; nombre: string; sectores: Sector[]; habilidad: Habilidad }
const x = (id: string, nombre: string, habilidad: Habilidad, ...sectores: Sector[]): Especialidad => ({ id, nombre, habilidad, sectores });
export const ESPECIALIDADES: Partial<Record<Campo, [Especialidad, Especialidad, Especialidad]>> = {
  salud: [x('clinica', 'Atención clínica', 'social', 'sanidad'), x('investigacion', 'Investigación biomédica', 'intelecto', 'ciencia', 'educacion'), x('comunitaria', 'Salud comunitaria', 'liderazgo', 'sanidad', 'cuidados', 'publico')],
  educacion: [x('especial', 'Educación especial', 'social', 'educacion', 'cuidados'), x('idiomas', 'Lenguas extranjeras', 'escritura', 'educacion', 'comunicacion'), x('innovacion', 'Innovación educativa', 'ingenio', 'educacion', 'tecnologia')],
  derecho: [x('penal', 'Derecho penal', 'escritura', 'derecho', 'publico'), x('mercantil', 'Derecho mercantil', 'negocios', 'derecho', 'finanzas', 'oficina'), x('laboral', 'Derecho laboral', 'social', 'derecho', 'oficina')],
  empresa: [x('finanzas', 'Finanzas', 'intelecto', 'finanzas', 'oficina'), x('comercial', 'Dirección comercial', 'negocios', 'comercio', 'comunicacion'), x('personas', 'Gestión de personas', 'liderazgo', 'oficina', 'hosteleria')],
  ingenieria: [x('energia', 'Energía y sostenibilidad', 'ingenio', 'ingenieria', 'industria', 'construccion'), x('proyectos', 'Dirección de proyectos', 'liderazgo', 'ingenieria', 'construccion', 'industria', 'oficina'), x('automatica', 'Automatización', 'intelecto', 'ingenieria', 'industria', 'tecnologia')],
  informatica: [x('ia', 'Inteligencia artificial', 'intelecto', 'tecnologia', 'ciencia'), x('seguridad', 'Seguridad informática', 'ingenio', 'tecnologia', 'finanzas'), x('producto', 'Diseño de aplicaciones', 'dibujo', 'tecnologia', 'comunicacion')],
  ciencias: [x('laboratorio', 'Laboratorio', 'intelecto', 'ciencia', 'industria'), x('datos', 'Análisis de datos', 'ingenio', 'tecnologia', 'finanzas'), x('divulgacion', 'Divulgación y enseñanza', 'social', 'educacion', 'comunicacion')],
  letras: [x('edicion', 'Edición', 'escritura', 'comunicacion'), x('ensenanza', 'Enseñanza', 'social', 'educacion', 'publico'), x('patrimonio', 'Patrimonio cultural', 'intelecto', 'comunicacion', 'turismo', 'ciencia')],
  comunicacion: [x('digital', 'Medios digitales', 'ingenio', 'comunicacion', 'tecnologia'), x('corporativa', 'Comunicación de empresas', 'negocios', 'comunicacion', 'oficina'), x('reportaje', 'Reportaje', 'escritura', 'comunicacion')],
  arte: [x('ilustracion', 'Ilustración', 'dibujo', 'comunicacion', 'arte'), x('audiovisual', 'Creación audiovisual', 'teatro', 'arte', 'comunicacion', 'tecnologia'), x('interiores', 'Diseño de espacios', 'manualidades', 'construccion', 'comercio')],
  social: [x('clinico', 'Intervención con personas', 'social', 'sanidad', 'cuidados'), x('organizaciones', 'Organizaciones', 'liderazgo', 'oficina'), x('comunidad', 'Trabajo comunitario', 'social', 'cuidados', 'publico')],
  hosteleria: [x('eventos', 'Organización de eventos', 'liderazgo', 'turismo', 'hosteleria', 'comunicacion'), x('hoteles', 'Dirección de hoteles', 'negocios', 'turismo', 'hosteleria'), x('gastronomia', 'Gastronomía', 'cocina', 'hosteleria')],
  deporte: [x('rendimiento', 'Alto rendimiento', 'deporte', 'deporte'), x('ensenanza', 'Enseñanza del deporte', 'social', 'educacion', 'publico'), x('salud', 'Ejercicio y salud', 'intelecto', 'sanidad', 'cuidados')],
};
export const especialidadDe = (campo: Campo, id: string): Especialidad | undefined => ESPECIALIDADES[campo]?.find((e) => e.id === id);
