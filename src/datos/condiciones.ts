import type { Oficio, Sector, Turno } from './oficios';

/** Lo que acompaña al sueldo: horario, horas, estabilidad y ventajas. Todo se ajusta aquí. */
export const TURNOS: Record<Turno, { nombre: string; detalle: string; energia: number; animo: number; /** Lo bien que se lleva con cuidar de niños. */ familia: number }> = {
  dia: { nombre: 'De día', detalle: 'De lunes a viernes, por la mañana y parte de la tarde', energia: 0, animo: 0, familia: 0 },
  partida: { nombre: 'Jornada partida', detalle: 'Mañana y tarde, con un hueco al mediodía', energia: -1, animo: -3, familia: -1 },
  turnos: { nombre: 'A turnos', detalle: 'Unas semanas de mañana, otras de tarde y otras de noche', energia: -3, animo: -4, familia: -2 },
  noches: { nombre: 'De noche', detalle: 'Se trabaja mientras los demás duermen', energia: -5, animo: -7, familia: -2 },
  fines: { nombre: 'Fines de semana', detalle: 'Se libra entre semana', energia: -1, animo: -3, familia: -2 },
  flexible: { nombre: 'Horario flexible', detalle: 'Entras y sales cuando te viene mejor', energia: 2, animo: 5, familia: 2 },
};

/** Lo habitual en cada sector. `horas` son las de España; `firme`, lo seguro que es el puesto, de 0 a 100. */
export const SECTOR: Record<Sector, { turno: Turno; horas: number; firme: number; gusto: number }> = {
  comercio: { turno: 'partida', horas: 40, firme: 58, gusto: 0 }, hosteleria: { turno: 'fines', horas: 41, firme: 48, gusto: 0 }, turismo: { turno: 'fines', horas: 40, firme: 48, gusto: 0 },
  oficina: { turno: 'dia', horas: 40, firme: 62, gusto: 0 }, finanzas: { turno: 'dia', horas: 40, firme: 66, gusto: 0 }, sanidad: { turno: 'dia', horas: 38, firme: 74, gusto: 1 },
  cuidados: { turno: 'dia', horas: 39, firme: 64, gusto: 1 }, educacion: { turno: 'dia', horas: 37, firme: 68, gusto: 1 }, ingenieria: { turno: 'dia', horas: 40, firme: 66, gusto: 1 },
  tecnologia: { turno: 'dia', horas: 40, firme: 60, gusto: 1 }, industria: { turno: 'dia', horas: 40, firme: 62, gusto: 0 }, construccion: { turno: 'dia', horas: 40, firme: 46, gusto: 0 },
  tecnicos: { turno: 'dia', horas: 40, firme: 64, gusto: 1 }, transporte: { turno: 'dia', horas: 41, firme: 60, gusto: 0 }, comunicacion: { turno: 'dia', horas: 40, firme: 50, gusto: 1 },
  arte: { turno: 'fines', horas: 36, firme: 34, gusto: 2 }, derecho: { turno: 'dia', horas: 41, firme: 64, gusto: 0 }, ciencia: { turno: 'dia', horas: 38, firme: 58, gusto: 1 },
  deporte: { turno: 'partida', horas: 38, firme: 46, gusto: 2 }, campo: { turno: 'dia', horas: 43, firme: 50, gusto: 0 }, seguridad: { turno: 'turnos', horas: 40, firme: 60, gusto: 0 },
  publico: { turno: 'dia', horas: 37.5, firme: 100, gusto: 0 }, servicios: { turno: 'dia', horas: 39, firme: 54, gusto: 0 },
  ejercito: { turno: 'turnos', horas: 40, firme: 92, gusto: 1 }, politica: { turno: 'fines', horas: 48, firme: 40, gusto: 1 },
};
export const turnoDe = (o: Oficio): Turno => o.turno ?? SECTOR[o.sector].turno;
export const gustoDe = (o: Oficio): number => o.gusto ?? SECTOR[o.sector].gusto;
export const firmezaDe = (o: Oficio): number => (o.oposicion ? 100 : SECTOR[o.sector].firme);

/** Años en el oficio que piden para entrar directamente en cada escalón. */
export const ANIOS_ESCALON = [0, 3, 8, 13, 18, 23];
/** Lo que carga sobre tus hombros, de 0 a 100. */
export function responsabilidadDe(o: Oficio, puesto: number): number {
  const base = { sin: 12, eso: 16, bach: 24, medio: 24, superior: 30, grado: 40, master: 46, doctorado: 44 }[o.nivel];
  return Math.min(100, Math.round(base + o.estres * 6 + (puesto / Math.max(2, o.puestos.length - 1)) * 42));
}

export type Ventaja = 'seguro' | 'transporte' | 'comida' | 'casa' | 'cursos' | 'guarderia' | 'objetivos' | 'remoto';
/** Además del sueldo. `dinero` es lo que ahorra o añade al año, en euros de España. */
export const VENTAJAS: Record<Ventaja, { nombre: string; detalle: string; dinero: number; peso: number }> = {
  seguro: { nombre: 'Seguro médico', detalle: 'Pagas menos por la sanidad privada', dinero: 0, peso: 2 },
  transporte: { nombre: 'Plus por distancia', detalle: 'Un extra por vivir lejos', dinero: 600, peso: 2 },
  comida: { nombre: 'Vales para ocio', detalle: 'Restaurantes y espectáculos a cargo de la empresa', dinero: 1100, peso: 2 },
  casa: { nombre: 'Días desde casa', detalle: 'Trabajas parte de la semana sin salir de casa', dinero: 0, peso: 2 },
  cursos: { nombre: 'Cursos pagados', detalle: 'Aprendes más deprisa', dinero: 0, peso: 2 },
  guarderia: { nombre: 'Ayuda para la guardería', detalle: 'Solo cuenta si tienes hijos pequeños', dinero: 900, peso: 1 },
  objetivos: { nombre: 'Prima por objetivos', detalle: 'Cobras más si rindes bien', dinero: 0, peso: 2 },
  remoto: { nombre: 'Siempre desde casa', detalle: 'Puedes vivir donde quieras', dinero: 0, peso: 3 },
};
/** Donde se puede trabajar desde casa. */
export const DESDE_CASA = new Set<Sector>(['oficina', 'finanzas', 'tecnologia', 'comunicacion', 'derecho', 'ingenieria']);
