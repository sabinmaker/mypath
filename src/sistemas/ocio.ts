import { estaPreso } from './ausencia';
import { aficionVetada, planVetado, teAfecta } from './normas';
import { FRUTOS, type Fruto } from '../datos/frutos';
import { AFICIONES, aficionPorId, MEJORA, OFICIO_DE, type FichaAficion } from '../datos/aficiones';
import { CINTURONES, estiloDe, SUELTAS, VARIANTES, varianteDe, type Cinturon } from '../datos/variantes';
import { profesionPorId } from '../datos/autonomo';
import { DESASTRE, EN_GRUPO, esGrupo, GRUPOS, MOMENTO_CATEGORIA, PLANES, planPorId, REDONDO, type FichaPlan } from '../datos/planes';
import { COSTE, ILUSION } from '../datos/energia';
import { DEPORTES } from '../datos/deportes/deportes';
import { nivelDeporte, segunEdad, TOPE_JUGANDO } from './atleta';
import type { Momento } from '../datos/sucesos/fichas';
import { ATRIBUTO_DE, HABILIDADES, RASGOS, type Atributo, type Habilidad } from '../datos/caracter';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { motivoNoEmpezar } from './autonomo';
import { caracterDe, oxidar, potencialEn, practicarAlgo, tieneRasgo, velocidadEn } from './caracter';
import { prestigioDe } from './carrera';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { efectoMundo, sinFiestas } from './noticias';
import { hijosDe, parejaActual, comoLlamas } from './parentesco';
import { aqui } from './lugar';
import { popularidadDe } from './popularidad';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { reputacionDe } from './reputacion';
import { aparecido } from '../datos/epocas';
import { motivoFamilia } from './cuna';
import { hayClases } from '../datos/material';
import { cundeMaterial, gastarMaterial, materialPara } from './material';
import { clavePermiso, faltaPermiso } from './permisos';
import { lejosDeTi } from './residencia';
import { motivoNoViajar, presupuestoViaje, quienesViajan, reqViaje, vivirViaje, type PlanViaje, type Viaje } from './viajes';
import { amistades, conPapel, esFamilia, esMiPareja, presentar, sinAmistad, vinculoCon } from './vinculos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    ocio: {
      /** Aficiones que no son una de las habilidades del carácter. */
      niveles: Record<string, number>;
      /** Años dedicados a cada afición. */
      anios: Record<string, number>;
      logros: { aficion: string; nivel: number; anio: number }[];
      viajes: Viaje[];
      /** Lo que ya has conseguido con una afición: tu primer cuadro, una exposición… */
      frutos?: { aficion: string; id: string; anio: number }[];
      /** Oficios que ya te han propuesto a partir de una afición. */
      ofrecidos?: string[];
      /** En las artes marciales, el cinturón que llevas y lo que falta para el siguiente. */
      cinturones: Record<string, Grado>;
    };
  }
  interface Eventos {
    /** `estilo` es el instrumento o la especialidad; `como`, de qué manera se practica. */
    'ocio.aficion': Practica & { id: string };
    /** Presentarse al examen del cinturón siguiente, o del dan. */
    'ocio.examen': { id: string };
    /** Sacarle partido a una afición: vender una obra, dar clases, ir a un torneo. */
    'ocio.fruto': { aficion: string; id: string };
    /** `con` es una persona, un grupo entero o nadie. `invita`: pagas tú lo de los demás. */
    'ocio.plan': { id: string; con: string | null; invita?: Invita; /** Quiénes se quedan. */ sin?: string[]; /** Ya está hablado: nadie se echa atrás. */ seguro?: true };
    'ocio.viaje': PlanViaje;
  }
}

/** El cinturón de ahora, los danes si ya es negro, cuánto está preparado para el siguiente y en qué año llegó cada uno. */
export interface Grado { grado: number; dan: number; barra: number; anios: number[]; suspenso?: number }
export type Como = 'cuenta' | 'clases' | 'amigo' | 'concurso';
export interface Practica { estilo?: string; como?: Como; con?: string; /** El instrumento o la bici que usas, si tienes varios. */ objeto?: number }
/** Cuánto cunde cada manera. Sin decir ninguna, lo corriente. */
const CUNDE: Record<Como, number> = { cuenta: 0.75, clases: 1.5, amigo: 0.6, concurso: 1.05 };
/** A quiénes pagas: a todos, a nadie o solo a algunos. */
export type Invita = boolean | string[];
export const EDAD_OCIO = 5;
const redondear = (n: number) => Math.round(n * 10) / 10;

/** Hasta la mayoría de edad paga la familia. */
const precio = (mundo: Mundo, coste: number, que: 'ocio') => (edadDe(mundo, protagonista(mundo)) < 18 ? 0 : Math.round(aqui(mundo, coste) * (1 + efectoMundo(mundo, que))));
export const costeOcio = (mundo: Mundo, coste: number) => precio(mundo, coste, 'ocio');

