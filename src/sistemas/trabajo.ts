import { PREGUNTAS_POR_ENTREVISTA, PREGUNTAS_TRABAJO, sortear, VALE_RESPUESTA } from '../datos/examenes';
import { SECTORES_VIGILADOS } from '../datos/justicia';
import { antecedentesDe, motivoAntecedentes, motivoAusente } from './ausencia';
import { motivoReinar } from './corona';
import { motivoEmpleo, oficioVetado } from './normas';
import { OFICIOS, oficioPorId, SECTORES } from '../datos/oficios';
import { DE_OFICIO, DE_TRABAJAR } from '../datos/crecimiento';
import { edadDe, persona, protagonista } from '../motor/consultas';
import { apuntarHito } from './pasado';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { esProfesional } from './atleta';
import { felicidadDe } from './animo';
import { aparienciaDe } from './apariencia';
import { caracterDe, porRasgos, soltura } from './caracter';
import { costeEnergia, hacer, motivoNoHacer, type Requisitos } from './energia';
import { porLey } from './legislacion';
import { efectoMundo, empleoEnSector } from './noticias';
import { porReputacion } from './reputacion';
import { FAMOSO, popularidadDe, porFama } from './popularidad';
import { conSuerte } from './suerte';
import { COSTE } from '../datos/energia';
import { tusTitulos, type Esfuerzo } from './estudios';
import { type CambioLaboral, colocar, cumpleRequisitos, encaje, nombrePuesto, pensionEn, rachaParo, sueldoDe } from './ocupaciones';
import { hijosDe } from './parentesco';
import { ciudadDe, edadTrabajar, escuelaDe, jubilacionDe, leyesDe, oportunidades, paisDe, renta, subsidio, sueldoAqui, sueldoEn } from './lugar';
import { RANGO, tituloPorId } from '../datos/titulos';
import { nombreNivel } from '../datos/lugares/escuelas';
import { SALARIO_MINIMO } from '../datos/precios';
import { valorFormacion } from './formacion';
import { sinHablar } from '../datos/idiomas';
import { dominioAqui, entiendesEn, faltaIdiomaEn, idiomaQuePiden } from './residencia';
import { nombreLocal } from './nombres';
import { EQUIPO } from '../datos/clases';
import { vacasFlacas } from './mercado';
import { limitar, saludDe } from './salud';
import { enMoneda } from './textos';
import { sortearCondiciones, experienciaEn, experienciaPedida, nivelQueFalta, satisfaccionDe, ambienteDe, encajaConHijos, type Condiciones } from './condiciones';
import { firmezaDe, VENTAJAS } from '../datos/condiciones';
import { laboralDe } from '../datos/lugares/laboral';
import type { Sector, Oficio } from '../datos/oficios';
import { conPapel, dejarDeCoincidir, llegar, renovarEntorno, vinculoCon } from './vinculos';
import { viveDelArte } from './vocacion';

export type Jornada = 'completa' | 'parcial' | 'verano';
/** Parte del sueldo de jornada completa que se cobra al año. */
export const FRACCION: Record<Jornada, number> = { completa: 1, parcial: 0.5, verano: 0.2 };

export interface Oferta extends Condiciones {
  id: number;
  oficio: string;
  puesto: number;
  empresa: string;
  /** Sueldo anual a jornada completa. */
  sueldo: number;
  jornada: Jornada;
  /** Contrato indefinido desde el primer día. */
  indefinido: boolean;
  /** Cuánta gente la quiere. */
  aspirantes: number;
  /** Has enviado tu candidatura y te llaman para una entrevista. */
  llaman?: true;
  /** Acaba de aparecer en tu última búsqueda. */
  nueva?: true;
}
/** Lo mínimo para empezar en un puesto; lo que falte se sortea. */
export type Entrada = Pick<Oferta, 'oficio' | 'puesto' | 'empresa' | 'sueldo' | 'jornada'> & Partial<Condiciones>;
export interface MiEmpleo extends Required<Entrada> {
  desde: number;
  puestoDesde: number;
  /** De 0 a 100. */
  rendimiento: number;
  fijo: boolean;
  /** Cómo le va a la empresa, de 0 a 100. */
  solidez: number;
  /** Veces que te han llamado la atención por rendir poco. */
  avisos: number;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Vida laboral del protagonista. */
    trabajo: {
      empleo: MiEmpleo | null;
      esfuerzo: Esfuerzo;
      ofertas: Oferta[];
      siguienteOferta: number;
      entrevistas: number;
      /** Candidaturas enviadas este año. */
      solicitudes: number;
      /** El trabajo que buscaste y no encontraste, por si el año que viene sale algo. */
      busco?: { oficio: string; curriculum?: true } | null;
      /** Puesto que te han ofrecido y sobre el que tienes que decidir. */
      enMano: { oferta: Oferta; rendimiento: number } | null;
      /** Último año en que pediste un aumento o un ascenso. */
      gestion: number | null;
      experiencia: Record<string, number>;
      /** Años cotizados en total y desde el último paro. */
      cotizados: number;
      cotizadosParo: number;
      /** Sueldos de los últimos 25 años, para calcular la pensión. */
      bases: number[];
      paro: { meses: number; base: number } | null;
      jubilacion: { desde: number; pension: number; incapacidad?: true } | null;
      historial: { oficio: string; puesto: number; empresa: string; desde: number; hasta: number }[];
    };
  }
  interface Eventos {
    'trabajo.entrevista': { ofertaId: number; /** Qué has contestado, en el orden de `preguntasEntrevista`. */ respuestas?: number[] };
    'trabajo.gestion': { tipo: Gestion };
    'trabajo.solicitar': { ofertaId: number };
    'trabajo.buscar': { sector: Sector };
    /** Buscar justo ese trabajo, y dejar el currículum por si sale. */
    'trabajo.buscarOficio': { oficio: string };
    'trabajo.curriculum': { oficio: string };
    /** Has empezado unos estudios. */
    'estudios.empieza': Record<string, never>;
    /** Has acabado o dejado los estudios: ya puedes trabajar a jornada completa. */
    'estudios.acaba': Record<string, never>;
    /** Otro sistema te da un puesto: una oferta aceptada, el ejército, un cargo. */
    'trabajo.entra': { entrada: Omit<Entrada, 'sueldo'> & { sueldo?: number }; fijo: boolean; rendimiento?: number };
    /** Dejas el puesto porque lo decide otro sistema. */
    'trabajo.deja': { despido?: string };
    'trabajo.sube': Record<string, never>;
    'trabajo.incapacita': Record<string, never>;
    'trabajo.baja': { motivo: string };
    'trabajo.sueldo': { factor: number };
    'trabajo.horario': Partial<Pick<MiEmpleo, 'turno' | 'horas' | 'jornada'>>;
    /** Tu empresa sale a flote. */
    'trabajo.salva': { puntos: number };
    /** Tu puesto pasa a otro sitio, con la misma gente. */
    'trabajo.sede': { empresa: string };
    /** Oficio que se aprende por cuenta propia. */
    'trabajo.practica': { oficio: string; anios: number };
    /** Lo que marca un contrato deportivo. */
    'trabajo.ficha': Partial<Pick<MiEmpleo, 'puesto' | 'sueldo' | 'desde' | 'fijo' | 'rendimiento' | 'solidez' | 'ventajas'>>;
    'trabajo.relevo': Record<string, never>;
    /** Has empezado algo tuyo: se acaba la prestación. */
    'trabajo.sinParo': Record<string, never>;
    /** Retiro antes de la edad general. */
    'trabajo.retira': Record<string, never>;
    'trabajo.esfuerzo': { esfuerzo: Esfuerzo };
    'trabajo.rinde': { puntos: number };
    /** Implicarse en un proyecto: cansa, mejora el rendimiento y pueden surgir cosas. */
    'trabajo.proyecto': Record<string, never>;
    /** Alguien te propone un puesto mejor de lo normal. */
    /** `oficio`: te buscan para ese trabajo concreto, aunque no lo hayas pedido. */
    'trabajo.oportunidad': { empresa?: string; oficio?: string };
  }
}

export type Gestion = 'aumento' | 'ascenso' | 'dimitir' | 'jubilarse' | 'jubilarseActiva' | 'mediaJornada' | 'jornadaCompleta';
export const ENTREVISTAS_POR_ANIO = 3;
export const SOLICITUDES_POR_ANIO = 7;
const nadie = { empleo: null, esfuerzo: 'normal' as Esfuerzo, ofertas: [], siguienteOferta: 1, entrevistas: 0, solicitudes: 0, enMano: null, gestion: null, experiencia: {}, cotizados: 0, cotizadosParo: 0, bases: [], paro: null, jubilacion: null, historial: [] };

export const hijosACargo = (mundo: Mundo) => hijosDe(mundo, mundo.protagonistaId).filter((h) => !h.fallecimiento && edadDe(mundo, h) < 18).length;

/** Edad a la que puedes jubilarte sin perder dinero. */
export const edadJubilacion = (mundo: Mundo) => jubilacionDe(mundo) + (mundo.datos.trabajo.cotizados >= 38 ? 0 : 2);
/** Lo que cobra quien no ha cotizado bastante. En muchos países, nada. */
export const pensionMinima = (mundo: Mundo) => Math.round(renta(mundo, 8800) * Math.min(1, paisDe(mundo).ayudas));

/** Pensión anual si te jubilaras ahora. */
export function pensionEstimada(mundo: Mundo): number {
  const { cotizados, bases } = mundo.datos.trabajo;
  const minimo = laboralDe(paisDe(mundo)).minimo;
  if (cotizados < minimo) return 0;
  const media = bases.reduce((a, b) => a + b, 0) / Math.max(1, bases.length);
  // En España, la mitad con quince años y todo con treinta y siete; en otros países cambia el mínimo.
  const suelo = Math.min(0.8, (minimo / 37) * 1.23), porcentaje = Math.min(1, suelo + ((cotizados - minimo) / (37 - minimo)) * (1 - suelo));
  const anticipo = Math.max(0, edadJubilacion(mundo) - edadDe(mundo, protagonista(mundo))) * 0.065;
  return pensionEn(paisDe(mundo), media * porcentaje * (1 - anticipo));
}

/** Lo que cobrarías este año si todo sigue igual. */
export function ingresoPrevisto(mundo: Mundo): { concepto: string; neto: number } | null {
  const { empleo, paro, jubilacion } = mundo.datos.trabajo;
  if (empleo && jubilacion) { const pension = pensionCobrada(mundo); return { concepto: pension ? 'Sueldo y pensión' : 'Sueldo', neto: Math.round(empleo.sueldo * FRACCION[empleo.jornada]) + pension }; }
  if (empleo) return { concepto: 'Sueldo', neto: Math.round(empleo.sueldo * FRACCION[empleo.jornada]) };
  if (jubilacion) return { concepto: 'Pensión', neto: pensionCobrada(mundo) };
  if (paro) return { concepto: 'Prestación por desempleo', neto: cobroParo(mundo) };
  return null;
}
/** Quien sigue trabajando después de jubilarse conserva solo una parte de la pensión en algunos países, y a jornada completa la deja en suspenso. */
export function pensionCobrada(mundo: Mundo): number {
  const { jubilacion, empleo } = mundo.datos.trabajo;
  if (!jubilacion || empleo?.jornada === 'completa') return 0;
  return Math.round(jubilacion.pension * (empleo || mundo.datos.autonomo.actual ? laboralDe(paisDe(mundo)).compatible : 1));
}
/** Edad a la que ya nadie contrata a un jubilado. */
export const TOPE_ACTIVO = 75;
function cobroParo(mundo: Mundo): number {
  const { paro } = mundo.datos.trabajo;
  if (!paro) return 0;
  const pais = paisDe(mundo), mes = limitar((paro.base / 12) * 0.63, Math.min(560 * pais.sueldos, paro.base / 12), (hijosACargo(mundo) ? 1500 : 1170) * pais.sueldos);
  return Math.round(mes * Math.min(12, paro.meses) * subsidio(pais));
}

