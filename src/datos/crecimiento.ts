/** Cómo suben y bajan los atributos con lo que haces. Todo lo que se puede ajustar está aquí. */
import type { Atributo } from './caracter';

type Suben = Partial<Record<Atributo, number>>;
/** Cuánto se puede pasar de lo que uno traía al nacer. La constancia se entrena casi sin límite; la inteligencia, solo hasta cierto punto. */
export const ALCANCE: Record<Atributo, number> = { inteligencia: 24, carisma: 32, disciplina: 100, creatividad: 32, fisico: 40, social: 38 };
/** Por muy alto que se nazca, solo trabajándolo no se pasa de aquí. */
export const TECHO: Record<Atributo, number> = { inteligencia: 96, carisma: 97, disciplina: 100, creatividad: 97, fisico: 100, social: 97 };
/** Lo deprisa que se nota lo que haces. */
export const RITMO: Record<Atributo, number> = { inteligencia: 1.6, carisma: 1.5, disciplina: 1.8, creatividad: 1.5, fisico: 1.1, social: 1.4 };
/** Lo que se pierde al año, por encima de lo tuyo, si llevas dos años sin trabajarlo. */
export const DESUSO: Record<Atributo, number> = { inteligencia: 0.15, carisma: 0.4, disciplina: 0.9, creatividad: 0.4, fisico: 0, social: 0.4 };

/** Lo que deja un curso entero según lo que te esfuerces. */
export const DE_ESTUDIAR: Record<'poco' | 'normal' | 'mucho', Suben> = {
  poco: { inteligencia: 0.05, disciplina: -0.7 }, normal: { inteligencia: 0.25, disciplina: 0.15 }, mucho: { inteligencia: 1.1, disciplina: 1.3 },
};
/** Un año de trabajo, además de lo propio del oficio. */
export const DE_TRABAJAR: Record<'poco' | 'normal' | 'mucho', number> = { poco: -0.5, normal: 0.2, mucho: 1 };
export const DE_OFICIO = 0.35;
/** Un año haciendo ejercicio a menudo, o sin moverte. */
export const DE_EJERCICIO: Suben[] = [{ disciplina: -0.2 }, {}, { disciplina: 0.7, fisico: 0.8 }];

/** Lo que mejora cada actividad que no lo dice en su propia ficha. Manda la clave entera; si no está, su principio. */
export const DE_ACTIVIDAD: Record<string, Suben> = {
  'descansar:meditar': { disciplina: 0.3 }, 'cuidado:escribir': { creatividad: 0.4 }, 'cuidado:naturaleza': { fisico: 0.4 }, 'cuidado:terapia': { social: 0.4, disciplina: 0.4 }, 'cuidado:hablar': { social: 0.3 },
  'mascota:pasear': { fisico: 0.4, disciplina: 0.4 }, 'mascota:jugar': { fisico: 0.15 },
  'curso:idioma': { inteligencia: 0.6, disciplina: 0.3, social: 0.2 }, 'curso:': { inteligencia: 0.35, disciplina: 0.4 },
  'autonomo:clientes': { carisma: 0.5, disciplina: 0.3 }, 'autonomo:encargo': { disciplina: 0.6 },
  'trabajo:idea': { creatividad: 0.6 }, 'trabajo:formar': { social: 0.5, carisma: 0.3 }, 'trabajo:equipo': { social: 0.5 }, 'trabajo:consejo': { inteligencia: 0.2, disciplina: 0.3 }, 'trabajo:vacaciones': {}, 'trabajo:': { disciplina: 0.3 },
  proyecto: { disciplina: 0.7, creatividad: 0.4 }, entrevista: { carisma: 0.3 }, acceso: { disciplina: 0.5 }, cita: { carisma: 0.3 },
  'plan:concierto': { creatividad: 0.2 }, 'plan:cine': { creatividad: 0.15 }, 'plan:monologos': { carisma: 0.2 }, 'plan:reunion': { social: 0.3 }, 'plan:cumple': { social: 0.3 }, 'plan:bar': { social: 0.2 }, 'plan:discoteca': { social: 0.2 },
  'redes:colaborar': { social: 0.4 },
};
export const deActividad = (clave: string): Suben => DE_ACTIVIDAD[clave] ?? DE_ACTIVIDAD[clave.slice(0, clave.indexOf(':') + 1)] ?? {};

/** Lo que gasta energía y no figura como actividad: cuenta en el momento de hacerlo. Aquí no se repite nada de la lista de arriba. */
export const DE_GESTION: Record<string, Suben> = {
  'vecino:presentarte': { social: 0.4 }, 'vecino:favor': { social: 0.4, disciplina: 0.2 }, 'vecino:invitar': { social: 0.5, carisma: 0.2 }, 'vecino:quejarte': { carisma: 0.1 },
  'prision:ayudar': { social: 0.5, disciplina: 0.3 }, 'prision:respeto': { carisma: 0.4 }, 'prision:paces': { social: 0.5 }, 'prision:recurso': { inteligencia: 0.3, disciplina: 0.4 }, 'prision:visita': { social: 0.2 },
  examen: { disciplina: 0.6, inteligencia: 0.2 }, rehabilitacion: { disciplina: 0.6, fisico: 0.5 }, concurso: { carisma: 0.5 }, 'realeza:gala': { carisma: 0.3, social: 0.3 }, politica: { disciplina: 0.2 },
};
export const deGestion = (clave: string): Suben | undefined => { const [a, b] = clave.split(':'); return DE_GESTION[`${a}:${b}`] ?? DE_GESTION[a!]; };