/** Con qué nombre se guarda: cada instrumento va por su cuenta. */
export const claveAficion = (id: string, estilo?: string) => (estilo && SUELTAS.has(id) ? `${id}:${estilo}` : id);
/** Lo que cuesta al año practicar de cada manera. El material caro se paga siempre. */
export function costePractica(mundo: Mundo, id: string, como?: Como): number {
  const { coste } = aficionPorId(id), caro = coste >= 600 ? coste * 0.6 : 0;
  return precio(mundo, como === undefined ? coste : como === 'clases' ? caro + Math.max(300, coste * 1.6) : como === 'concurso' ? caro + 60 : caro, 'ocio');
}
export const reqAficion = (mundo: Mundo, id: string, { estilo, como }: Practica = {}): Requisitos => {
  const a = aficionPorId(id), clave = `aficion:${claveAficion(id, estilo)}`, pagado = como ? vecesHecho(mundo, `pagado:${como}:${claveAficion(id, estilo)}`) : vecesHecho(mundo, clave), mayor = id === 'gimnasio' && edadDe(mundo, protagonista(mundo)) >= SUAVE;
  return { clave, energia: Math.round(COSTE.aficion[id]! * (mayor ? 0.6 : 1)) + (como === 'concurso' ? 4 : 0), fisica: esFisica(a) && !mayor, coste: pagado ? 0 : costePractica(mundo, id, como), edad: a.edad };
};
/** Desde esta edad, en el gimnasio se entrena suave. */
export const SUAVE = 68;
/** Lo que pagas tú: tu parte, la de tus hijos pequeños y, si organizas o invitas, la de los demás. */
export function costePlan(mundo: Mundo, id: string, con: string | null = null, invita: Invita = false, sin: string[] = []): number {
  const p = planPorId(id), van = acompanantes(mundo, id, con, sin);
  if (p.organiza) return precio(mundo, p.coste + p.organiza.porPersona * van.length, 'ocio');
  const mio = (x: string) => edadDe(mundo, persona(mundo, x)) < 18 && persona(mundo, x).progenitores.includes(mundo.protagonistaId), aMiCargo = van.filter(mio).length;
  return precio(mundo, p.coste * (1 + aMiCargo * 0.6 + van.filter((x) => !mio(x) && (Array.isArray(invita) ? invita.includes(x) : invita)).length), 'ocio');
}
export const reqPlan = (mundo: Mundo, id: string, con: string | null = null, invita: Invita = false, sin: string[] = []): Requisitos => {
  const p = planPorId(id);
  return { clave: `plan:${id}`, energia: p.energia, coste: costePlan(mundo, id, con, invita, sin), edad: p.edad, porAnio: p.veces };
};
const esFisica = (a: FichaAficion) => a.grupo === 'Cuerpo' || a.id === 'senderismo';

const chico = (mundo: Mundo, coste: number) => (edadDe(mundo, protagonista(mundo)) < EDAD_OCIO ? `Podrás elegir a partir de los ${EDAD_OCIO} años` : motivoFamilia(mundo, coste));
const faltaPorEdad = (mundo: Mundo, r: Requisitos) => (r.edad && edadDe(mundo, protagonista(mundo)) < r.edad[0] ? `A partir de los ${r.edad[0]} años` : null);
export function motivoNoAficion(mundo: Mundo, id: string, p: Practica = {}): string | null {
  if (p.como === 'clases' && !hayClases(id)) return 'De esto no hay clases: se aprende haciéndolo';
  const r = reqAficion(mundo, id, p), nivel = p.como === 'concurso' ? (CINTURONES[id] ? 25 : nivelDe(mundo, id, p.estilo)) : 0;
  return (aparecido('aficion', id, mundo.anio) ? aficionVetada(mundo, id) ?? chico(mundo, 0) ?? faltaPorEdad(mundo, r) ?? faltaPermiso(mundo, clavePermiso(id, p.como, p.estilo)) ?? materialPara(mundo, id, p).falta : 'Todavía no existe')
    ?? (p.como === 'concurso' ? (nivel < 20 ? 'Todavía te falta nivel' : vecesHecho(mundo, `certamen:${claveAficion(id, p.estilo)}`) ? 'Este año ya has ido a uno' : null) : p.como === 'amigo' && !companeroDe(mundo, p.con) ? 'No tienes con quién' : null)
    ?? motivoNoHacer(mundo, r);
}
/** Con quién practicarías: quien elijas o tu mejor amistad de una edad parecida. */
export function companeroDe(mundo: Mundo, con?: string): string | null {
  const edad = edadDe(mundo, protagonista(mundo)), pueden = conQuien(mundo).filter((x) => edadDe(mundo, persona(mundo, x)) >= Math.min(6, edad)), amigos = new Set(amistades(mundo));
  return con ? (pueden.includes(con) ? con : null) : pueden.find((x) => amigos.has(x) || esMiPareja(mundo, x)) ?? pueden[0] ?? null;
}
export function motivoNoPlan(mundo: Mundo, id: string, con: string | null = null, invita: Invita = false, sin: string[] = []): string | null {
  const p = planPorId(id), van = acompanantes(mundo, id, con, sin);
  return (aparecido('plan', id, mundo.anio) ? planVetado(mundo, id) ?? chico(mundo, p.coste * 2) : 'Todavía no existe')
    ?? (p.categoria === 'fiestas' && sinFiestas(mundo) ? 'Con la epidemia no se puede' : null)
    ?? (p.pide === 'celebracion' && !queCelebrar(mundo) ? 'Cuando te pase algo bueno que celebrar' : null)
    ?? (p.pide === 'contactos' && !tienesContactos(mundo) ? 'Tiene que conocerte más gente: hace falta buena reputación o prestigio' : null)
    ?? motivoNoHacer(mundo, reqPlan(mundo, id, con, invita, sin))
    ?? (p.organiza && !van.length ? 'Elige a quién invitas' : null)
    ?? (con && !van.length ? 'Esa persona no puede ir contigo' : null)
    ?? (con && !esGrupo(con) && vecesHecho(mundo, `invitar:${con}`) ? 'Este año ya te ha dicho que no' : null);
}
const tienesContactos = (mundo: Mundo) => reputacionDe(mundo) >= 64 || prestigioDe(mundo) >= 45;

/** Algo bueno y reciente que merece una fiesta. */
export function queCelebrar(mundo: Mundo): string | null {
  const yo = mundo.protagonistaId, hace = (anio: number | undefined) => anio !== undefined && mundo.anio - anio <= 1, x = parejaActual(mundo, yo), e = mundo.datos.trabajo.empleo;
  if (x?.tipo === 'matrimonio' && hace(x.desde)) return 'tu boda';
  if (hijosDe(mundo, yo).some((h) => !h.fallecimiento && hace(h.nacimiento.anio))) return 'la llegada a la familia';
  if (mundo.datos.viviendas.tuyas.some((v) => v.uso === 'hogar' && hace(v.desde))) return 'la casa nueva';
  if (mundo.datos.ocio.logros.some((l) => l.nivel >= 50 && hace(l.anio))) return 'tu logro';
  return e && hace(e.puestoDesde) ? 'el puesto nuevo' : null;
}