export function motivoNoTrabajar(mundo: Mundo): string | null {
  const yo = protagonista(mundo);
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (edadDe(mundo, yo) < edadTrabajar(mundo)) return `Podrás trabajar a partir de los ${edadTrabajar(mundo)} años`;
  const ausente = motivoAusente(mundo) ?? motivoReinar(mundo);
  if (ausente) return ausente;
  const { jubilacion } = mundo.datos.trabajo;
  if (jubilacion?.incapacidad) return 'Tienes reconocida la incapacidad';
  if (jubilacion && edadDe(mundo, yo) >= TOPE_ACTIVO) return 'Ya te has jubilado';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  const norma = motivoEmpleo(mundo);
  if (norma) return norma;
  return mundo.datos.trabajo.entrevistas >= ENTREVISTAS_POR_ANIO ? 'Este año ya has hecho todas las entrevistas que podías' : motivoNoHacer(mundo, ENTREVISTA);
}
const ENTREVISTA: Requisitos = { clave: 'entrevista', energia: COSTE.entrevista, porAnio: 99 };
const PROYECTO: Requisitos = { clave: 'proyecto', energia: COSTE.proyecto };
/** Por qué no puedes enviar tu candidatura. */
export function motivoNoSolicitar(mundo: Mundo, oferta: Oferta): string | null {
  const { solicitudes } = mundo.datos.trabajo, comun = motivoNoTrabajar(mundo);
  if (comun) return comun;
  return noEsParaTi(mundo, oferta) ?? (oferta.llaman ? 'Ya te han llamado' : solicitudes >= SOLICITUDES_POR_ANIO ? 'Este año ya has enviado todas las candidaturas que podías' : motivoNoHacer(mundo, SOLICITUD));
}
/** Estudias en clase, con horario. Una oposición se prepara a tu ritmo. */
export const enClase = (mundo: Mundo): boolean => { const c = mundo.datos.estudios.curso; return !!c && c.etapa !== 'oposicion' && c.etapa !== 'infantil'; };
/** Lo que te impide optar a esa oferta por mucho que quieras: la edad, los estudios o el horario de clase. */
/** Lo que, siendo como eres hoy, te cierra esa puerta. */
export const noEsParaTi = (mundo: Mundo, oferta: Oferta): string | null => leFalta(mundo, oferta) ?? (SECTORES_VIGILADOS.has(oficioPorId(oferta.oficio).sector) ? motivoAntecedentes(mundo) : null) ?? motivoIdioma(mundo, oferta);
export function leFalta(mundo: Mundo, oferta: Pick<Oferta, 'oficio' | 'jornada'>): string | null {
  const o = oficioPorId(oferta.oficio), { nivel, titulos } = tusTitulos(mundo);
  if (!cumpleRequisitos(o, nivel, titulos, paisDe(mundo))) return `Te falta estudiar: ${o.titulos ? o.titulos.map((t) => tituloPorId(t).nombre).join(' o ') : nombreNivel(escuelaDe(mundo), o.nivel)}`;
  if (oferta.jornada === 'completa' && edadDe(mundo, protagonista(mundo)) < 18) return 'A jornada completa, desde los 18 años';
  return oferta.jornada === 'completa' && enClase(mundo) ? 'No puedes: estás estudiando' : null;
}
const SOLICITUD: Requisitos = { clave: 'candidatura', energia: 1, porAnio: 99 };
const BUSQUEDA: Requisitos = { clave: 'buscarSector', energia: 4, porAnio: 2 };
export const motivoNoBuscarSector = (mundo: Mundo, sector: Sector): string | null => {
  const comun = motivoNoTrabajar(mundo);
  return comun ?? (!posiblesOficios(mundo, sector).length ? 'Con tus estudios y tu nivel, ahora no hay nada para ti en ese sector' : motivoNoHacer(mundo, BUSQUEDA));
};
/** Buscar un trabajo concreto. */
export const BUSCAR_OFICIO = (id: string): Requisitos => ({ clave: `buscarOficio:${id}`, energia: 3, porAnio: 1 });
export const oficiosBuscables = () => OFICIOS.filter((o) => !o.oposicion && !o.aparte && !o.escena);
export function motivoNoBuscarOficio(mundo: Mundo, id: string): string | null {
  const comun = motivoNoTrabajar(mundo), o = oficioPorId(id), edad = edadDe(mundo, protagonista(mundo));
  if (comun) return comun;
  if (oficioVetado(mundo, protagonista(mundo), o)) return 'Aquí no te dejarían trabajar en eso';
  if (o.hasta && edad >= o.hasta - 4) return 'A tu edad ya no se empieza en eso';
  if (edad < 18 && !o.parcial) return 'Podrás buscarlo a los 18 años';
  return motivoNoHacer(mundo, BUSCAR_OFICIO(id)) && 'Ya lo has buscado este año: prueba el que viene';
}
/** Lo fácil que es que haya algo de lo que buscas: depende del trabajo, de la ciudad y del paro. */
export const probabilidadHaya = (mundo: Mundo, o: Oficio): number =>
  limitar(1.02 - (o.gusto ?? 0) * 0.13 - RANGO[o.nivel] * 0.035 - mundo.datos.ocupaciones.paroPais / 75 + (oportunidades(ciudadDe(mundo)) - 1) * 0.6 + empleoEnSector(mundo, o.sector), 0.12, 0.95);
/** El motivo de más peso para que no te cojan, con lo que de verdad ha contado. */
export function porQueNo(mundo: Mundo, oferta: Oferta): string {
  const o = oficioPorId(oferta.oficio), edad = edadDe(mundo, protagonista(mundo)), falta = Math.max(0, experienciaPedida(paisDe(mundo), o, oferta.puesto) - experienciaEn(mundo, o));
  const pesos: [number, string][] = [
    [falta * 0.2, `Pedían ${falta === 1 ? 'un año más' : `${Math.ceil(falta)} años más`} de experiencia de la que tienes.`], [nivelQueFalta(mundo, o) / 45, 'Buscaban a alguien con más nivel en lo suyo.'],
    [antecedentesDe(mundo).reduce((n, a) => Math.max(n, a.gravedad * 0.14), 0), 'Han preguntado por tus antecedentes y ahí se ha acabado.'], [faltaIdiomaEn(mundo, o) * 0.15, `Necesitan a alguien que hable mejor ${paisDe(mundo).idioma}.`],
    [Math.max(0, edad - 52) * 0.012, 'Nadie lo dice en voz alta, pero buscaban a alguien más joven.'], [(oferta.aspirantes - 10) / 240 + 0.03, `Se habían presentado ${oferta.aspirantes} personas y han elegido a otra.`],
  ];
  return pesos.sort((a, b) => b[0] - a[0])[0]![1];
}
export interface Razon { texto: string; bien: boolean; /** Por sí sola te deja casi fuera. */ clave?: true }
/** Lo que juega a favor y en contra en esa oferta. */
export function razonesOferta(mundo: Mundo, oferta: Oferta): Razon[] {
  const o = oficioPorId(oferta.oficio), pide = experienciaPedida(paisDe(mundo), o, oferta.puesto), tienes = experienciaEn(mundo, o), falta = pide - tienes, contacto = contactoEn(mundo, o.sector), lista: Razon[] = [];
  const de = (n: number) => (Math.round(n) <= 1 ? 'un año' : `${Math.round(n)} años`);
  if (falta >= 0.8) lista.push({ texto: `Piden ${de(pide)} de experiencia y tienes ${tienes < 0.5 ? 'ninguna' : de(tienes)}`, bien: false, ...(!contacto && { clave: true as const }) });
  else if (tienes >= 1) lista.push({ texto: `Tienes ${de(tienes)} de experiencia`, bien: true });
  if (o.titulos && !leFalta(mundo, oferta)) lista.push({ texto: 'Tienes el título que piden', bien: true });
  if (contacto) lista.push({ texto: `${persona(mundo, contacto).nombre} trabaja en esto y puede hablar bien de ti`, bien: true });
  if (nivelQueFalta(mundo, o) >= 8) lista.push({ texto: 'Te falta nivel para este trabajo', bien: false, ...(nivelQueFalta(mundo, o) >= 20 && { clave: true as const }) });
  if (antecedentesDe(mundo).length) lista.push({ texto: 'Tus antecedentes no ayudan', bien: false });
  lista.push(oferta.aspirantes >= 45 ? { texto: `Se presentan ${oferta.aspirantes} personas`, bien: false } : { texto: `Se presentan solo ${oferta.aspirantes} personas`, bien: true });
  return lista;
}
/** Que tu candidatura pase la primera criba. Sin la experiencia que piden es difícil, salvo que alguien hable por ti. */
export function probabilidadLlamada(mundo: Mundo, oferta: Oferta): number {
  const o = oficioPorId(oferta.oficio), contacto = !!contactoEn(mundo, o.sector), falta = Math.max(0, experienciaPedida(paisDe(mundo), o, oferta.puesto) - experienciaEn(mundo, o));
  const tope = falta >= 2 ? 0.22 : falta >= 0.8 ? 0.42 : 1;
  return Math.min(0.98, tope + (contacto ? 0.25 : 0), criba(mundo, oferta) + (contacto ? 0.08 : 0));
}
function criba(mundo: Mundo, oferta: Oferta): number {
  const o = oficioPorId(oferta.oficio), falta = Math.max(0, experienciaPedida(paisDe(mundo), o, oferta.puesto) - experienciaEn(mundo, o)), edad = edadDe(mundo, protagonista(mundo));
  return limitar(0.93 - falta * 0.12 - nivelQueFalta(mundo, o) / 45 - (oferta.aspirantes - 10) / 240 + mundo.datos.carrera.prestigio / 420 + valorFormacion(mundo, o) * 0.6 - faltaIdiomaEn(mundo, o) * 0.15 - Math.max(0, edad - 52) * 0.012 - antecedentesDe(mundo).reduce((n, a) => Math.max(n, a.gravedad * 0.14), 0), 0.04, 0.97);
}
/** Conoces a alguien que trabaja en el sector y puede hablar bien de ti. */
export function contactoEn(mundo: Mundo, sector: Sector): string | null {
  const { con } = mundo.datos.vinculos;
  return Object.keys(con).find((id) => con[id]!.cercania >= 50 && !con[id]!.papel && !persona(mundo, id).fallecimiento && mundo.datos.ocupaciones.de[id]?.empleo?.estado === 'trabaja' && oficioPorId(mundo.datos.ocupaciones.de[id]!.empleo!.oficio!).sector === sector) ?? null;
}

export const energiaProyecto = (mundo: Mundo) => costeEnergia(mundo, PROYECTO);
export function motivoNoProyecto(mundo: Mundo): string | null {
  const { empleo } = mundo.datos.trabajo;
  return !empleo ? 'No tienes trabajo' : esProfesional(mundo) ? 'Lo tuyo se decide compitiendo' : empleo.jornada === 'verano' ? 'Es un trabajo de paso' : motivoNoHacer(mundo, PROYECTO);
}

