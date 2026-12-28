import type { Atributo, Habilidad } from './caracter';

/** Lo que se puede hacer en el trabajo además de trabajar. */
export type AccionTrabajo = 'consejo' | 'idea' | 'condiciones' | 'equipo' | 'formar' | 'vacaciones' | 'permiso';
export interface FichaAccionTrabajo {
  id: AccionTrabajo; nombre: string; detalle: string; energia: number; coste?: number; porAnio: number;
  /** Con qué se consigue. Sin este dato, sale siempre. */
  prueba?: { de: Atributo | Habilidad; dificultad: number };
  bien: string[]; mal?: string[];
}
export const ACCIONES_TRABAJO: FichaAccionTrabajo[] = [
  { id: 'consejo', nombre: 'Pedir consejo a quien manda', detalle: 'Mejora vuestra relación y tu rendimiento', energia: 0, porAnio: 2, prueba: { de: 'carisma', dificultad: 34 },
    bien: ['{persona} ha dejado el café a medias para explicarte cómo lo haría. Has tomado nota de casi todo.', 'Has preguntado a {persona} qué puedes mejorar. Traía la lista hecha.'], mal: ['{persona} te ha dicho que lo habléis otro día. Nadie ha dicho qué día.'] },
  { id: 'idea', nombre: 'Proponer una mejora', detalle: 'Si convence, ganas prestigio', energia: 6, porAnio: 2, prueba: { de: 'inteligencia', dificultad: 54 },
    bien: ['Tu propuesta se ha aprobado. Ahora la llaman «el sistema nuevo», que es lo más parecido a un homenaje.', 'Has propuesto una forma más sencilla de hacerlo y ha funcionado a la primera.'], mal: ['Tu idea ha quedado apuntada en una pizarra que se borra los viernes.', 'Han dicho que ya se probó una vez. Fue en otra empresa, pero no han querido oír más.'] },
  { id: 'condiciones', nombre: 'Hablar de tu horario', detalle: 'Pedir menos horas o un horario mejor', energia: 0, porAnio: 1, prueba: { de: 'carisma', dificultad: 58 },
    bien: ['Has conseguido un horario mejor. Has salido con luz y no sabías qué hacer con ella.', 'Han aceptado cambiarte el horario. Tu casa te ha mirado como a una visita.'], mal: ['Has pedido otro horario. Te han enseñado un cuadrante con cara de tragedia.'] },
  { id: 'equipo', nombre: 'Salir con el equipo', detalle: 'Mejora el ambiente', energia: 0, coste: 25, porAnio: 2,
    bien: ['Habéis ido a cenar después del trabajo. A las once ya nadie hablaba de trabajo.', 'Habéis jugado a los bolos. {persona} ha resultado ser temible.'] },
  { id: 'formar', nombre: 'Enseñar a tu equipo', detalle: 'Solo si tienes gente a tu cargo', energia: 9, porAnio: 2,
    bien: ['Has dedicado unas tardes a enseñar a {persona}. Ya hace dos cosas mejor que tú, y te ha gustado.', 'Has repartido mejor el trabajo. El equipo te ha traído pasteles, que es lo más parecido a una nota alta.'] },
  { id: 'vacaciones', nombre: 'Pedir tus vacaciones', detalle: 'Recuperas energía y baja el estrés', energia: 0, porAnio: 1,
    bien: ['Has cogido tus vacaciones. El tercer día has dejado de mirar el correo; el cuarto, también.', 'Dos semanas sin reuniones. Has recordado cómo te llamas.'], mal: ['Te han pedido que muevas las vacaciones a noviembre. Has visto llover desde un sitio distinto.'] },
  { id: 'permiso', nombre: 'Pedir unos días de permiso', detalle: 'Para tus asuntos o tu familia', energia: 0, porAnio: 1,
    bien: ['Te han dado los días. Has arreglado papeles, has visto a los tuyos y te ha sobrado una tarde.'], mal: ['Te han dicho que ahora no es buen momento. Llevan diciéndolo desde que llegaste.'] },
];
export const accionTrabajoPorId = (id: AccionTrabajo) => ACCIONES_TRABAJO.find((a) => a.id === id)!;

/** Por qué te quieren en otra empresa. */
export type MotivoExterno = 'sueldo' | 'puesto' | 'horario' | 'estabilidad' | 'proyeccion' | 'traslado';
export const EXTERNAS: Record<MotivoExterno, { peso: number; gancho: string; sueldo: [number, number] }> = {
  sueldo: { peso: 3, gancho: 'Pagan más por hacer lo mismo', sueldo: [1.06, 1.17] },
  puesto: { peso: 2, gancho: 'Tendrías más responsabilidad', sueldo: [1.02, 1.12] },
  horario: { peso: 1.6, gancho: 'El horario es mucho mejor', sueldo: [0.96, 1.03] },
  estabilidad: { peso: 1.4, gancho: 'Es una empresa sólida, con contrato indefinido desde el primer día', sueldo: [0.99, 1.07] },
  proyeccion: { peso: 1.4, gancho: 'Pagan menos, pero aprenderías mucho y subirías antes', sueldo: [0.84, 0.94] },
  traslado: { peso: 1.2, gancho: 'Tendrías que mudarte', sueldo: [1.08, 1.22] },
};

export const PREMIOS = ['el premio a la mejor trayectoria del sector', 'el reconocimiento de tu gremio', 'el premio al mejor profesional del año', 'una mención especial en el congreso del sector'];
export const describirPrestigio = (n: number) => (n >= 78 ? 'De referencia' : n >= 58 ? 'Muy conocido' : n >= 38 ? 'Reconocido' : n >= 18 ? 'Empieza a sonar' : 'Aún por hacer');