/** Quiénes van de verdad: la persona elegida o todo el grupo, hasta donde quepa. */
export function acompanantes(mundo: Mundo, id: string, con: string | null, sin: string[] = []): string[] {
  const p = planPorId(id);
  if (!con) return [];
  const pueden = conQuien(mundo).filter((x) => edadDe(mundo, persona(mundo, x)) >= Math.min(p.edad[0], p.organiza ? 0 : p.edad[0] >= 18 ? 16 : 3) && (!p.organiza?.soloFamilia || esFamilia(mundo, x) || esMiPareja(mundo, x)));
  if (!esGrupo(con)) return pueden.includes(con) ? [con] : [];
  const papel = new Set(conPapel(mundo, 'clase', 'trabajo')), amigos = new Set(amistades(mundo));
  const grupo = pueden.filter((x) => (con === 'grupo:amigos' ? amigos.has(x) && !soloCompanero(mundo, x) : con === 'grupo:familia' ? esFamilia(mundo, x) || esMiPareja(mundo, x) : con === 'grupo:companeros' ? papel.has(x) : vinculoCon(mundo, x)!.cercania >= 25 && !soloCompanero(mundo, x)));
  return grupo.slice(0, Math.min(p.organiza?.aforo ?? 99, GRUPOS[con].maximo)).filter((x) => !sin.includes(x));
}

/** Personas con las que se puede hacer un plan, de más a menos cercanas. */
export function conQuien(mundo: Mundo): string[] {
  const { con } = mundo.datos.vinculos, amigos = new Set(amistades(mundo));
  return Object.keys(con)
    .filter((id) => {
      const p = persona(mundo, id), v = con[id]!;
      if (p.fallecimiento || estaPreso(mundo, id) || lejosDeTi(mundo, id) || v.distante || v.enemistad || edadDe(mundo, p) < 3) return false;
      // Con quien no hay confianza todavía también se puede quedar, si os veis a diario u os conocéis de algo.
      return esFamilia(mundo, id) || esMiPareja(mundo, id) || amigos.has(id) ? v.cercania >= 30 : v.papel === 'clase' || v.papel === 'trabajo' ? v.cercania >= 12 : v.cercania >= 22;
    })
    .sort((a, b) => con[b]!.cercania - con[a]!.cercania);
}

/** De clase o del trabajo, sin ser amigo, familia ni pareja. */
const soloCompanero = (mundo: Mundo, id: string) => ['clase', 'trabajo'].includes(vinculoCon(mundo, id)!.papel ?? '') && sinAmistad(mundo, id) && !esFamilia(mundo, id) && !esMiPareja(mundo, id);
/** La compañía que se ofrece al hacer planes: familia, pareja, amigos y conocidos. */
export const companiaDe = (mundo: Mundo): string[] => conQuien(mundo).filter((id) => !soloCompanero(mundo, id));

const esHabilidad = (id: string): id is Habilidad => (HABILIDADES as readonly string[]).includes(id);
/** El deporte que es esa misma afición. Las artes marciales mixtas juntan muchas, así que no cuentan. */
const deporteDe = (id: string) => DEPORTES.find((d) => d.id !== 'mma' && d.aficiones.includes(id))?.id;
/** Lo que has aprendido solo como afición. */
export const soloAficion = (mundo: Mundo, id: string): number =>
  (esHabilidad(id) ? caracterDe(mundo, mundo.protagonistaId).habilidades[id] : mundo.datos.ocio.niveles[id]) ?? 0;

/** Si has empezado el deporte, el nivel es el del deporte: hay uno solo (D-226). */
/** El nivel de una afición o, si se dice, el de ese instrumento o estilo. */
export const nivelDe = (mundo: Mundo, id: string, estilo?: string): number => (estilo ? mundo.datos.ocio.niveles[estiloDe(id, estilo)] ?? 0 : nivelAficion(mundo, id));
export interface AficionTuya { clave: string; id: string; estilo?: string; nombre: string; nivel: number; cinturon?: Cinturon; /** Lo que lleva hacia el siguiente cinturón. */ progreso?: number }
/** Lo que practicas, con cada instrumento por su lado, de más a menos nivel. */
export function misAficiones(mundo: Mundo): AficionTuya[] {
  const { ocio: d } = mundo.datos;
  return tusAficiones(mundo).filter((a) => !SUELTAS.has(a.id)).map((a): AficionTuya => ({ clave: a.id, id: a.id, nombre: a.nombre, nivel: Math.round(nivelAficion(mundo, a.id)), ...(d.cinturones[a.id] && { cinturon: cinturonDe(mundo, a.id)!.ahora, progreso: d.cinturones[a.id]!.barra }) }))
    .concat([...SUELTAS].flatMap((id) => VARIANTES[id]!.filter((v) => (d.niveles[estiloDe(id, v.id)] ?? 0) >= 1).map((v): AficionTuya => ({ clave: estiloDe(id, v.id), id, estilo: v.id, nombre: v.nombre, nivel: Math.round(d.niveles[estiloDe(id, v.id)]!) }))))
    .sort((a, b) => b.nivel - a.nivel);
}

// ---------- Cinturones ----------