/** Lo que te preguntan en esa entrevista. Siempre lo mismo, por muchas veces que se abra. */
export const preguntasEntrevista = (mundo: Mundo, ofertaId: number) => sortear(PREGUNTAS_TRABAJO, PREGUNTAS_POR_ENTREVISTA, `${mundo.anio}${ofertaId}${mundo.datos.caracter[mundo.protagonistaId]!.huella}`);
export function probabilidadEntrevista(mundo: Mundo, oferta: Oferta): number {
  const yo = mundo.protagonistaId, o = oficioPorId(oferta.oficio);
  const c = caracterDe(mundo, yo), { atributos } = c;
  const experiencia = mundo.datos.trabajo.experiencia[o.id] ?? 0;
  const presencia = 0.02 + atributos.disciplina / 1000 + atributos.carisma / 900;
  return limitar(
    (oferta.jornada === 'completa' ? 0.25 : 0.4) + mundo.datos.carrera.prestigio / 900 + (contactoEn(mundo, o.sector) ? 0.06 : 0) - Math.max(0, experienciaPedida(paisDe(mundo), o, oferta.puesto) - experienciaEn(mundo, o)) * 0.06 + presencia + (o.titulos ? 0.1 : 0.06) + Math.min(0.22, experiencia * 0.05) + (atributos[o.atributo] - 50) / 260
    + (o.habilidad ? (soltura(c, o.habilidad) - 16) / 420 : 0) + porRasgos(mundo, yo, 'entrevista') + (aparienciaDe(mundo, yo) - 50) / 900 + (atributos.carisma - 50) / 900
    - (mundo.datos.ocupaciones.paroPais - 12) / (mundo.datos.ocupaciones.paroPais > 20 ? 90 : 60) - (oferta.puesto > 0 ? 0.08 : 0) + porReputacion(mundo) + (o.sector === 'arte' || o.sector === 'comunicacion' ? porFama(mundo) * 1.2 : 0) + valorFormacion(mundo, o) - faltaIdiomaEn(mundo, o) * (o.titulos || RANGO[o.nivel] >= 2 ? 0.32 : 0.16) + efectoMundo(mundo, 'empleo') + empleoEnSector(mundo, o.sector), 0.05, 0.93);
}

/** Las profesiones con título obligatorio exigen entenderse bien: en el idioma del país o en inglés, según el trabajo. */
export const motivoIdioma = (mundo: Mundo, oferta: Pick<Oferta, 'oficio'>): string | null =>
  idiomaQuePiden(mundo, protagonista(mundo).paisId, oficioPorId(oferta.oficio));
/** Cómo te las arreglas con el idioma en esa oferta, si no hablas bien el del país. */
export function notaIdioma(mundo: Mundo, oferta: Pick<Oferta, 'oficio'>): { texto: string; bien: boolean } | null {
  const o = oficioPorId(oferta.oficio), { idioma, id } = paisDe(mundo), aqui = dominioAqui(mundo), entiendes = entiendesEn(mundo, id, o);
  if (aqui >= 75 || motivoIdioma(mundo, oferta)) return null;
  if (entiendes <= aqui || entiendes < 45) return { texto: `No hablar bien ${idioma} te quita posibilidades`, bien: false };
  return { texto: entiendes > sinHablar(o) ? 'Aquí te sirve tu inglés' : `Se puede hacer sin hablar bien ${idioma}`, bien: true };
}

/** Oficios para los que podrían llamarte. La experiencia abre puertas en lo que ya sabes hacer. */
export function posiblesOficios(mundo: Mundo, sector?: Sector): { o: Oficio; peso: number }[] {
  const { nivel, titulos } = tusTitulos(mundo), { experiencia } = mundo.datos.trabajo, edad = edadDe(mundo, protagonista(mundo));
  return OFICIOS.filter((o) => !o.oposicion && !o.aparte && !o.escena && !oficioVetado(mundo, protagonista(mundo), o) && (!sector || o.sector === sector) && (!o.hasta || edad < o.hasta - 4) && nivelQueFalta(mundo, o) <= (o.exige ?? 0) * 0.4)
    .map((o) => ({ o, peso: encaje(o, nivel, titulos, paisDe(mundo)) * (1 + Math.min(4, experiencia[o.id] ?? 0)) * (o.exige && nivelQueFalta(mundo, o) === 0 ? 5 : 1) }))
    .filter((x) => x.peso > 0);
}
/** Hasta dónde has llegado en un oficio. */
const alcanzado = (mundo: Mundo, id: string) => { const { historial, empleo } = mundo.datos.trabajo; return Math.max(-1, ...historial.filter((h) => h.oficio === id).map((h) => h.puesto), empleo?.oficio === id ? empleo.puesto : -1); };
/** Una empresa inventada del sector. */
export const empresaDel = (ctx: Contexto, o: Oficio): string => { const nombres: string[] = o.empresas ?? SECTORES[o.sector].empresas; return nombres.length ? `${ctx.azar.elegir(nombres)} ${nombreLocal(ctx.azar, paisDe(ctx.mundo))}` : 'Administración General'; };

/** Lo menos que se puede pagar donde vives. */
/** Lo que se paga de verdad: si una ley ha subido el mínimo, nada queda por debajo. */
const legal = (mundo: Mundo, o: Oficio, sueldo: number) => (o.aparte || porLey(mundo, paisDe(mundo).id, 'minimo') <= 0 ? sueldo : Math.max(sueldo, sueldoMinimo(mundo)));
export const sueldoMinimo = (mundo: Mundo) => Math.ceil((sueldoEn(paisDe(mundo), SALARIO_MINIMO) * (1 + porLey(mundo, paisDe(mundo).id, 'minimo'))) / 10) * 10;
/** Prepara una oferta con sus condiciones. Sin `fijado`, el escalón depende de lo que ya has hecho. */
export function crearOferta(ctx: Contexto, o: Oficio, jornada: Jornada, fijado?: number): Oferta {
  const { mundo, azar } = ctx, datos = mundo.datos.trabajo, pais = paisDe(mundo), anios = datos.experiencia[o.id] ?? 0;
  const sube = (anios >= 5 && azar.ocurre(0.25)) || azar.ocurre(0.08) ? 1 : 0;
  const puesto = jornada !== 'completa' ? 0 : fijado ?? Math.min(o.puestos.length - 1, Math.max(0, alcanzado(mundo, o.id)) + sube);
  return {
    id: datos.siguienteOferta++, oficio: o.id, puesto, empresa: empresaDel(ctx, o), jornada,
    sueldo: legal(mundo, o, Math.round((sueldoDe(azar, o, puesto, pais, ciudadDe(mundo)) * (1 + Math.min(0.12, anios * 0.006))) / 10) * 10),
    ...sortearCondiciones(azar, pais, o, puesto),
    indefinido: jornada !== 'verano' && azar.ocurre(firmezaDe(o) / 190),
    // Cuanto más paro y más bonito el oficio, más gente se presenta.
    aspirantes: Math.max(2, Math.round((5 + mundo.datos.ocupaciones.paroPais * 1.1 + (o.gusto ?? 0) * 6) * (jornada === 'completa' ? 1 : 0.6) * (0.5 + azar.decimal()))),
  };
}

function nuevasOfertas(ctx: Contexto) {
  const { mundo, azar } = ctx;
  const datos = mundo.datos.trabajo;
  const yo = protagonista(mundo), edad = edadDe(mundo, yo);
  datos.ofertas = [];
  datos.entrevistas = 0;
  datos.solicitudes = 0;
  const jubilado = !!datos.jubilacion;
  if (edad < edadTrabajar(mundo) || datos.jubilacion?.incapacidad || (jubilado ? edad >= TOPE_ACTIVO : edad >= jubilacionDe(mundo) + 2)) return;
  const { curso } = mundo.datos.estudios;
  const estudiante = !!curso && curso.etapa !== 'oposicion';
  const posibles = posiblesOficios(mundo);
  const poner = (cuantas: number, jornada: Jornada) => {
    const lista = posibles.filter((x) => (jornada === 'completa' ? edad >= 18 : x.o.parcial) && !datos.ofertas.some((f) => f.oficio === x.o.id));
    for (let i = 0; i < cuantas && lista.length; i++) {
      const elegido = azar.elegirPorPeso(lista);
      lista.splice(lista.indexOf(elegido), 1);
      datos.ofertas.push(crearOferta(ctx, elegido.o, jornada));
    }
  };
  // En una ciudad pequeña hay menos donde elegir; en una grande, más.
  const ciudad = oportunidades(ciudadDe(mundo)), abundancia = (rachaParo(mundo) > 1.4 ? 1 : 0) + (ciudad < 0.72 ? 2 : ciudad < 0.85 ? 1 : ciudad > 1.08 ? -1 : 0);
  if (jubilado) poner(4 - Math.min(2, Math.max(0, abundancia)), 'parcial');
  else if (estudiante) { poner(2, 'verano'); poner(4 - Math.min(2, Math.max(0, abundancia)), 'parcial'); poner(1, 'completa'); }
  else if (edad < 18) { poner(4, 'parcial'); poner(2, 'verano'); }
  else { poner(6 - abundancia, 'completa'); poner(2, 'parcial'); }
}

/** Una oferta más, de lo que ya sabes hacer y mejor pagada. */
function oportunidad(ctx: Contexto, { empresa, oficio }: { empresa?: string; oficio?: string } = {}) {
  const { mundo } = ctx, d = mundo.datos.trabajo, antes = d.ofertas, hechas = d.entrevistas;
  if (oficio) {
    d.ofertas = [{ ...crearOferta(ctx, oficioPorId(oficio), 'completa', popularidadDe(mundo) >= FAMOSO ? 1 : 0), llaman: true }, ...antes];
    d.entrevistas = Math.min(hechas, ENTREVISTAS_POR_ANIO - 1);
    return;
  }
  nuevasOfertas(ctx);
  const mejor = d.ofertas.filter((o) => o.jornada === 'completa' && !antes.some((x) => x.oficio === o.oficio)).sort((a, b) => b.sueldo - a.sueldo)[0];
  d.ofertas = mejor ? [{ ...mejor, ...(empresa && { empresa }), sueldo: Math.round((mejor.sueldo * 1.12) / 10) * 10 }, ...antes] : antes;
  d.entrevistas = Math.min(hechas, ENTREVISTAS_POR_ANIO - 1);
}

/** Lo que puedes hacer ahora: unas horas si eres menor, estudias en clase o ya cobras una pensión. */
const jornadaPosible = (mundo: Mundo): Jornada => (mundo.datos.trabajo.jubilacion || edadDe(mundo, protagonista(mundo)) < 18 || enClase(mundo) ? 'parcial' : 'completa');
/** Lo que encuentras se añade a lo que ya había. */
function sumarOfertas(mundo: Mundo, nuevas: Oferta[]) {
  const d = mundo.datos.trabajo;
  for (const x of d.ofertas) delete x.nueva;
  d.ofertas = [...nuevas.map((x) => ({ ...x, nueva: true as const })), ...d.ofertas];
}
/** Lo que buscaste el año pasado y no había. */
function avisoBusqueda(ctx: Contexto) {
  const { mundo, azar } = ctx, d = mundo.datos.trabajo, b = d.busco;
  if (!b || motivoNoTrabajar(mundo) || motivoNoBuscarOficio(mundo, b.oficio)) return;
  const o = oficioPorId(b.oficio), jornada = jornadaPosible(mundo), nombre = nombrePuesto(o.id, 0, protagonista(mundo)).toLowerCase();
  if ((jornada === 'parcial' && !o.parcial) || !azar.ocurre(probabilidadHaya(mundo, o) * (b.curriculum ? 0.85 : 0.6))) return;
  const oferta = crearOferta(ctx, o, jornada), llaman = !!b.curriculum && !leFalta(mundo, oferta) && !motivoIdioma(mundo, oferta) && azar.ocurre(probabilidadLlamada(mundo, oferta) + 0.15);
  sumarOfertas(mundo, [{ ...oferta, ...(llaman && { llaman: true as const }) }]);
  d.busco = null;
  ctx.emitir('diario.anotar', { texto: llaman ? `${oferta.empresa} ha encontrado tu currículum y quiere verte: buscan a alguien de ${nombre}.` : `Ha salido una oferta de ${nombre}, lo que buscabas el año pasado.`, importante: true });
}

