/** Las condiciones de un puesto en cada país y lo a gusto que se está en él. Solo calcula: no cambia nada. */
import { ANIOS_ESCALON, DESDE_CASA, firmezaDe, gustoDe, responsabilidadDe, turnoDe, TURNOS, VENTAJAS, type Ventaja } from '../datos/condiciones';
import { laboralDe } from '../datos/lugares/laboral';
import { oficioPorId, type Oficio, type Turno } from '../datos/oficios';
import type { Pais } from '../datos/paises';
import { RANGO } from '../datos/titulos';
import type { Azar } from '../motor/azar';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { caracterDe, soltura } from './caracter';
import { tusTitulos } from './estudios';
import { paisDe, sueldoAqui } from './lugar';
import { hijosDe, parejaActual } from './parentesco';
import { limitar } from './salud';
import type { MiEmpleo } from './trabajo';
import { conPapel, vinculoCon } from './vinculos';

export interface Condiciones { horas: number; turno: Turno; ventajas: Ventaja[] }
/** Horas a la semana de un oficio a jornada completa, según lo que se trabaja en el país. */
export const horasDe = (p: Pais, o: Oficio) => Math.round((o.horas ?? 40) * (laboralDe(p).horas / 40) * 2) / 2;

/** Las mismas tareas no se ofrecen igual en todas las empresas. */
export function sortearCondiciones(azar: Azar, p: Pais, o: Oficio, puesto: number): Condiciones {
  const suyo = turnoDe(o), turno = o.oposicion || o.aparte || azar.ocurre(0.8) ? suyo : azar.elegir<Turno>(suyo === 'dia' ? ['partida', 'turnos', 'flexible'] : ['dia', 'partida']);
  const posibles = (Object.keys(VENTAJAS) as Ventaja[]).filter((v) => v !== 'remoto' && (v !== 'casa' || DESDE_CASA.has(o.sector)) && (v !== 'comida' || !['tecnologia', 'arte'].includes(o.sector)));
  const cuantas = o.aparte ? 0 : [0, 0, 1, 1, 2][azar.entero(0, 4)]! + (puesto >= 1 && azar.ocurre(0.5) ? 1 : 0) + (RANGO[o.nivel] >= 4 && azar.ocurre(0.4) ? 1 : 0);
  const ventajas: Ventaja[] = [];
  for (let i = 0; i < cuantas; i++) { const v = azar.elegir(posibles); if (!ventajas.includes(v)) ventajas.push(v); }
  return { horas: horasDe(p, o) + (o.oposicion ? 0 : azar.entero(-1, 2)), turno, ventajas };
}

/** Días laborables de vacaciones: los del país, y alguno más con los años. */
export const vacacionesDe = (mundo: Mundo, e: MiEmpleo) => laboralDe(paisDe(mundo)).vacaciones + Math.min(4, Math.floor((mundo.anio - e.desde) / 5)) + (oficioPorId(e.oficio).oposicion ? 2 : 0);

/** Años trabajados que valen para un oficio: los suyos y, a medias, los del resto de su sector. */
export function experienciaEn(mundo: Mundo, o: Oficio): number {
  let n = 0;
  for (const [id, anios] of Object.entries(mundo.datos.trabajo.experiencia)) n += id === o.id ? anios : oficioPorId(id).sector === o.sector ? anios * 0.5 : 0;
  return Math.round(n * 10) / 10;
}
/** Años que piden para un puesto. Donde sobra gente buscando, se ponen más exigentes. */
export const experienciaPedida = (p: Pais, o: Oficio, puesto: number) => {
  const base = Math.max(o.experiencia ?? 0, ANIOS_ESCALON[puesto] ?? 20);
  return base ? base + (p.paro >= 15 ? 1 : 0) : 0;
};
/** Nivel que falta en la habilidad que exige un oficio, o 0. */
export const nivelQueFalta = (mundo: Mundo, o: Oficio) => (o.exige && o.habilidad ? Math.max(0, o.exige - soltura(caracterDe(mundo, mundo.protagonistaId), o.habilidad)) : 0);

/** A tu cargo: quienes trabajan contigo en un escalón más bajo. */
export function aTuCargo(mundo: Mundo): string[] {
  const e = mundo.datos.trabajo.empleo;
  return !e?.puesto ? [] : conPapel(mundo, 'trabajo').filter((id) => (mundo.datos.ocupaciones.de[id]?.empleo?.puesto ?? 0) < e.puesto);
}
/** Cómo se está con la gente del trabajo, de 0 a 100. 50 es ni frío ni calor. */
export function ambienteDe(mundo: Mundo): number {
  const equipo = conPapel(mundo, 'trabajo').map((id) => vinculoCon(mundo, id)!);
  if (!equipo.length) return 50;
  return Math.round(limitar(26 + equipo.reduce((n, v) => n + v.cercania, 0) / equipo.length * 0.8 - equipo.filter((v) => v.enemistad).length * 9));
}
export const describirAmbiente = (n: number) => (n >= 66 ? 'Muy bueno' : n >= 52 ? 'Bueno' : n >= 40 ? 'Normal' : n >= 28 ? 'Tenso' : 'Malo');
export const describirSolidez = (n: number) => (n >= 75 ? 'Va muy bien' : n >= 50 ? 'Va bien' : n >= 30 ? 'Va justa' : 'Pasa apuros');
export const describirFirmeza = (n: number) => (n >= 85 ? 'Muy alta' : n >= 62 ? 'Alta' : n >= 45 ? 'Media' : 'Baja');
export const describirCarga = (n: number) => (n >= 72 ? 'Muy alta' : n >= 50 ? 'Alta' : n >= 30 ? 'Media' : 'Baja');