/** El cinturón que llevas en un arte marcial y el que viene. */
export function cinturonDe(mundo: Mundo, id: string): (Grado & { ahora: Cinturon; luego: Cinturon | null; nombre: string; siguiente: string }) | null {
  const f = CINTURONES[id];
  if (!f) return null;
  const g = mundo.datos.ocio.cinturones[id] ?? { grado: 0, dan: 0, barra: 0, anios: [] }, ahora = f.grados[g.grado]!, luego = f.grados[g.grado + 1] ?? null;
  return { ...g, ahora, luego, nombre: `${f.pieza} ${ahora.nombre}${g.dan ? `, ${g.dan}.º dan` : ''}`, siguiente: luego ? `${f.pieza.toLowerCase()} ${luego.nombre}` : `${g.dan + 1}.º dan` };
}
/** Si llevas ese cinturón o uno mejor. */
export function tieneCinturon(mundo: Mundo, id: string, color: string): boolean {
  const g = mundo.datos.ocio.cinturones[id]?.grado, pide = CINTURONES[id]?.grados.findIndex((x) => x.nombre === color) ?? -1;
  return g !== undefined && pide >= 0 && g >= pide;
}
const EDAD_NEGRO = 15;
const reqExamen = (id: string): Requisitos => ({ clave: `cinturon:${id}`, energia: 8, fisica: true, porAnio: 1 });
export function motivoNoExamen(mundo: Mundo, id: string): string | null {
  const c = cinturonDe(mundo, id);
  return !c || !mundo.datos.ocio.cinturones[id] ? 'No practicas este arte' : (c.suspenso === mundo.anio ? 'Has suspendido. El año que viene podrás repetirlo' : c.barra < 100 ? 'Todavía te falta entrenar' : c.luego?.nombre === 'negro' && edadDe(mundo, protagonista(mundo)) < EDAD_NEGRO ? `El negro se da a partir de los ${EDAD_NEGRO} años` : null) ?? aficionVetada(mundo, id) ?? motivoNoHacer(mundo, reqExamen(id));
}
export function probabilidadExamen(mundo: Mundo, id: string): number {
  const c = caracterDe(mundo, mundo.protagonistaId).atributos, g = mundo.datos.ocio.cinturones[id];
  return limitar(0.86 - (g?.grado ?? 0) * 0.035 - (g?.dan ?? 0) * 0.03 + (c.disciplina - 50) / 260 + (c.fisico - 50) / 320, 0.35, 0.97);
}
/** Lo que se avanza hacia el siguiente. Con el negro en otra arte se aprende algo más rápido. */
function avanzarCinturon(mundo: Mundo, id: string, parte: number) {
  const g = (mundo.datos.ocio.cinturones[id] ??= { grado: 0, dan: 0, barra: 0, anios: [mundo.anio] }), { anios } = CINTURONES[id]!.grados[g.grado]!;
  const otro = Object.keys(mundo.datos.ocio.cinturones).some((x) => x !== id && tieneCinturon(mundo, x, 'negro'));
  g.barra = redondear(Math.min(100, g.barra + (100 / anios) * parte * 0.92 * velocidadEn(caracterDe(mundo, mundo.protagonistaId), 'deporte', id) * (otro ? 1.25 : 1)));
}

export function nivelAficion(mundo: Mundo, id: string): number {
  const d = deporteDe(id), suyo = soloAficion(mundo, id);
  return d && mundo.datos.atleta.tecnica[d] ? nivelDeporte(mundo, d) : d && !esHabilidad(id) ? segunEdad(mundo, suyo) : suyo;
}
const FRUTO = (mundo: Mundo, aficion: string, x: Fruto): Requisitos => ({ clave: `fruto:${aficion}:${x.id}`, energia: 4, porAnio: 1, coste: precio(mundo, x.coste ?? 0, 'ocio'), edad: [x.edad ?? 8, 95] });
export const costeFruto = FRUTO;
/** Lo que ya puedes hacer con una afición y lo siguiente que llegará. */
export function frutosDe(mundo: Mundo, aficion: string): { ya: Fruto[]; luego: Fruto | null } {
  const n = nivelAficion(mundo, aficion), todos = FRUTOS[aficion] ?? [], edad = edadDe(mundo, protagonista(mundo));
  const ya = todos.filter((x) => (x.cinturon ? tieneCinturon(mundo, aficion, x.cinturon) : n >= x.nivel) && edad >= (x.edad ?? 0));
  return { ya, luego: todos.find((x) => !ya.includes(x)) ?? null };
}
export const frutoHecho = (mundo: Mundo, aficion: string, id: string) => mundo.datos.ocio.frutos?.some((x) => x.aficion === aficion && x.id === id) ?? false;
export function motivoNoFruto(mundo: Mundo, aficion: string, id: string): string | null {
  const x = frutosDe(mundo, aficion).ya.find((y) => y.id === id);
  return !x ? 'Todavía te falta práctica' : aficionVetada(mundo, aficion) ?? motivoNoHacer(mundo, FRUTO(mundo, aficion, x));
}
/** Hace tiempo que, por mucho que practique, no pasa de ahí. */
export const estancado = (mundo: Mundo, id: string): boolean => {
  const c = caracterDe(mundo, mundo.protagonistaId), a = aficionPorId(id);
  return esDeporteTuyo(mundo, id) === 'no' && (mundo.datos.ocio.anios[id] ?? 0) >= 3 && soloAficion(mundo, id) >= potencialEn(c, a.don, id) - 2;
};

/** Una afición que también es un deporte: jugando por gusto se sube despacio y no se llega tan alto. */
export const esDeporteTuyo = (mundo: Mundo, id: string): 'no' | 'jugando' | 'entrenando' => { const d = deporteDe(id); return !d ? 'no' : mundo.datos.atleta.tecnica[d] ? 'entrenando' : esHabilidad(id) ? 'no' : 'jugando'; };

/** Paga, gasta la energía y devuelve cuánto ilusiona: menos cuantas más cosas llevas este año y cuanto más lo repites. */
export function gastar(ctx: Contexto, r: Requisitos, concepto: string): { ilusion: number; repetido: number } {
  const antes = Object.entries(ctx.mundo.datos.energia.veces).reduce((n, [clave, veces]) => n + (esOcio(clave) ? veces : 0), 0);
  const repetido = hacer(ctx, r);
  if (r.coste) ctx.emitir('dinero.mueve', { concepto, importe: -r.coste });
  return { ilusion: ILUSION[Math.min(antes, ILUSION.length - 1)]! * repetido, repetido };
}
const esOcio = (clave: string) => /^(aficion|plan|viaje):/.test(clave);

const MOMENTO_AFICION: Record<FichaAficion['grupo'], Momento> = { Cuerpo: 'deporte', Arte: 'arte', Mente: 'estudio', Casa: 'casa', 'Aire libre': 'naturaleza' };