/** Trabajo de todo el día y clases a la vez: hay que decidir. Los clubes cuadran los entrenamientos de sus menores con el instituto. */
const chocan = (mundo: Mundo) => mundo.datos.trabajo.empleo?.jornada === 'completa' && !mundo.datos.atleta.equipo?.menor && enClase(mundo);
function compaginar(ctx: Contexto) {
  const { mundo } = ctx, c = mundo.datos.estudios.curso, e = mundo.datos.trabajo.empleo;
  if (!c || !e || c.compagina || !chocan(mundo) || protagonista(mundo).fallecimiento) return;
  c.compagina = true;
  const o = oficioPorId(e.oficio);
  ctx.emitir('decision.plantear', {
    origen: 'trabajo', sucesoId: 'compaginar', espera: true,
    texto: 'Trabajas a jornada completa y tienes clases. No hay horas para las dos cosas: algo tendrá que ceder.',
    opciones: [
      // Un contrato con un club, el ejército o un cargo no se deja de un día para otro: se hace desde su apartado.
      ...(o.aparte ? [] : [{ id: 'media', texto: 'Pedir media jornada', detalle: 'La empresa puede decir que no' }, { id: 'dejarTrabajo', texto: 'Dejar el trabajo' }]),
      ...(edadDe(mundo, protagonista(mundo)) < leyesDe(mundo).escolar ? [] : [{ id: 'dejarEstudios', texto: 'Dejar los estudios', detalle: 'Se guardan los cursos aprobados' }]),
      { id: 'seguir', texto: 'Seguir con las dos cosas', detalle: 'Mucho más estrés y peores notas' },
    ],
  });
}
function trasCompaginar(ctx: Contexto, opcion: string) {
  const { mundo, azar } = ctx, e = mundo.datos.trabajo.empleo, nota = (texto: string, importante = false) => ctx.emitir('diario.anotar', { texto, importante });
  if (!e) return;
  if (opcion === 'dejarTrabajo') { const { empresa } = e; salir(ctx); return nota(`Has dejado ${empresa} para estudiar. El primer lunes te has despertado a la hora de siempre.`, true); }
  if (opcion === 'dejarEstudios') return ctx.emitir('estudios.deja', { texto: 'Has dejado los estudios para seguir trabajando. Los cursos aprobados se guardan.' });
  if (opcion === 'media') {
    if (azar.ocurre(conSuerte(mundo, limitar(0.5 + (e.rendimiento - 50) / 130 + (cercaniaJefe(mundo) - 40) / 200 + (e.fijo ? 0.12 : -0.1), 0.1, 0.92)))) { e.jornada = 'parcial'; return nota(`${e.empresa} te ha dado media jornada para que puedas estudiar. La mitad de sueldo y las tardes para los apuntes.`, true); }
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -3 });
    ctx.emitir('decision.plantear', { origen: 'trabajo', sucesoId: 'compaginar', espera: true, texto: `${e.empresa} te ha dicho que no: te necesitan todo el día. ¿Qué haces?`, opciones: [{ id: 'dejarTrabajo', texto: 'Dejar el trabajo' }, ...(edadDe(mundo, protagonista(mundo)) < leyesDe(mundo).escolar ? [] : [{ id: 'dejarEstudios', texto: 'Dejar los estudios' }]), { id: 'seguir', texto: 'Seguir con las dos cosas', detalle: 'Mucho más estrés y peores notas' }] });
    return;
  }
  nota('Vas a trabajar todo el día y a estudiar a la vez. Has comprado una cafetera más grande.');
}
/** Un año entero con las dos cosas pasa factura. */
function desgaste(ctx: Contexto) {
  const { mundo, azar } = ctx, estres = mundo.datos.estres[mundo.protagonistaId] ?? 0;
  if (!chocan(mundo) || estres < 60 || !azar.ocurre((estres - 45) / 90)) return;
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6, salud: -3 });
  ctx.emitir('estudios.refuerza', { puntos: -0.5 });
  ctx.emitir('trabajo.rinde', { puntos: -6 });
  ctx.emitir('diario.anotar', { texto: azar.elegir(['Te has dormido en clase, con el uniforme del trabajo puesto. No puedes con todo.', 'Has entregado un trabajo de clase a tu jefe y un informe del trabajo a tu profesor. Necesitas parar.', 'Llevas meses durmiendo cinco horas. El cuerpo te ha dado un aviso y te has tenido que sentar en la calle.']) });
}

function entrar(ctx: Contexto, oferta: Entrada, fijo: boolean, rendimiento = 50) {
  const { mundo, azar } = ctx;
  const datos = mundo.datos.trabajo;
  if (datos.empleo) salir(ctx);
  const { oficio, puesto, empresa, sueldo, jornada } = oferta, ficha = oficioPorId(oficio);
  const { horas, turno, ventajas } = { ...sortearCondiciones(azar, paisDe(mundo), ficha, puesto), ...oferta };
  datos.empleo = { oficio, puesto, empresa, sueldo: legal(mundo, ficha, sueldo), jornada, horas, turno, ventajas, desde: mundo.anio, puestoDesde: mundo.anio, rendimiento, fijo, solidez: firme(ficha) ? 100 : azar.entero(45, 90), avisos: 0 };
  datos.paro = null;
  const edad = edadDe(mundo, protagonista(mundo));
  // En un equipo deportivo se comparte vestuario con gente de tu edad.
  const compite = COMPITEN.has(oficio), deEquipo = () => ({ papel: 'trabajo' as const, ...vestuario(mundo, oficio), edad: compite ? azar.entero(19, 33) : Math.round(limitar(edad + azar.entero(-8, 14), 18, 64)) });
  renovarEntorno(ctx, 'trabajo', [{ papel: 'jefe', edad: azar.entero(32, 62) }, ...(jornada === 'completa' && azar.ocurre(0.5) ? [{ papel: 'directivo' as const, edad: azar.entero(40, 64) }] : []), ...(jornada === 'completa' && CON_CLIENTES.has(ficha.sector) && azar.ocurre(0.6) ? [{ papel: 'cliente' as const, edad: azar.entero(25, 70) }] : []), deEquipo(), ...Array.from({ length: azar.entero(EQUIPO[jornada][0], EQUIPO[jornada][1]) - 1 }, deEquipo)]);
  emplear(ctx, datos.empleo);
  ctx.emitir('trabajo.empieza', { empresa });
  compaginar(ctx);
}

const COMPITEN = new Set(['futbolista', 'deportista']);
/** Los equipos son de hombres o de mujeres. En un deporte individual, quien trabaja contigo puede ser cualquiera (D-227). */
const vestuario = (mundo: Mundo, oficio: string): { sexo?: Sexo } => (COMPITEN.has(oficio) && mundo.datos.atleta.equipo ? { sexo: protagonista(mundo).sexo } : {});
/** Aquí nadie despide ni renueva: deciden las normas, el mando o las urnas. */
const firme = (o: Oficio) => !!o.oposicion || !!o.aparte;
/** Donde se trata siempre con los mismos clientes. */
const CON_CLIENTES = new Set<Sector>(['comercio', 'oficina', 'finanzas', 'derecho', 'servicios', 'comunicacion', 'tecnologia', 'tecnicos']);
/** Quienes trabajan contigo tienen su puesto en tu misma empresa. */
function emplear(ctx: Contexto, { empresa, oficio }: MiEmpleo) {
  const { mundo } = ctx, { sector } = oficioPorId(oficio);
  // En un deporte individual, tu gente es quien te prepara y quien lleva tus asuntos.
  const enDeporte = (papel: string) => (oficio === 'exotico' ? { trabajo: ['exotico', 'exotico', 'camarero', 'tecnicoSonido', 'vigilante'], jefe: ['camarero'], directivo: ['camarero'] }[papel] : !COMPITEN.has(oficio) ? undefined : papel === 'jefe' ? ['entrenadorDeportivo'] : papel === 'directivo' ? ['representante'] : mundo.datos.atleta.individual ? ['representante', 'entrenador', 'fisioterapeuta', 'deportista'] : [oficio]);
  for (const papel of ['directivo', 'jefe', 'trabajo'] as const) for (const id of conPapel(mundo, papel)) if (mundo.datos.ocupaciones.de[id]?.empleo?.empresa !== empresa) colocar(ctx, id, { ...(enDeporte(papel) && { oficios: enDeporte(papel)! }), empresa, sector, manda: papel === 'directivo' ? 'dirige' : papel === 'jefe' });
}
/** El equipo cambia poco a poco: quien se va, quien llega y quien acaba mandando. */
function cubrir(ctx: Contexto, papel: 'trabajo' | 'jefe'): string {
  const { mundo, azar } = ctx, e = mundo.datos.trabajo.empleo!, edad = edadDe(mundo, protagonista(mundo));
  const compite = COMPITEN.has(e.oficio), deDentro = papel === 'jefe' && !compite ? conPapel(mundo, 'trabajo').filter((id) => edadDe(mundo, persona(mundo, id)) >= 30) : [];
  if (deDentro.length && azar.ocurre(0.5)) {
    const id = azar.elegir(deDentro);
    vinculoCon(mundo, id)!.papel = 'jefe';
    colocar(ctx, id, { empresa: e.empresa, manda: true });
    apuntarHito(mundo, id, `Se hizo cargo del equipo en ${e.empresa}`);
    return `${persona(mundo, id).nombre}, del equipo, ocupa ahora su puesto`;
  }
  const nuevo = llegar(ctx, { papel, ...(papel === 'trabajo' && vestuario(mundo, e.oficio)), edad: papel === 'jefe' ? azar.entero(36, 60) : compite ? azar.entero(18, 31) : Math.round(limitar(edad + azar.entero(-10, 12), 18, 62)) });
  emplear(ctx, e);
  return `${nuevo.nombre} ocupa ahora su puesto`;
}
const SE_VA: Partial<Record<CambioLaboral, string>> = { cambio: 'se va a otra empresa', despido: 'se ha quedado sin trabajo', jubilacion: 'se jubila', negocio: 'se va para abrir su propio negocio' };
const CONTRATAN = 0.12;

/** Da su puesto a quien ya trabajaba cuando la partida sigue con esa persona. */
export function incorporarse(ctx: Contexto, oferta: Entrada, desde: number) {
  entrar(ctx, oferta, true, 56);
  Object.assign(ctx.mundo.datos.trabajo.empleo!, { desde, puestoDesde: desde });
}
export const buscarOfertas = (ctx: Contexto) => nuevasOfertas(ctx);

/** Cierra el empleo actual y lo apunta en tu historial. */
function salir(ctx: Contexto) {
  const { mundo } = ctx;
  const datos = mundo.datos.trabajo, e = datos.empleo!;
  datos.historial.push({ oficio: e.oficio, puesto: e.puesto, empresa: e.empresa, desde: e.desde, hasta: mundo.anio });
  datos.empleo = null;
  renovarEntorno(ctx, 'trabajo', []);
}