const pequenos = (mundo: Mundo) => hijosDe(mundo, mundo.protagonistaId).filter((h) => !h.fallecimiento && edadDe(mundo, h) < 12 && mundo.datos.descendencia.custodia[h.id] !== 'otro');
/** Lo bien o mal que se lleva tu horario con criar a tus hijos: de -2 a 3. Sin hijos pequeños, `null`. */
export function encajaConHijos(mundo: Mundo): number | null {
  const e = mundo.datos.trabajo.empleo;
  if (!e || !pequenos(mundo).length) return null;
  return TURNOS[e.turno].familia + (e.jornada === 'completa' ? (e.horas > 42 ? -1 : 0) : 2) + (e.ventajas.includes('remoto') ? 2 : e.ventajas.includes('casa') ? 1 : 0) - (oficioPorId(e.oficio).viaja ? 1 : 0);
}

/** Lo que te gusta y lo que no de tu trabajo. Su suma, desde 50, es tu satisfacción. */
export function causasSatisfaccion(mundo: Mundo, e: MiEmpleo): [texto: string, puntos: number][] {
  const yo = protagonista(mundo), o = oficioPorId(e.oficio), c = caracterDe(mundo, yo.id), causas: [string, number][] = [];
  const suma = (texto: string, puntos: number) => { if (Math.round(puntos)) causas.push([texto, Math.round(puntos)]); };
  const justo = sueldoAqui(mundo, o.puestos[e.puesto]!.sueldo), paga = limitar((e.sueldo / justo - 1) * 45, -10, 10);
  suma(paga > 0 ? 'Pagan mejor que en otros sitios' : 'En otros sitios pagan más', paga);
  suma(gustoDe(o) > 0 ? 'El trabajo en sí te llena' : 'Es un trabajo poco agradecido', gustoDe(o) * 4);
  const vale = o.habilidad ? (soltura(c, o.habilidad) - 24) * 0.25 : (c.atributos[o.atributo] - 52) * 0.2;
  suma(vale > 0 ? 'Se te da bien' : 'No es lo que mejor se te da', limitar(vale, -7, 9));
  const jefe = conPapel(mundo, 'jefe')[0];
  if (jefe) { const v = vinculoCon(mundo, jefe)!.cercania; suma(v >= 40 ? `Te entiendes con ${persona(mundo, jefe).nombre}, que manda` : `Con ${persona(mundo, jefe).nombre}, que manda, no os entendéis`, limitar((v - 40) / 4, -8, 8)); }
  suma(ambienteDe(mundo) >= 50 ? 'Hay buen ambiente' : 'El ambiente es tenso', limitar((ambienteDe(mundo) - 50) / 3, -8, 8));
  suma(`Horario: ${TURNOS[e.turno].nombre.toLowerCase()}`, TURNOS[e.turno].animo);
  if (e.jornada === 'completa') suma(e.horas > 41 ? 'Son muchas horas' : 'Son menos horas de lo normal', e.horas > 41 ? -(e.horas - 41) : e.horas < 38 ? 3 : 0);
  suma('Es un trabajo que desgasta', -Math.max(0, o.estres - 1) * 3);
  const hijos = encajaConHijos(mundo);
  if (hijos !== null) suma(hijos >= 0 ? 'Te deja estar con tus hijos' : 'Apenas ves a tus hijos', hijos * 2.5);
  if (o.viaja) { const casa = hijos !== null || !!parejaActual(mundo, yo.id); suma(casa ? 'Pasas demasiado tiempo fuera' : 'Conoces sitios nuevos', casa ? -3 : 3); }
  suma('Ventajas de la empresa', e.ventajas.reduce((n, v) => n + (v === 'guarderia' && hijos === null ? 0 : VENTAJAS[v].peso), 0));
  if (e.puesto < o.puestos.length - 1 && mundo.anio - e.puestoDesde >= 8) suma('Llevas demasiado tiempo en el mismo puesto', -5);
  if (RANGO[tusTitulos(mundo).nivel] - RANGO[o.nivel] >= 2 && e.puesto === 0) suma('Has estudiado para otra cosa', -6);
  if (!e.fijo) suma('Tu contrato es temporal', -3);
  if (e.solidez < 30) suma('La empresa pasa apuros', -5);
  if (e.avisos) suma('Te han llamado la atención', -6);
  return causas;
}
export function satisfaccionDe(mundo: Mundo): number {
  const e = mundo.datos.trabajo.empleo;
  return e ? Math.round(limitar(50 + causasSatisfaccion(mundo, e).reduce((n, [, p]) => n + p, 0))) : 50;
}

/** De un vistazo, cómo es un oficio en este país. */
export function fichaOficio(p: Pais, o: Oficio, puesto = 0) {
  return { horas: horasDe(p, o), turno: turnoDe(o), responsabilidad: responsabilidadDe(o, puesto), estres: o.estres, gusto: gustoDe(o), firme: firmezaDe(o), experiencia: experienciaPedida(p, o, puesto) };
}