function conocer(ctx: Contexto, probabilidad: number, texto: string) {
  const { azar } = ctx;
  if (!azar.ocurre(probabilidad)) return;
  const nuevo = presentar(ctx, azar.entero(34, 52));
  ctx.emitir('diario.anotar', { texto, tipo: 'amistad', personas: [nuevo.id], menor: true });
}

/** Lo que se aprende depende del talento, de la constancia y de cómo te encuentres. */
function mejorar(ctx: Contexto, a: FichaAficion, repetido: number): number {
  const { mundo } = ctx, { niveles } = mundo.datos.ocio;
  const antes = niveles[a.id] ?? 0, como = esDeporteTuyo(mundo, a.id), nuevo = practicarAlgo(ctx, a.id, a.don, antes, repetido * (como === 'no' ? 1 : 0.5));
  // Lo que ya se tenía no se pierde, pero jugando no se pasa del tope.
  niveles[a.id] = como === 'no' ? nuevo : Math.max(antes, Math.min(nuevo, TOPE_JUGANDO));
  ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, atributos: { [ATRIBUTO_DE[a.don]]: 0.4 * repetido }, habilidad: [a.don, 1.6 * repetido] });
  return nivelAficion(mundo, a.id);
}
/** Lo que haces con el cuerpo te pone en forma; lo demás, según de qué trate. */
const DE_PASO: Record<FichaAficion['grupo'], Partial<Record<Atributo, number>>> = {
  Cuerpo: { fisico: 1.6, disciplina: 0.7 }, Arte: { creatividad: 0.5, disciplina: 0.3 }, Mente: { inteligencia: 0.5, disciplina: 0.15 }, Casa: { disciplina: 0.4 }, 'Aire libre': { fisico: 0.7, disciplina: 0.2 },
};