function despedir(ctx: Contexto, texto: string) {
  const { mundo } = ctx;
  const datos = mundo.datos.trabajo, e = datos.empleo!;
  const anios = Math.max(0.5, mundo.anio - e.desde), anual = e.sueldo * FRACCION[e.jornada];
  const indemnizacion = Math.round(Math.min(anual, (anual / 365) * (e.fijo ? 20 : 12) * anios));
  salir(ctx);
  ctx.emitir('dinero.mueve', { concepto: 'Indemnización', importe: indemnizacion });
  if (datos.cotizadosParo >= 1 && subsidio(paisDe(mundo))) {
    datos.paro = { meses: Math.min(24, Math.floor(datos.cotizadosParo * 4)), base: anual };
    datos.cotizadosParo = 0;
  }
  if (/bajo rendimiento|plantilla|reorganiz/.test(texto)) ctx.emitir('demanda.motivo', { tipo: 'despido', contra: e.empresa, peso: /bajo/.test(texto) ? 0.8 : 1 });
  if (/bajo rendimiento/.test(texto)) ctx.emitir('reputacion.cambia', { puntos: -5 });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -12 });
  ctx.emitir('diario.anotar', { texto: `${texto} Te llevas ${enMoneda(mundo, indemnizacion)} de indemnización${datos.paro ? ` y tienes ${datos.paro.meses} meses de paro` : ''}.`, importante: true });
}

/** `sigue`: cobras la pensión y conservas el puesto unas horas. */
function jubilarse(ctx: Contexto, sigue = false) {
  const { mundo } = ctx;
  const datos = mundo.datos.trabajo;
  const pension = pensionEstimada(mundo), minima = pensionMinima(mundo);
  if (datos.empleo && sigue) datos.empleo.jornada = 'parcial';
  else if (datos.empleo) salir(ctx);
  datos.paro = null;
  datos.ofertas = [];
  // Sin los años cotizados que pide el país solo queda la pensión no contributiva.
  datos.jubilacion = { desde: mundo.anio, pension: pension || minima };
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 8 });
  ctx.emitir('diario.anotar', { texto: sigue ? `Te has jubilado sin irte del todo: sigues unas horas en ${datos.empleo!.empresa} y cobras ${enMoneda(mundo, pensionCobrada(mundo))} de pensión al año.` : pension ? `Te has jubilado. Cobrarás ${enMoneda(mundo, pension)} al año.` : minima ? `Has empezado a cobrar la pensión no contributiva: ${enMoneda(mundo, minima)} al año, porque no llegas a los ${laboralDe(paisDe(mundo)).minimo} años cotizados.` : 'Has dejado de trabajar. No has cotizado bastante para cobrar una pensión, así que toca vivir de lo tuyo y de los tuyos.', importante: true });
}

/** Dos años seguidos sin poder trabajar dan derecho a una pensión. */
function incapacitar(ctx: Contexto, cobraba: number) {
  const { mundo } = ctx;
  const pension = pensionEn(paisDe(mundo), cobraba * 0.8);
  salir(ctx);
  Object.assign(mundo.datos.trabajo, { paro: null, ofertas: [], jubilacion: { desde: mundo.anio, pension, incapacidad: true } });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -8 });
  ctx.emitir('diario.anotar', { texto: `Te han reconocido la incapacidad permanente. Dejas de trabajar y cobrarás ${enMoneda(mundo, pension)} al año.`, importante: true, tipo: 'salud' });
}

function subirPuesto(ctx: Contexto, e: MiEmpleo) {
  const { mundo, azar } = ctx;
  const yo = protagonista(mundo);
  e.puesto += 1;
  e.puestoDesde = mundo.anio;
  e.sueldo = Math.max(Math.round(e.sueldo * 1.08), sueldoDe(azar, oficioPorId(e.oficio), e.puesto, paisDe(mundo), ciudadDe(mundo)));
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 11 });
  ctx.emitir('reputacion.cambia', { puntos: 3 });
  ctx.emitir('diario.anotar', { texto: `Te han ascendido a ${nombrePuesto(e.oficio, e.puesto, yo).toLowerCase()}. Ahora cobras ${enMoneda(mundo, e.sueldo)} al año.`, importante: true });
}

function bajarPuesto(ctx: Contexto, e: MiEmpleo, motivo: string) {
  const { mundo, azar } = ctx, yo = protagonista(mundo);
  e.puesto -= 1;
  e.puestoDesde = mundo.anio;
  e.avisos = 0;
  e.sueldo = legal(mundo, oficioPorId(e.oficio), Math.min(e.sueldo, sueldoDe(azar, oficioPorId(e.oficio), e.puesto, paisDe(mundo), ciudadDe(mundo))));
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -8 });
  ctx.emitir('diario.anotar', { texto: `Te han quitado responsabilidades ${motivo}. Vuelves a trabajar como ${nombrePuesto(e.oficio, e.puesto, yo).toLowerCase()}.`, importante: true });
}

/** Llevarte bien con quien dirige la empresa abre puertas. */
const cercaniaDirectivo = (mundo: Mundo) => { const id = conPapel(mundo, 'directivo')[0]; return id ? limitar((vinculoCon(mundo, id)!.cercania - 40) / 500, -0.03, 0.08) : 0; };
const cercaniaJefe = (mundo: Mundo) => { const id = conPapel(mundo, 'jefe')[0]; return id ? vinculoCon(mundo, id)!.cercania : 40; };

/** Rendimiento al que tiendes con tu carácter, tu ánimo y tu esfuerzo. */
/** Lo que tu talento abre o cierra el siguiente escalón: en lo que exige un don, a lo más alto no llega cualquiera. */
function porTalento(mundo: Mundo, e: MiEmpleo): number {
  const o = oficioPorId(e.oficio), c = caracterDe(mundo, mundo.protagonistaId);
  if (firme(o)) return 1;
  const manda = soltura(c, 'liderazgo'), sabe = o.habilidad ? soltura(c, o.habilidad) : 32 + (c.atributos[o.atributo] - 50) * 0.4;
  return limitar(0.35 + manda / 70 + (sabe - 30) / (e.puesto >= 1 ? 45 : 90), e.puesto >= 1 ? 0.12 : 0.4, 1.7);
}

export function rendimientoPrevisto(mundo: Mundo): number {
  const e = mundo.datos.trabajo.empleo!;
  const o = oficioPorId(e.oficio), yo = mundo.protagonistaId;
  const c = caracterDe(mundo, yo), { atributos } = c;
  return limitar(
    37 + (atributos[o.atributo] - 50) * 0.45 + (o.atributo === 'inteligencia' ? 0 : (atributos.inteligencia - 50) * 0.06) + valorFormacion(mundo, o) * 24 + (satisfaccionDe(mundo) - 54) * 0.13 + (ambienteDe(mundo) - 48) * 0.07 + (atributos.disciplina - 50) * 0.2 + (o.habilidad ? (soltura(c, o.habilidad) - 16) * 0.24 : 0) + porRasgos(mundo, yo, 'trabajo')
    + (e.puesto > 0 ? (soltura(c, 'liderazgo') - 18) * 0.12 : 0) - Math.max(0, (mundo.datos.estres[yo] ?? 0) - 55) * 0.35
    + { poco: -16, normal: 0, mucho: 13 }[mundo.datos.trabajo.esfuerzo] + (felicidadDe(mundo, yo) - 60) * 0.2 + Math.min(0, saludDe(mundo, yo) - 45) * 0.4
    + Math.min(15, (mundo.datos.trabajo.experiencia[o.id] ?? 0) * 2.5) + (cercaniaJefe(mundo) - 40) * 0.12 - (mundo.datos.estudios.curso ? 5 : 0), 3, 98);
}

function anioDeTrabajo(ctx: Contexto, e: MiEmpleo) {
  const { mundo, azar } = ctx;
  const datos = mundo.datos.trabajo;
  const yo = protagonista(mundo), o = oficioPorId(e.oficio);
  const { baja, incapaz } = mundo.datos.enfermedades, jubilado = !!datos.jubilacion;
  // De baja se cobra el 75 % del sueldo.
  const fraccion = FRACCION[e.jornada], cobra = Math.round(e.sueldo * fraccion * (1 - baja * 0.25));
  ctx.emitir('dinero.mueve', { concepto: 'Sueldo', importe: cobra });
  if (baja >= 0.25) ctx.emitir('diario.anotar', { texto: `Has pasado de baja ${Math.round(baja * 12)} meses.`, tipo: 'salud', menor: true });
  const ahorro = e.jornada === 'verano' ? 0 : e.ventajas.reduce((n, v) => n + (v === 'guarderia' && encajaConHijos(mundo) === null ? 0 : VENTAJAS[v].dinero), 0) * fraccion;
  if (ahorro) ctx.emitir('dinero.mueve', { concepto: 'Ventajas de tu empresa', importe: renta(mundo, ahorro) });
  if (e.ventajas.includes('objetivos') && e.rendimiento >= 60 && e.jornada !== 'verano') ctx.emitir('dinero.mueve', { concepto: 'Prima por objetivos', importe: (cobra * (e.rendimiento - 40)) / 750 });
  if (jubilado && edadDe(mundo, yo) >= TOPE_ACTIVO) { salir(ctx); return ctx.emitir('diario.anotar', { texto: `Has dejado ${e.empresa} para siempre. Te han regalado un reloj, por si algún día te hace falta.`, importante: true }); }
  if (incapaz >= 2 && e.jornada !== 'verano' && !jubilado) return incapacitar(ctx, cobra);
  const cotiza = e.jornada === 'verano' ? 0.2 : 1;
  datos.cotizados = Math.round((datos.cotizados + cotiza) * 10) / 10;
  datos.cotizadosParo = Math.round((datos.cotizadosParo + cotiza) * 10) / 10;
  datos.experiencia[o.id] = Math.round(((datos.experiencia[o.id] ?? 0) + fraccion) * 10) / 10;
  if (e.jornada !== 'verano' && !jubilado) datos.bases = [...datos.bases, cobra].slice(-25);

  if (e.jornada === 'verano') {
    salir(ctx);
    return ctx.emitir('diario.anotar', { texto: `Se ha acabado tu trabajo de verano como ${nombrePuesto(o.id, 0, yo).toLowerCase()}. Has ganado ${enMoneda(mundo, cobra)}.`, menor: true });
  }
  const { sexo } = vestuario(mundo, e.oficio);
  if (sexo) for (const id of conPapel(mundo, 'trabajo')) if (persona(mundo, id).sexo !== sexo) { dejarDeCoincidir(ctx, id); cubrir(ctx, 'trabajo'); }
  const equipo = conPapel(mundo, 'trabajo').length, [minimo, maximo] = EQUIPO[e.jornada];
  // Lo que el cuerpo ya no aguanta.
  if (o.hasta && edadDe(mundo, yo) >= o.hasta && !o.aparte) return despedir(ctx, `A los ${edadDe(mundo, yo)} años el cuerpo ya no te sigue, y has dejado de trabajar como ${nombrePuesto(o.id, e.puesto, yo).toLowerCase()}.`);
  if (!conPapel(mundo, 'jefe').length) cubrir(ctx, 'jefe');
  if (equipo < minimo - 1 || (equipo < maximo && rachaParo(mundo) < 1.3 && azar.ocurre(CONTRATAN))) {
    const nuevo = llegar(ctx, { papel: 'trabajo', ...vestuario(mundo, e.oficio), edad: COMPITEN.has(e.oficio) ? azar.entero(18, 32) : Math.round(limitar(edadDe(mundo, yo) + azar.entero(-12, 10), 18, 62)) });
    emplear(ctx, e);
    ctx.emitir('diario.anotar', { texto: 'Ha llegado {persona} al equipo.', tipo: 'amistad', personas: [nuevo.id], menor: true });
  }
  // Quien ha cambiado de empresa por su cuenta mientras seguía a tu lado vuelve a tener su puesto aquí.
  emplear(ctx, e);
  e.rendimiento = Math.round(limitar(e.rendimiento + (rendimientoPrevisto(mundo) - e.rendimiento) * 0.5 - baja * 8 + azar.normal(5)));
  const animo = (e.rendimiento - 50) / 22 + (cercaniaJefe(mundo) - 40) / 25 - o.estres * 0.8 + 0.5 + (satisfaccionDe(mundo) - 54) / 18 + { poco: 1, normal: 0, mucho: -1.8 }[datos.esfuerzo];
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: Math.round(animo * 10) / 10, salud: o.estres === 3 && datos.esfuerzo === 'mucho' ? -1 : 0 });
  ctx.emitir('persona.aprende', { personaId: yo.id, ...(o.habilidad && { habilidad: [o.habilidad, e.ventajas.includes('cursos') ? 3.2 : 2.4] as [typeof o.habilidad, number]}), atributos: { [o.atributo]: DE_OFICIO, disciplina: DE_TRABAJAR[datos.esfuerzo] + (o.atributo === 'disciplina' ? DE_OFICIO : 0) } });
  if (e.puesto > 0) ctx.emitir('persona.aprende', { personaId: yo.id, habilidad: ['liderazgo', 1.6 + e.puesto * 0.5]});
  if (o.sector === 'comercio' || o.atributo === 'carisma') ctx.emitir('persona.aprende', { personaId: yo.id, habilidad: [o.sector === 'comercio' ? 'negocios' : 'social', 1.4]});

  const crisis = rachaParo(mundo), empresa = e.empresa;
  if (!firme(o)) {
    e.solidez = Math.round(limitar(e.solidez + azar.normal(9) + (62 - e.solidez) * 0.1 - (crisis - 1) * 10, 0, 100));
    if (!e.fijo) {
      if (azar.ocurre(limitar(0.62 - e.rendimiento / 100, 0.05, 0.6) * Math.sqrt(crisis))) return despedir(ctx, `${empresa} no te ha renovado el contrato.`);
      e.fijo = true;
      ctx.emitir('diario.anotar', { texto: `${empresa} te ha hecho un contrato indefinido.`, menor: true });
    } else {
      if (e.rendimiento < 38) {
        // Primero avisan; después quitan responsabilidades o despiden.
        if (!e.avisos) { if (azar.ocurre(0.6)) { e.avisos = 1; ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -4 }); ctx.emitir('diario.anotar', { texto: `${empresa} te ha dado un aviso por escrito: esperan más de ti.` }); } }
        else if (e.puesto > 0 && azar.ocurre(0.3)) bajarPuesto(ctx, e, 'por no llegar a lo que pedían');
        else if (azar.ocurre((e.rendimiento < 25 ? 0.55 : 0.3) * crisis)) return despedir(ctx, `${empresa} te ha despedido por bajo rendimiento.`);
      } else if (e.rendimiento >= 50) e.avisos = 0;
      if (e.solidez < 12 && azar.ocurre(0.5)) return despedir(ctx, `${empresa} ha cerrado para siempre.`);
      if (azar.ocurre((e.solidez < 30 ? 0.08 : e.solidez < 50 ? 0.03 : 0.012) * crisis)) return despedir(ctx, `${empresa} ${azar.elegir(['ha recortado plantilla y te ha tocado', 'se ha reorganizado y tu puesto ha desaparecido', 'ha perdido a su mayor cliente y ha tenido que despedir'])}.`);
    }
  }
  const anios = mundo.anio - e.puestoDesde, siguiente = e.puesto < o.puestos.length - 1;
  if (o.aparte) return;
  e.sueldo = legal(mundo, o, e.sueldo);
  if (siguiente && !jubilado && e.jornada === 'completa' && anios >= 3 && e.rendimiento >= 70 && experienciaEn(mundo, o) >= (e.puesto + 1) * 2 && azar.ocurre(limitar((0.03 + (e.rendimiento - 70) / 380 + porRasgos(mundo, yo.id, 'ascenso') + cercaniaDirectivo(mundo)) * porTalento(mundo, e), 0.005, 0.5))) subirPuesto(ctx, e);
  // En las malas rachas no hay subidas.
  else if (!vacasFlacas(mundo) && e.sueldo < sueldoAqui(mundo, o.puestos[e.puesto]!.sueldo) * 1.14) e.sueldo = Math.round((e.sueldo * (1.001 + e.rendimiento / 20_000)) / 10) * 10;
}