export const ocio: Sistema = {
  id: 'ocio',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.ocio = { niveles: {}, anios: {}, logros: [], viajes: [], cinturones: {} }),

  anual(ctx) {
    const { mundo } = ctx;
    const yo = protagonista(mundo), { ocio: d } = mundo.datos;
    if (yo.fallecimiento) return;
    // `energia` va detrás: aquí todavía figura lo que se hizo el año que termina.
    const delPasado = Object.keys(mundo.datos.energia.veces).filter(esOcio);
    ofrecerOficio(ctx, delPasado);
    // Lo que se deja se oxida un poco.
    const c = caracterDe(mundo, yo.id);
    for (const id of Object.keys(d.niveles)) if ((c.racha[id]?.[0] ?? 0) < mundo.anio - 1 && d.niveles[id]! > 20) d.niveles[id] = oxidar(c, id, d.niveles[id]!);
    if (edadDe(mundo, yo) >= 10 && !delPasado.length) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -1.5 });
  },

  escucha: {
    'ocio.aficion'(ctx, { id, estilo, como, con, objeto }) {
      const { mundo } = ctx, variante = estilo ? varianteDe(estiloDe(id, estilo)) : undefined;
      if (estilo && !variante) throw new Error('Eso no se practica aquí');
      const motivo = motivoNoAficion(mundo, id, { estilo, como, con, objeto });
      if (motivo) throw new Error(motivo);
      const material = materialPara(mundo, id, { estilo, como, objeto });
      const a = aficionPorId(id), d = mundo.datos.ocio, yo = mundo.protagonistaId, clave = claveAficion(id, estilo), va = como === 'amigo' ? companeroDe(mundo, con) : null, r = reqAficion(mundo, id, { estilo, como });
      const hacerlo = id === 'gimnasio' && teAfecta(mundo, 'salir') ? 'entrenar en casa' : id === 'gimnasio' && edadDe(mundo, persona(mundo, yo)) >= SUAVE ? 'hacer gimnasia suave' : variante?.hacer ?? a.hacer;
      const { ilusion, repetido: vez } = gastar(ctx, r, como === 'clases' ? `Clases de ${(variante?.nombre ?? a.nombre).toLowerCase()}` : 'Aficiones'), repetido = vez * (como ? CUNDE[como] : 1) * cundeMaterial(material);
      if (material.usa) gastarMaterial(ctx, material.usa);
      if (como && r.coste) hacer(ctx, { clave: `pagado:${como}:${clave}` });
      const primera = vez === 1;
      if (primera) d.anios[clave] = (d.anios[clave] ?? 0) + 1;
      if (va) { ctx.emitir('vinculo.cambia', { personaId: va, cercania: redondear(4.5 * vez) }); ctx.emitir('persona.efecto', { personaId: va, felicidad: 2 }); ctx.emitir('persona.efecto', { personaId: yo, felicidad: 1 }); }
      if (CINTURONES[id]) avanzarCinturon(mundo, id, repetido);
      const certamen = como === 'concurso' ? concursar(ctx, id, clave, variante?.nombre ?? a.nombre, CINTURONES[id] ? 25 + (d.cinturones[id]?.grado ?? 0) * 9 : nivelDe(mundo, id, estilo)) : null;
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: redondear(a.animo * ilusion * (caracterDe(mundo, yo).rasgos.some((r) => RASGOS[r]!.gusta?.includes(a.grupo)) ? 1.3 : 1)), salud: redondear(a.salud * repetido) });
      ctx.emitir('persona.aprende', { personaId: yo, atributos: Object.fromEntries(Object.entries({ ...(MEJORA[id] ?? DE_PASO[a.grupo]), ...(a.gente >= 0.2 && { carisma: 0.5 }) }).map(([k, n]) => [k, n * repetido])) });
      if (primera) conocer(ctx, a.gente, `Te has puesto a ${hacerlo} y ahí has conocido a {persona}.`);
      if (a.grupo === 'Cuerpo' && r.fisica && ctx.azar.ocurre((id === 'yoga' || id === 'natacion' ? 0.008 : 0.028) * (edadDe(mundo, persona(mundo, yo)) >= 45 ? 1.5 : 1))) ctx.emitir('salud.accidente', { lugar: 'deporte' });
      const despues = () => ctx.emitir('actividad.hecha', { clave: `aficion:${id}`, momentos: [MOMENTO_AFICION[a.grupo]] });
      const cuenta = () => {
        const quien = va ? { personas: [va] } : {};
        if (certamen) return;
        ctx.emitir('diario.anotar', { texto: va ? `Has quedado con {persona} para ${hacerlo}. Se os ha ido la tarde.` : primera ? `Has dedicado parte del año a ${hacerlo}${como === 'clases' ? `, con clases${material.prestado ? ' y con uno prestado' : ''}` : ''}.` : `Has vuelto a ${hacerlo} en cuanto has tenido un rato.`, menor: true, ...quien });
      };
      // Cada instrumento y cada estilo tiene su barra; lo aprendido en uno ayuda en los demás.
      if (variante) {
        const k = estiloDe(id, variante.id), base = esHabilidad(id) ? caracterDe(mundo, yo).habilidades[id] ?? 0 : d.niveles[id] ?? 0;
        d.niveles[k] = practicarAlgo(ctx, k, a.don, d.niveles[k] ?? 0, repetido * (1 + base / 260));
      }
      if (esHabilidad(id)) {
        const antes = d.logros.length;
        ctx.emitir('habilidad.practicar', { habilidad: id, parte: repetido * (SUELTAS.has(id) && variante ? 0.7 : 1) });
        if (como && d.logros.length === antes) cuenta();
        return despues();
      }
      if (a.id === 'videojuegos' && ctx.azar.ocurre(0.03)) ctx.emitir('adiccion.crece', { adiccion: 'pantallas', puntos: 25 });
      const nivel = mejorar(ctx, a, repetido);
      if (!hito(ctx, a, nivel)) cuenta();
      despues();
    },

    'ocio.examen'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoExamen(mundo, id), g = mundo.datos.ocio.cinturones[id]!, yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const puede = probabilidadExamen(mundo, id), c = cinturonDe(mundo, id)!, f = CINTURONES[id]!, arte = aficionPorId(id).nombre.toLowerCase();
      hacer(ctx, reqExamen(id));
      if (!azar.ocurre(conSuerte(mundo, puede))) {
        g.suspenso = mundo.anio;
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: -3 });
        return ctx.emitir('diario.anotar', { texto: `Has suspendido el examen de ${arte}. El año que viene podrás volver a presentarte, y ya sabes en qué te vas a fijar.` });
      }
      g.barra = 0;
      delete g.suspenso;
      if (c.luego) g.grado++; else g.dan++;
      g.anios.push(mundo.anio);
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: c.luego?.nombre === 'negro' ? 12 : 6 });
      ctx.emitir('persona.aprende', { personaId: yo, atributos: { disciplina: 0.8, fisico: 0.5 } });
      if (c.luego?.nombre === 'negro' || g.dan) ctx.emitir('reputacion.cambia', { puntos: 1.5 });
      ctx.emitir('diario.anotar', { texto: c.luego ? `Has aprobado el examen: ${f.pieza.toLowerCase()} ${c.luego.nombre} de ${arte}. ${c.luego.nombre === 'negro' ? 'Te lo han atado despacio, y nadie ha dicho nada hasta el final.' : 'Lo has llevado puesto hasta casa.'}` : `Has aprobado el examen: ${g.dan}.º dan de ${arte}. Una raya más, y muchos años dentro de ella.`, importante: true });
    },

    'ocio.fruto'(ctx, { aficion, id }) {
      const { mundo, azar } = ctx, motivo = motivoNoFruto(mundo, aficion, id), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      const x = FRUTOS[aficion]!.find((y) => y.id === id)!, r = FRUTO(mundo, aficion, x), primera = !frutoHecho(mundo, aficion, id);
      gastar(ctx, r, 'Aficiones');
      const bien = azar.ocurre(conSuerte(mundo, limitar(x.base + (nivelAficion(mundo, aficion) - (x.cinturon ? 45 : x.nivel)) / 110, 0.05, 0.95)));
      const cobra = x.paga ? Math.round((aqui(mundo, x.paga) * (0.75 + azar.decimal() * 0.6) * (bien ? 1 + popularidadDe(mundo) / 120 : 0.25)) / 5) * 5 : 0;
      if (cobra) ctx.emitir('dinero.mueve', { concepto: 'Lo que sacas de tus aficiones', importe: cobra });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: bien ? (primera ? 6 : 3) : -1 });
      if (bien && x.fama) ctx.emitir('popularidad.cambia', { personaId: yo, puntos: x.fama });
      if (bien && x.prestigio) ctx.emitir('reputacion.cambia', { puntos: x.prestigio });
      if (bien && primera) (mundo.datos.ocio.frutos ??= []).push({ aficion, id, anio: mundo.anio });
      ctx.emitir('diario.anotar', { texto: `${bien ? x.bien : x.mal}${cobra ? ` Has cobrado ${enMoneda(mundo, cobra)}.` : ''}`, importante: bien && primera && (x.nivel >= 60 || x.cinturon === 'negro'), menor: !bien || !primera });
    },

    'habilidad.mejora'(ctx, { habilidad, nivel }) { hito(ctx, aficionPorId(habilidad), nivel); },

    'ocio.plan'(ctx, { id, con, invita = false, sin = [], seguro }) {
      const { mundo, azar } = ctx, motivo = motivoNoPlan(mundo, id, con, invita, sin);
      if (motivo) throw new Error(motivo);
      if (id === 'fiesta') return ctx.emitir('noche.salir', { con });
      const p = planPorId(id), yo = mundo.protagonistaId, van = acompanantes(mundo, id, con, sin), solo1 = van.length === 1 ? van[0]! : null;
      // Quien apenas te conoce puede tener otros planes.
      if (solo1 && !p.organiza && !seguro) {
        const { cercania } = vinculoCon(mundo, solo1)!;
        if (cercania < 32 && !esFamilia(mundo, solo1) && !azar.ocurre(0.35 + cercania / 60 + (invita ? 0.15 : 0))) {
          hacer(ctx, { clave: `invitar:${solo1}` });
          ctx.emitir('persona.efecto', { personaId: yo, felicidad: -0.8 });
          return ctx.emitir('diario.anotar', { texto: azar.elegir(['Le has propuesto un plan a {persona}. Ese día no podía. Ni el siguiente.', '{persona} te ha dicho que ya si eso. Ya sabes lo que significa.']), tipo: 'amistad', personas: [solo1], menor: true });
        }
      }
      const { ilusion, repetido } = gastar(ctx, reqPlan(mundo, id, con, invita, sin), p.categoria === 'restaurantes' ? 'Restaurantes' : p.organiza ? 'Fiestas y celebraciones' : 'Ocio');
      const bien = azar.ocurre(p.base), redondo = bien && azar.ocurre(0.07), mal = !bien && azar.ocurre(0.3) ? azar.elegir(DESASTRE[p.categoria]) : null;
      const caracter = p.social ? (tieneRasgo(mundo, yo, 'extrovertido') || tieneRasgo(mundo, yo, 'sociable') ? 1.2 : tieneRasgo(mundo, yo, 'introvertido') ? 0.75 : 1) : 1;
      ctx.emitir('persona.efecto', {
        personaId: yo, felicidad: redondear(bien ? p.animo * ilusion * (van.length ? 1.15 : 0.9) * caracter * (redondo ? 1.7 : 1) : -1 + (mal?.animo ?? 0)),
        salud: (p.salud || mal?.salud) && redondear((p.salud ?? 0) * repetido + (mal?.salud ?? 0)),
      });
      if (mal?.dinero && edadDe(mundo, protagonista(mundo)) >= 18) ctx.emitir('dinero.mueve', { concepto: 'Imprevistos', importe: -aqui(mundo, mal.dinero) });
      if (id === 'voluntariado') ctx.emitir('reputacion.cambia', { puntos: 2.5 * repetido });
      if (p.organiza && bien && van.length >= 5) ctx.emitir('reputacion.cambia', { puntos: 0.8 * repetido });
      if (repetido === 1) ctx.emitir('persona.aprende', { personaId: yo, atributos: { ...p.aprende, ...(van.length && { carisma: 0.3 }) } });
      for (const x of van) {
        ctx.emitir('vinculo.cambia', { personaId: x, cercania: bien ? redondear((solo1 ? 7 : 4.5) * repetido * (invita || p.organiza ? 1.25 : 1) * (redondo ? 1.4 : 1)) : solo1 ? -2 : 0 });
        ctx.emitir('persona.efecto', { personaId: x, felicidad: bien ? 2 : -1 });
      }
      if (p.riesgo && azar.ocurre((mundo.datos.habitos.adicciones[p.riesgo] ? 0.4 : 0.05) + Math.max(0, 50 - mundo.datos.animo[yo]!.valor) / 250)) {
        const nueva = !mundo.datos.habitos.adicciones[p.riesgo];
        ctx.emitir('adiccion.crece', { adiccion: p.riesgo, puntos: nueva ? 25 : 8 });
        if (nueva) ctx.emitir('diario.anotar', { texto: p.riesgo === 'alcohol' ? 'Las copas del sábado han empezado a ser también las del martes.' : 'Has vuelto al casino. Y otra vez. Y otra.', importante: true, tipo: 'salud' });
      }
      const base = solo1 || p.organiza || !van.length ? (bien ? p.bien : p.mal)[solo1 && !p.organiza ? 1 : 0] : `${salida(p)} ${con && esGrupo(con) ? GRUPOS[con].con : ''}. ${azar.elegir(EN_GRUPO[p.categoria][bien ? 'bien' : 'mal'])}`;
      const nombres = p.organiza && van.length ? ` ${van.length > 6 ? `Han venido ${van.length} personas.` : `${van.length === 1 ? 'Ha venido' : 'Han venido'} ${van.map((x) => persona(mundo, x).nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')}.`}` : '';
      const motivoFiesta = p.pide === 'celebracion' ? `Has celebrado ${queCelebrar(mundo)}. ` : '';
      // La misma frase no se escribe dos veces en un año.
      const ya = mundo.datos.diario.some((e) => e.anio === mundo.anio && e.texto.startsWith(base.slice(0, 30)));
      const texto = ya ? `Has repetido plan${solo1 ? ` con ${comoLlamas(mundo, solo1)}` : ''}: ${p.nombre.toLowerCase()}. ${bien ? 'Ha vuelto a merecer la pena.' : 'Esta vez no ha tenido gracia.'}` : `${motivoFiesta}${base}${nombres}`;
      ctx.emitir('diario.anotar', {
        texto: `${texto}${redondo ? ` ${azar.elegir(REDONDO[p.categoria])}` : mal ? ` ${mal.texto}` : ''}`, menor: !redondo && !p.organiza,
        ...(van.length && { personas: van, tipo: solo1 && esMiPareja(mundo, solo1) ? 'amor' : van.every((x) => esFamilia(mundo, x) || esMiPareja(mundo, x)) ? 'familia' : 'amistad' }),
      });
      if (!bien && van.length > 2 && azar.ocurre(0.3)) {
        const enfadado = azar.elegir(van);
        ctx.emitir('vinculo.cambia', { personaId: enfadado, cercania: -8 });
        ctx.emitir('diario.anotar', { texto: 'Has terminado discutiendo con {persona} delante de todo el mundo.', personas: [enfadado], tipo: 'amistad', menor: true });
      }
      if (p.gente) conocer(ctx, p.gente * (p.social && tieneRasgo(mundo, yo, 'introvertido') ? 0.6 : 1), azar.elegir(['Ahí has conocido a {persona}. Os habéis dado el teléfono.', 'Has acabado hablando con {persona}, y habéis quedado en volver a veros.']));
      ctx.emitir('actividad.hecha', { clave: `plan:${id}`, momentos: [p.momento ?? MOMENTO_CATEGORIA[p.categoria]], ...(solo1 && { personaId: solo1 }) });
    },

    'ocio.viaje'(ctx, plan) {
      const { mundo } = ctx, motivo = motivoNoViajar(mundo, plan);
      if (motivo) throw new Error(motivo);
      const grupo = quienesViajan(mundo, plan), { ilusion } = gastar(ctx, { ...reqViaje(mundo, plan), coste: 0 }, 'Viajes'), { transporte, alojamiento } = presupuestoViaje(mundo, plan);
      ctx.emitir('dinero.mueve', { concepto: plan.crucero ? 'Viajes: crucero' : 'Viajes: transporte', importe: -transporte });
      if (alojamiento) ctx.emitir('dinero.mueve', { concepto: 'Viajes: alojamiento', importe: -alojamiento });
      vivirViaje(ctx, plan, grupo, ilusion);
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'ocio') return;
      const { mundo } = ctx, oficio = profesionPorId(sucesoId.split(':')[1]!), motivo = motivoNoEmpezar(mundo, oficio);
      if (opcionId === 'no') return ctx.emitir('diario.anotar', { texto: 'Has preferido que siga siendo una afición. Lo que se cobra, a veces, se deja de disfrutar.', menor: true });
      if (motivo) return ctx.emitir('diario.anotar', { texto: `Querías empezar a cobrar por ello, pero todavía no puede ser: ${motivo.replace(/^./, (c) => c.toLowerCase())}.`, menor: true });
      ctx.emitir('autonomo.abrir', { id: oficio.id, dedicacion: 'ratos', decidido: true });
    },
  },
};