/** Condiciones para pedir algo a tu empresa. */
export function motivoNoPedir(mundo: Mundo, tipo: 'aumento' | 'ascenso'): string | null {
  const { empleo: e, gestion } = mundo.datos.trabajo;
  if (!e) return 'No tienes trabajo';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (e.jornada !== 'completa') return 'Solo con jornada completa';
  const o = oficioPorId(e.oficio);
  if (o.aparte) return tipo === 'aumento' ? 'Tu sueldo lo fijan las normas' : o.aparte === 'ejercito' ? 'Los ascensos se piden en el apartado del ejército' : o.aparte === 'deporte' ? 'En el deporte se asciende con resultados' : o.aparte === 'mision' ? 'Se asciende cumpliendo misiones' : 'En política se asciende con votos';
  if (gestion === mundo.anio) return 'Este año ya has hecho una petición';
  if (tipo === 'aumento') return o.oposicion ? 'Los sueldos públicos no se negocian' : mundo.anio - e.desde < 1 ? 'Acabas de llegar: espera un año' : e.sueldo >= sueldoAqui(mundo, o.puestos[e.puesto]!.sueldo) * 1.25 ? 'Ya cobras lo máximo para tu puesto' : null;
  return e.puesto >= o.puestos.length - 1 ? 'Estás en lo más alto de este oficio' : mundo.anio - e.puestoDesde < 2 ? 'Necesitas dos años en tu puesto actual' : experienciaEn(mundo, o) < (e.puesto + 1) * 2 ? 'Te falta experiencia en el oficio' : null;
}

export const probabilidadPeticion = (mundo: Mundo, tipo: 'aumento' | 'ascenso'): number => {
  const e = mundo.datos.trabajo.empleo!, yo = mundo.protagonistaId;
  return limitar((tipo === 'aumento' ? 0.12 : -0.08) + (e.rendimiento - 50) / 130 + (cercaniaJefe(mundo) - 40) / 260 + (caracterDe(mundo, yo).atributos.carisma - 50) / 350 + porRasgos(mundo, yo, 'ascenso'), 0.02, 0.85) * (tipo === 'ascenso' ? Math.min(1.15, porTalento(mundo, e)) : 1);
};

/** Media jornada para cuidar de alguien o para ir terminando. */
export function motivoNoJornada(mundo: Mundo): string | null {
  const { empleo: e, jubilacion } = mundo.datos.trabajo;
  if (!e || e.jornada === 'verano') return 'No tienes trabajo';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  if (oficioPorId(e.oficio).aparte) return 'En este trabajo no hay media jornada';
  if (jubilacion) return 'Ya trabajas solo unas horas';
  if (e.jornada === 'parcial') return null;
  return !e.fijo ? 'Necesitas un contrato indefinido' : encajaConHijos(mundo) === null && edadDe(mundo, protagonista(mundo)) < 55 ? 'Es para quien tiene hijos menores de 12 años o ha cumplido 55' : null;
}
/** Cobrar la pensión y seguir unas horas en tu puesto. */
export function motivoNoActiva(mundo: Mundo): string | null {
  const { empleo: e, jubilacion, cotizados } = mundo.datos.trabajo, edad = edadDe(mundo, protagonista(mundo));
  if (!e || jubilacion) return 'No tienes trabajo';
  if (firme(oficioPorId(e.oficio))) return 'En un puesto público no se puede';
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  return edad < edadJubilacion(mundo) ? `Podrás a los ${edadJubilacion(mundo)} años` : cotizados < laboralDe(paisDe(mundo)).minimo ? 'Te faltan años cotizados' : edad >= TOPE_ACTIVO ? 'A tu edad ya no es posible' : null;
}

/** Empiezas en un puesto que has conseguido tú. */
function empezar(ctx: Contexto, oferta: Oferta, rendimiento: number) {
  const { mundo } = ctx, datos = mundo.datos.trabajo, anterior = datos.empleo, yo = protagonista(mundo), puesto = nombrePuesto(oferta.oficio, oferta.puesto, yo).toLowerCase();
  entrar(ctx, oferta, oferta.indefinido, rendimiento);
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 9 });
  ctx.emitir('diario.anotar', {
    texto: `${anterior ? `Has dejado ${anterior.empresa} y empiezas` : 'Te han dado el trabajo: empiezas'} como ${puesto} en ${oferta.empresa}${oferta.jornada === 'verano' ? ' durante el verano' : oferta.jornada === 'parcial' ? ', a media jornada' : ''}.`,
    importante: oferta.jornada === 'completa' || Object.keys(datos.experiencia).length === 0,
  });
}
/** Lo que se consigue negociando: carisma, mano para los negocios y lo que ya se sabe de ti. */
export function probabilidadNegociar(mundo: Mundo): number {
  const c = caracterDe(mundo, mundo.protagonistaId);
  return limitar(0.34 + (c.atributos.carisma - 50) / 170 + (soltura(c, 'negocios') - 18) / 170 + mundo.datos.carrera.prestigio / 320, 0.08, 0.88);
}
function decidirOferta(ctx: Contexto, opcionId: string) {
  const { mundo, azar } = ctx, datos = mundo.datos.trabajo, dado = datos.enMano;
  datos.enMano = null;
  if (!dado) return;
  const { oferta, rendimiento } = dado;
  if (opcionId === 'rechazar') return ctx.emitir('diario.anotar', { texto: `Has rechazado el puesto en ${oferta.empresa}. Han dicho que lo entendían, con cara de no entenderlo.`, menor: true });
  if (opcionId === 'negociar') {
    if (azar.ocurre(conSuerte(mundo, probabilidadNegociar(mundo)))) {
      oferta.sueldo = Math.round((oferta.sueldo * (1.04 + azar.decimal() * 0.07)) / 10) * 10;
      ctx.emitir('diario.anotar', { texto: `Has negociado bien: ${oferta.empresa} sube la oferta a ${enMoneda(mundo, oferta.sueldo)} al año.`, menor: true });
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: ['negocios', 1.5] });
    } else if (azar.ocurre(0.15)) {
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
      return ctx.emitir('diario.anotar', { texto: `Has pedido más sueldo y ${oferta.empresa} se lo ha dado a la siguiente persona de la lista, que no pedía nada.`, importante: true });
    } else ctx.emitir('diario.anotar', { texto: `Has pedido más sueldo. ${oferta.empresa} no se ha movido, pero el puesto sigue siendo tuyo.`, menor: true });
  }
  empezar(ctx, oferta, rendimiento);
}