/** Un concurso, un torneo o una muestra: cansa y da nervios, pero se puede ganar. */
function concursar(ctx: Contexto, id: string, clave: string, nombre: string, nivel: number): true {
  const { mundo, azar } = ctx, yo = mundo.protagonistaId, n = nombre.toLowerCase();
  hacer(ctx, { clave: `certamen:${clave}` });
  const p = conSuerte(mundo, limitar(0.1 + (nivel - 20) / 120, 0.08, 0.72)), gana = azar.ocurre(p), podio = !gana && azar.ocurre(p + 0.15), premio = gana || podio ? Math.round((aqui(mundo, (gana ? 260 : 90) + nivel * (gana ? 11 : 3))) / 10) * 10 : 0;
  if (premio) ctx.emitir('dinero.mueve', { concepto: 'Premios de tus aficiones', importe: premio });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: gana ? 7 : podio ? 3 : -1.5 });
  if (gana && nivel >= 60) ctx.emitir('popularidad.cambia', { personaId: yo, puntos: 1 });
  const que = aficionPorId(id).grupo === 'Cuerpo' ? 'torneo' : 'concurso';
  ctx.emitir('diario.anotar', { texto: gana ? `Has ganado un ${que} de ${n}. El premio son ${enMoneda(mundo, premio)} y una placa con tu nombre casi bien escrito.` : podio ? `Has quedado entre los tres primeros de un ${que} de ${n}. Te llevas ${enMoneda(mundo, premio)}.` : `Te has presentado a un ${que} de ${n} y no ha habido premio. Los nervios, en cambio, han sido de primera.`, importante: gana });
  return true;
}

/** «Has quedado para ir al cine», «Has ido a un restaurante italiano». */
const salida = (p: FichaPlan) => {
  const n = p.nombre.replace(/^./, (c) => c.toLowerCase());
  return p.id === 'comidarapida' ? 'Has ido a por comida rápida' : p.categoria === 'restaurantes' ? `Has ido a un ${n}` : /^\S*[aei]r(te)? /.test(n) ? `Has quedado para ${n}` : `Has organizado ${p.id === 'atracciones' ? 'un día en un' : 'una'} ${n}`;
};

/** Cuando algo se te da bien de verdad, alguien se ofrece a pagarte por ello. Se pregunta una vez por oficio. */
function ofrecerOficio(ctx: Contexto, hecho: string[]) {
  const { mundo, azar } = ctx;
  if (mundo.datos.sucesos.pendiente || mundo.datos.autonomo.actual || !azar.ocurre(0.3)) return;
  const id = hecho.map((x) => x.replace('aficion:', '')).find((x) => {
    const o = OFICIO_DE[x];
    return o && nivelAficion(mundo, x) >= 45 && !mundo.datos.ocio.ofrecidos?.includes(o) && !mundo.datos.autonomo.antes.some((y) => y.id === o) && !motivoNoEmpezar(mundo, profesionPorId(o));
  });
  if (!id) return;
  const oficio = OFICIO_DE[id]!;
  (mundo.datos.ocio.ofrecidos ??= []).push(oficio);
  ctx.emitir('decision.plantear', {
    origen: 'ocio', sucesoId: `oficio:${oficio}`, texto: `Se te da tan bien ${aficionPorId(id).hacer} que ya hay quien te pregunta cuánto cobrarías.`,
    opciones: [{ id: 'si', texto: 'Empezar a cobrar, a ratos' }, { id: 'no', texto: 'Dejarlo como afición' }],
  });
}

/** Celebra haber alcanzado un nivel por primera vez. */
function hito(ctx: Contexto, a: FichaAficion, nivel: number): boolean {
  const { mundo } = ctx, d = mundo.datos.ocio;
  const i = [25, 50, 75].findIndex((n) => nivel >= n && !d.logros.some((l) => l.aficion === a.id && l.nivel === n));
  if (i < 0) return false;
  d.logros.push({ aficion: a.id, nivel: [25, 50, 75][i]!, anio: mundo.anio });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 3 + i * 3 });
  ctx.emitir('diario.anotar', { texto: a.logros[i]!, importante: i > 0 });
  return true;
}

/** Aficiones a las que has dedicado algún año, de más a menos nivel. */
export const tusAficiones = (mundo: Mundo) => AFICIONES.filter((a) => soloAficion(mundo, a.id) >= 1).sort((a, b) => nivelAficion(mundo, b.id) - nivelAficion(mundo, a.id));
export { AFICIONES, PLANES };