export const trabajo: Sistema = {
  id: 'trabajo',

  iniciar: ({ mundo }) => void (mundo.datos.trabajo = structuredClone(nadie)),

  anual(ctx) {
    const { mundo } = ctx;
    const yo = protagonista(mundo), edad = edadDe(mundo, yo);
    if (yo.fallecimiento || edad < edadTrabajar(mundo)) return;
    const datos = mundo.datos.trabajo;
    if (datos.jubilacion) {
      ctx.emitir('dinero.mueve', { concepto: 'Pensión', importe: pensionCobrada(mundo) });
      if (datos.empleo) anioDeTrabajo(ctx, datos.empleo);
      return nuevasOfertas(ctx);
    }
    if (datos.empleo) anioDeTrabajo(ctx, datos.empleo);
    else if (datos.paro) {
      ctx.emitir('dinero.mueve', { concepto: 'Prestación por desempleo', importe: cobroParo(mundo) });
      datos.paro.meses -= 12;
      // El tiempo de paro cuenta para la jubilación.
      datos.cotizados += 1;
      datos.bases = [...datos.bases, datos.paro.base].slice(-25);
      if (datos.paro.meses <= 0) {
        datos.paro = null;
        ctx.emitir('diario.anotar', { texto: 'Se te ha acabado el paro.', importante: true });
      }
    }
    // Quien lleva su propio negocio cotiza como autónomo, casi siempre por el mínimo.
    const negocio = mundo.datos.empresas.tuyas.length > 0 || mundo.datos.autonomo.actual?.dedicacion === 'completa' || viveDelArte(mundo);
    if (negocio && !datos.empleo) {
      datos.cotizados += 1;
      datos.bases = [...datos.bases, renta(mundo, 15_000)].slice(-25);
    }
    if (!negocio && !datos.empleo && !mundo.datos.estudios.curso && edad >= 20 && edad < jubilacionDe(mundo)) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -3 });
    nuevasOfertas(ctx);
    avisoBusqueda(ctx);
    desgaste(ctx);
    compaginar(ctx);

    const tope = jubilacionDe(mundo) + 2;
    // Un cargo público no tiene edad de retiro.
    if (datos.empleo && oficioPorId(datos.empleo.oficio).aparte === 'politica') return;
    if (edad >= tope + 3 || (edad >= edadJubilacion(mundo) && !datos.empleo)) jubilarse(ctx);
    else if (edad === edadJubilacion(mundo) || edad === tope) {
      ctx.emitir('decision.plantear', {
        origen: 'trabajo', sucesoId: 'jubilacion',
        texto: `Ya puedes jubilarte: ${pensionEstimada(mundo) || pensionMinima(mundo) ? `te quedarían ${enMoneda(mundo, pensionEstimada(mundo) || pensionMinima(mundo))} al año` : 'no cobrarías pensión y vivirías de tus ahorros'}.`,
        opciones: [{ id: 'jubilarse', texto: 'Jubilarte' }, ...(datos.empleo && !firme(oficioPorId(datos.empleo.oficio)) && datos.cotizados >= laboralDe(paisDe(mundo)).minimo ? [{ id: 'activa', texto: 'Jubilarte y seguir unas horas' }] : []), { id: 'seguir', texto: 'Seguir trabajando un tiempo' }],
      });
    }
  },

  propio: true,

  escucha: {
    /** Si sube el mínimo, nadie sigue cobrando ni ofreciendo menos. */
    'ley.aprobada'({ mundo }) {
      const { empleo, ofertas } = mundo.datos.trabajo, minimo = sueldoMinimo(mundo);
      for (const x of [empleo, ...ofertas]) if (x && !oficioPorId(x.oficio).aparte) x.sueldo = Math.max(x.sueldo, minimo);
    },

    'empleo.cambia'(ctx, { personaId, que }) {
      const { mundo } = ctx, { empleo } = mundo.datos.trabajo, papel = vinculoCon(mundo, personaId)?.papel, compite = !!empleo && COMPITEN.has(empleo.oficio), motivo = compite && que === 'cambio' ? 'se va a otro club' : compite && que === 'profesion' ? 'se retira' : SE_VA[que];
      if (!empleo || !motivo || (papel !== 'trabajo' && papel !== 'jefe' && papel !== 'directivo') || protagonista(mundo).fallecimiento) return;
      const p = persona(mundo, personaId), quien = `${papel === 'jefe' ? (p.sexo === 'hombre' ? 'Tu jefe ' : 'Tu jefa ') : ''}${p.nombre}`;
      dejarDeCoincidir(ctx, personaId);
      // Cuando hay recortes, el puesto se queda vacío.
      if (papel === 'directivo') return ctx.emitir('diario.anotar', { texto: `${p.nombre}, que dirigía la empresa, ${motivo}.`, tipo: 'amistad', menor: true });
      const cubre = papel === 'jefe' || que !== 'despido' ? cubrir(ctx, papel) : null;
      ctx.emitir('diario.anotar', { texto: `${quien} ${motivo}.${cubre ? ` ${cubre}.` : ''}`, tipo: 'amistad', menor: true });
    },

    /** Al cambiar de ciudad se deja el empleo. Si había una oferta allí, se empieza. */
    'residencia.cambia'(ctx, { antes, oferta }) {
      const { mundo } = ctx, d = mundo.datos.trabajo;
      // Quien trabaja siempre desde casa se lleva el empleo en la maleta.
      if (d.empleo?.ventajas.includes('remoto') && !oferta) return nuevasOfertas(ctx);
      if (d.empleo) salir(ctx);
      // El paro no se cobra en otro país.
      if (paisDe(mundo).id !== antes.paisId) d.paro = null;
      if (d.jubilacion) return;
      nuevasOfertas(ctx);
      if (!oferta) return;
      const { oficio, puesto, empresa, sueldo } = oferta;
      entrar(ctx, { oficio, puesto, empresa, sueldo, jornada: 'completa' }, false, 54);
    },

    'trabajo.esfuerzo': ({ mundo }, { esfuerzo }) => void (mundo.datos.trabajo.esfuerzo = esfuerzo),

    'trabajo.rinde'({ mundo }, { puntos }) {
      const e = mundo.datos.trabajo.empleo;
      if (e) e.rendimiento = Math.round(limitar(e.rendimiento + puntos));
    },

    'trabajo.entrevista'(ctx, { ofertaId, respuestas }) {
      const { mundo, azar } = ctx;
      const datos = mundo.datos.trabajo;
      const oferta = datos.ofertas.find((o) => o.id === ofertaId);
      const motivo = motivoNoTrabajar(mundo) ?? (oferta ? motivoIdioma(mundo, oferta) ?? leFalta(mundo, oferta) ?? (oferta.llaman ? null : 'Antes tienes que enviar tu candidatura') : 'Esa oferta ya no existe');
      if (motivo || !oferta) throw new Error(motivo ?? '');
      datos.entrevistas += 1;
      datos.ofertas = datos.ofertas.filter((o) => o !== oferta);
      const yo = protagonista(mundo), puesto = nombrePuesto(oferta.oficio, oferta.puesto, yo).toLowerCase();
      hacer(ctx, ENTREVISTA);
      const puntos = respuestas ? preguntasEntrevista(mundo, ofertaId).reduce((n, p, i) => n + (p.opciones[respuestas[i]!]?.vale ?? 0), 0) : 0;
      if (!azar.ocurre(conSuerte(mundo, limitar(probabilidadEntrevista(mundo, oferta) + puntos * VALE_RESPUESTA, 0.03, 0.97)))) {
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -3 });
        ctx.emitir('diario.anotar', {
          texto: `Has ido a una entrevista de ${puesto} en ${oferta.empresa}. ${puntos < 0 ? 'Tus respuestas no les han convencido.' : porQueNo(mundo, oferta)}`,
          menor: true,
        });
        return ctx.emitir('actividad.hecha', { clave: 'entrevista', momentos: ['entrevista'] });
      }
      const rendimiento = 50 + puntos * 2;
      // Un trabajo de unas horas se acepta sobre la marcha; uno de verdad se piensa.
      if (oferta.jornada !== 'completa') return empezar(ctx, oferta, rendimiento);
      datos.enMano = { oferta, rendimiento };
      ctx.emitir('decision.plantear', {
        origen: 'trabajo', sucesoId: 'oferta',
        texto: `Te han elegido: ${oferta.empresa} te ofrece el puesto de ${puesto} por ${enMoneda(mundo, oferta.sueldo)} al año, ${oferta.indefinido ? 'con contrato indefinido' : 'con un contrato temporal'} y ${oferta.horas.toLocaleString('es-ES')} horas a la semana.`,
        opciones: [{ id: 'aceptar', texto: 'Aceptar' }, { id: 'negociar', texto: 'Pedir algo más de sueldo' }, { id: 'rechazar', texto: datos.empleo ? 'Quedarte donde estás' : 'Rechazarlo' }],
      });
    },

    'trabajo.solicitar'(ctx, { ofertaId }) {
      const { mundo, azar } = ctx, datos = mundo.datos.trabajo, oferta = datos.ofertas.find((o) => o.id === ofertaId), motivo = oferta ? motivoNoSolicitar(mundo, oferta) : 'Esa oferta ya no existe';
      if (motivo || !oferta) throw new Error(motivo ?? '');
      hacer(ctx, SOLICITUD);
      datos.solicitudes += 1;
      const puesto = nombrePuesto(oferta.oficio, oferta.puesto, protagonista(mundo)).toLowerCase(), contacto = contactoEn(mundo, oficioPorId(oferta.oficio).sector);
      if (azar.ocurre(conSuerte(mundo, probabilidadLlamada(mundo, oferta)))) {
        oferta.llaman = true;
        return ctx.emitir('diario.anotar', { texto: `${oferta.empresa} ha leído tu candidatura y quiere verte: entrevista para trabajar como ${puesto}.${contacto && azar.ocurre(0.5) ? ` ${persona(mundo, contacto).nombre} había hablado bien de ti.` : ''}`, menor: true });
      }
      datos.ofertas = datos.ofertas.filter((o) => o !== oferta);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -1 });
      ctx.emitir('diario.anotar', { texto: `Tu candidatura en ${oferta.empresa} no ha pasado la primera criba. ${porQueNo(mundo, oferta)}`, menor: true });
    },

    'trabajo.buscar'(ctx, { sector }) {
      const { mundo, azar } = ctx, motivo = motivoNoBuscarSector(mundo, sector);
      if (motivo) throw new Error(motivo);
      hacer(ctx, BUSQUEDA);
      const lista = posiblesOficios(mundo, sector), jornada = jornadaPosible(mundo), nuevas: Oferta[] = [], cuantas = azar.entero(2, 3);
      while (lista.length && nuevas.length < cuantas) { const x = azar.elegirPorPeso(lista); lista.splice(lista.indexOf(x), 1); if (jornada === 'completa' || x.o.parcial) nuevas.push(crearOferta(ctx, x.o, jornada)); }
      sumarOfertas(mundo, nuevas);
      ctx.emitir('diario.anotar', { texto: nuevas.length ? `Has buscado por tu cuenta en ${SECTORES[sector].nombre.toLowerCase()} y has encontrado ${nuevas.length === 1 ? 'una oferta' : `${nuevas.length} ofertas`}.` : `Has buscado en ${SECTORES[sector].nombre.toLowerCase()} y no había nada de unas horas.`, menor: true });
    },

    'trabajo.buscarOficio'(ctx, { oficio }) {
      const { mundo, azar } = ctx, datos = mundo.datos.trabajo, motivo = motivoNoBuscarOficio(mundo, oficio), o = oficioPorId(oficio), nombre = nombrePuesto(oficio, 0, protagonista(mundo)).toLowerCase();
      if (motivo) throw new Error(motivo);
      hacer(ctx, BUSCAR_OFICIO(oficio));
      const p = probabilidadHaya(mundo, o), jornada = jornadaPosible(mundo);
      if (jornada === 'parcial' && !o.parcial && !enClase(mundo) || !azar.ocurre(conSuerte(mundo, p))) {
        datos.busco = { oficio };
        return ctx.emitir('diario.anotar', { texto: `Has buscado trabajo de ${nombre} en ${ciudadDe(mundo).nombre} y este año no hay nada. ${mundo.datos.ocupaciones.paroPais > 14 ? 'Hay mucho paro y cada puesto se lo rifan.' : (o.gusto ?? 0) >= 2 ? 'Es un trabajo que quiere mucha gente y casi no salen plazas.' : 'Puede que el año que viene salga algo.'}`, menor: true });
      }
      const n = Math.max(1, Math.min(4, Math.round(p * 3 + azar.decimal() * 1.6 - 0.4)));
      sumarOfertas(mundo, Array.from({ length: n }, () => crearOferta(ctx, o, jornada === 'parcial' && !o.parcial ? 'completa' : jornada)));
      if (datos.busco?.oficio === oficio) datos.busco = null;
      ctx.emitir('diario.anotar', { texto: `Has buscado trabajo de ${nombre} en ${ciudadDe(mundo).nombre} y has encontrado ${n === 1 ? 'una oferta' : `${n} ofertas`}.`, menor: true });
    },

    'trabajo.curriculum'(ctx, { oficio }) {
      const { mundo } = ctx, { busco } = mundo.datos.trabajo;
      if (busco?.oficio !== oficio || busco.curriculum) throw new Error('Ya no es posible');
      busco.curriculum = true;
      ctx.emitir('diario.anotar', { texto: `Has dejado tu currículum para trabajar de ${nombrePuesto(oficio, 0, protagonista(mundo)).toLowerCase()}. Si sale algo, te llamarán a ti antes.`, menor: true });
    },

    /** Has empezado a estudiar con un trabajo de todo el día. */
    'estudios.empieza': (ctx) => compaginar(ctx),

    /** Las ofertas de este año se prepararon cuando estudiabas: casi todas eran de media jornada o de verano. */
    'estudios.acaba'(ctx) {
      const d = ctx.mundo.datos.trabajo, { entrevistas, solicitudes } = d, buscadas = d.ofertas.filter((o) => o.llaman || o.nueva);
      if (d.jubilacion || protagonista(ctx.mundo).fallecimiento || edadDe(ctx.mundo, protagonista(ctx.mundo)) < 18) return;
      nuevasOfertas(ctx);
      Object.assign(d, { entrevistas, solicitudes, ofertas: [...buscadas, ...d.ofertas.filter((o) => !buscadas.some((x) => x.oficio === o.oficio))] });
    },


    'trabajo.entra'(ctx, { entrada, fijo, rendimiento }) {
      const { mundo, azar } = ctx;
      entrar(ctx, { ...entrada, sueldo: entrada.sueldo ?? sueldoDe(azar, oficioPorId(entrada.oficio), entrada.puesto, paisDe(mundo), ciudadDe(mundo)) }, fijo, rendimiento);
    },
    'trabajo.deja'(ctx, { despido }) { if (ctx.mundo.datos.trabajo.empleo) { if (despido) despedir(ctx, despido); else salir(ctx); } },
    'trabajo.sube'(ctx) { const e = ctx.mundo.datos.trabajo.empleo; if (e && e.puesto < oficioPorId(e.oficio).puestos.length - 1) subirPuesto(ctx, e); },
    'trabajo.incapacita'(ctx) { const e = ctx.mundo.datos.trabajo.empleo; if (e) incapacitar(ctx, e.sueldo); },
    'trabajo.baja'(ctx, { motivo }) { const e = ctx.mundo.datos.trabajo.empleo; if (e && e.puesto > 0) bajarPuesto(ctx, e, motivo); },
    'trabajo.sueldo'({ mundo }, { factor }) { const e = mundo.datos.trabajo.empleo; if (e) e.sueldo = Math.round(Math.max(Math.min(e.sueldo, sueldoMinimo(mundo)), e.sueldo * factor) / 10) * 10; },

    'trabajo.ficha': ({ mundo }, cambios) => { const e = mundo.datos.trabajo.empleo; if (e) Object.assign(e, cambios); },
    /** Se va quien mandaba y llega otra persona. */
    'trabajo.relevo'(ctx) { const { mundo } = ctx; if (!mundo.datos.trabajo.empleo) return; for (const id of conPapel(mundo, 'jefe')) { dejarDeCoincidir(ctx, id); const x = mundo.datos.ocupaciones.de[id]?.empleo; if (x?.empresa) x.empresa = `Club ${nombreLocal(ctx.azar, paisDe(mundo))}`; } cubrir(ctx, 'jefe'); },
    'trabajo.horario': ({ mundo }, cambios) => { const e = mundo.datos.trabajo.empleo; if (e) Object.assign(e, cambios); },
    'trabajo.salva': ({ mundo }, { puntos }) => { const e = mundo.datos.trabajo.empleo; if (e) e.solidez = limitar(e.solidez + puntos); },
    'trabajo.sede'({ mundo }, { empresa }) {
      const e = mundo.datos.trabajo.empleo;
      if (!e) return;
      // Quien trabaja contigo se traslada también.
      for (const id of conPapel(mundo, 'directivo', 'jefe', 'trabajo')) { const x = mundo.datos.ocupaciones.de[id]?.empleo; if (x?.empresa === e.empresa) x.empresa = empresa; }
      e.empresa = empresa;
    },
    'trabajo.practica'({ mundo }, { oficio, anios }) { const { experiencia } = mundo.datos.trabajo; experiencia[oficio] = Math.round(((experiencia[oficio] ?? 0) + anios) * 10) / 10; },
    'trabajo.sinParo': ({ mundo }) => void (mundo.datos.trabajo.paro = null),
    'trabajo.retira'(ctx) { const { cotizados, jubilacion } = ctx.mundo.datos.trabajo; if (jubilacion) return; if (cotizados >= laboralDe(paisDe(ctx.mundo)).minimo) jubilarse(ctx); else if (ctx.mundo.datos.trabajo.empleo) salir(ctx); },

    'trabajo.oportunidad': oportunidad,

    'trabajo.proyecto'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoProyecto(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, PROYECTO);
      const e = mundo.datos.trabajo.empleo!, bien = azar.ocurre(conSuerte(mundo, 0.45 + e.rendimiento / 220));
      e.rendimiento = Math.round(limitar(e.rendimiento + (bien ? 9 : 3)));
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 2 : -1.5 });
      if (bien) ctx.emitir('reputacion.cambia', { puntos: 2 });
      ctx.emitir('diario.anotar', { texto: azar.elegir(bien ? ['Te has implicado en un proyecto difícil y ha salido adelante. Han dicho tu nombre en la reunión.', 'Has sacado un encargo que llevaba meses atascado.'] : ['Te has implicado en un proyecto que se ha cancelado la última semana.', 'Has trabajado más que nadie en un encargo que apenas se ha notado.']), menor: true });
      ctx.emitir('actividad.hecha', { clave: 'proyecto', momentos: ['trabajo'] });
    },

    'trabajo.gestion'(ctx, { tipo }) {
      const { mundo, azar } = ctx;
      const datos = mundo.datos.trabajo, e = datos.empleo;
      const yo = protagonista(mundo);
      if (mundo.datos.sucesos.pendiente) throw new Error('Antes tienes que tomar la decisión pendiente');
      if (tipo === 'jubilarse') {
        if (datos.jubilacion || edadDe(mundo, yo) < jubilacionDe(mundo) - 2 || datos.cotizados < 35 && edadDe(mundo, yo) < edadJubilacion(mundo)) throw new Error('Todavía no puedes jubilarte');
        return jubilarse(ctx);
      }
      if (tipo === 'jubilarseActiva') { const no = motivoNoActiva(mundo); if (no) throw new Error(no); return jubilarse(ctx, true); }
      if (tipo === 'mediaJornada' || tipo === 'jornadaCompleta') {
        const no = motivoNoJornada(mundo) ?? ((tipo === 'mediaJornada') === (e!.jornada === 'parcial') ? 'Ya tienes esa jornada' : null);
        if (no) throw new Error(no);
        e!.jornada = tipo === 'mediaJornada' ? 'parcial' : 'completa';
        return ctx.emitir('diario.anotar', { texto: tipo === 'mediaJornada' ? `Has pasado a media jornada en ${e!.empresa}. La mitad de sueldo y el doble de tardes.` : `Has vuelto a la jornada completa en ${e!.empresa}.` });
      }
      if (!e) throw new Error('No tienes trabajo');
      if (tipo === 'dimitir') {
        const { empresa } = e;
        salir(ctx);
        return ctx.emitir('diario.anotar', { texto: `Has dimitido de ${empresa}. Por irte tú, no cobras paro.`, importante: true });
      }
      const motivo = motivoNoPedir(mundo, tipo);
      if (motivo) throw new Error(motivo);
      datos.gestion = mundo.anio;
      const jefe = conPapel(mundo, 'jefe')[0];
      const exito = azar.ocurre(conSuerte(mundo, probabilidadPeticion(mundo, tipo) + porReputacion(mundo)));
      if (!exito) {
        // Otra persona del equipo también lo quería.
        const rival = tipo === 'ascenso' && azar.ocurre(0.45) ? conPapel(mundo, 'trabajo').filter((id) => { const x = mundo.datos.ocupaciones.de[id]?.empleo; return x?.estado === 'trabaja' && !!x.oficio && x.puesto < oficioPorId(x.oficio).puestos.length - 1; }).sort((a, b) => caracterDe(mundo, b).atributos.disciplina - caracterDe(mundo, a).atributos.disciplina)[0] : undefined;
        if (rival) {
          const x = mundo.datos.ocupaciones.de[rival]!.empleo!;
          x.puesto += 1;
          x.sueldo = sueldoDe(azar, oficioPorId(x.oficio!), x.puesto, paisDe(mundo), ciudadDe(mundo));
          ctx.emitir('empleo.cambia', { personaId: rival, que: 'ascenso' });
          ctx.emitir('vinculo.cambia', { personaId: rival, cercania: -5, suceso: true });
          ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -6 });
          return ctx.emitir('diario.anotar', { texto: 'Has pedido un ascenso y el puesto ha sido para {persona}. Has aplaudido con las manos y con nada más.', personas: [rival], tipo: 'amistad' });
        }
        if (jefe) ctx.emitir('vinculo.cambia', { personaId: jefe, cercania: -4 });
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -4 });
        return ctx.emitir('diario.anotar', { texto: tipo === 'aumento' ? 'Has pedido un aumento. Te han hablado del presupuesto durante media hora para decirte que no.' : 'Has pedido un ascenso. Te han dicho que todavía no es el momento.', menor: true });
      }
      if (tipo === 'ascenso') return subirPuesto(ctx, e);
      e.sueldo = Math.round((e.sueldo * (1.02 + azar.decimal() * 0.03)) / 10) * 10;
      ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 6 });
      ctx.emitir('diario.anotar', { texto: `Has pedido un aumento y te lo han dado: ${enMoneda(mundo, e.sueldo)} al año.`, menor: true });
    },

    'oposicion.aprobada'(ctx, { oficioId }) {
      const { mundo, azar } = ctx;
      const o = oficioPorId(oficioId);
      const lugar = { policia: 'Policía', bombero: 'Parque de Bomberos', juez: 'Juzgados', maestro: 'Colegio Público', profesor: 'Instituto Público', correos: 'Correo Postal', hacienda: 'Cuentas del Estado' }[oficioId] ?? 'Administración General';
      entrar(ctx, { oficio: oficioId, puesto: 0, empresa: lugar, sueldo: sueldoDe(azar, o, 0, paisDe(mundo), ciudadDe(mundo)), jornada: 'completa' }, true);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'trabajo') return;
      if (sucesoId === 'oferta') return decidirOferta(ctx, opcionId);
      if (sucesoId === 'compaginar') return trasCompaginar(ctx, opcionId);
      if (opcionId === 'jubilarse') jubilarse(ctx);
      else if (opcionId === 'activa') jubilarse(ctx, true);
      else ctx.emitir('diario.anotar', { texto: 'Has decidido seguir trabajando. Podrás jubilarte cuando quieras.', menor: true });
    },
  },
};
