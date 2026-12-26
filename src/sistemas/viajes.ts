/** Los viajes: adónde, con quién, cómo se va y dónde se duerme. Viajar no cambia nunca dónde vives. */
import { motivoViaje, teAfecta } from './normas';
import { ALOJAMIENTOS, alojamientoPorId, CLASES, HALLAZGOS, haciaViaje, NOTAS, PERCANCES, RECUERDOS, TRANSPORTES, VIAJES, type Clase, type FichaViaje, type Transporte } from '../datos/viajes';
import { COSTE } from '../datos/energia';
import { ciudadPorId, paisPorId, type Pais } from '../datos/paises';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo } from '../motor/tipos';
import { conviviente } from './dinero';
import { motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { aqui, factorMundial, mundial, redondo } from './lugar';
import { destinoCerrado, efectoMundo } from './noticias';
import { hijosDe, parejaActual } from './parentesco';
import { distancia, dominio, lejosDeTi } from './residencia';
import { amistades, esMiPareja, presentar, vinculoCon } from './vinculos';

export type Compania = 'solo' | 'pareja' | 'familia' | 'amigos' | { amigo: string };
export interface PlanViaje { paisId: string; con: Compania; transporte: Transporte; clase?: Clase; alojamiento: string }
export interface Viaje {
  paisId: string; lugar: string; anio: number; con: string[];
  /** Los viajes de partidas antiguas no guardaban estos detalles. */
  transporte?: Transporte; clase?: Clase; alojamiento?: string; dias?: number; nota?: number;
}
export const EDAD_VIAJAR = 18;
const MAXIMO_COCHE = 5;
/** Países a los que no se llega por carretera desde otro. */
const ISLAS = new Set('is ie mt cy jp ph id lk mv tw bn tl sg au nz fj ws to tv ki nr pw fm mh sb vu pg cu jm ht do pr bs bb ag dm gd kn lc vc tt mg mu sc km cv st bh'.split(' '));
const dec = (n: number) => Math.round(n * 10) / 10;

export const tramoA = (mundo: Mundo, paisId: string) => distancia(protagonista(mundo).paisId, paisId);
/** Cuánto suele durar: más cuanto más lejos. Lo decide el juego y no cambia dentro del mismo año. */
export function diasEn(mundo: Mundo, paisId: string): number {
  const baile = (mundo.anio * 7 + paisId.charCodeAt(0) * 3 + paisId.charCodeAt(1)) % 4;
  return { mismo: 3, cerca: 5, lejos: 9 }[tramoA(mundo, paisId)] + baile;
}
const conCosta = (p: Pais) => p.ciudades.some((c) => c.entorno === 'costa');

/** Quién va contigo. Tu pareja y tus amistades pagan lo suyo; lo de tus hijos menores lo pagas tú. */
export function viajeros(mundo: Mundo, con: Compania): string[] {
  const yo = mundo.protagonistaId, x = parejaActual(mundo, yo), otra = x && (x.a === yo ? x.b : x.a), pareja = otra && vinculoCon(mundo, otra) && !persona(mundo, otra).fallecimiento ? [otra] : [];
  if (con === 'solo') return [];
  if (con === 'pareja') return pareja;
  if (con === 'familia') {
    const hijos = hijosDe(mundo, yo).filter((h) => !h.fallecimiento && edadDe(mundo, h) < 18 && vinculoCon(mundo, h.id) && !lejosDeTi(mundo, h.id)).map((h) => h.id);
    return hijos.length ? [...pareja, ...hijos] : [];
  }
  const adulto = (id: string) => edadDe(mundo, persona(mundo, id)) >= EDAD_VIAJAR && !persona(mundo, id).fallecimiento;
  if (con === 'amigos') {
    const van = amistades(mundo).filter((id) => adulto(id) && !lejosDeTi(mundo, id) && !esMiPareja(mundo, id) && vinculoCon(mundo, id)!.cercania >= 45).sort((a, b) => vinculoCon(mundo, b)!.cercania - vinculoCon(mundo, a)!.cercania).slice(0, 4);
    return van.length > 1 ? van : [];
  }
  const v = mundo.personas[con.amigo] && vinculoCon(mundo, con.amigo);
  return v && adulto(con.amigo) && v.cercania >= 30 && !v.distante && !v.enemistad && !lejosDeTi(mundo, con.amigo) ? [con.amigo] : [];
}

export function motivoNoTransporte(mundo: Mundo, { paisId, transporte: t, con }: Pick<PlanViaje, 'paisId' | 'transporte' | 'con'>): string | null {
  const tramo = tramoA(mundo, paisId), de = protagonista(mundo).paisId, van = viajeros(mundo, con);
  if (t === 'coche') {
    if (tramo === 'lejos' || (tramo === 'cerca' && (ISLAS.has(de) || ISLAS.has(paisId)))) return 'Hasta allí no se llega por carretera';
    if (van.length + 1 > MAXIMO_COCHE) return 'No cabéis todos en un coche';
    if (!mundo.datos.bienes.carnets.includes('B') && !van.some((id) => edadDe(mundo, persona(mundo, id)) >= 18)) return 'Necesitas el carné de coche o que conduzca alguien';
  }
  return t === 'barco' && !(conCosta(paisPorId(de)) && conCosta(paisPorId(paisId))) ? 'No hay puerto de mar en los dos sitios' : null;
}
export const motivoNoClase = (mundo: Mundo, paisId: string, clase: Clase) => (clase === 'primera' && tramoA(mundo, paisId) === 'mismo' ? 'Solo en vuelos a otros países' : null);

/** Lo que pagas: transporte y alojamiento de todos los que van a tu cargo. No hay más gastos. */
export function presupuestoViaje(mundo: Mundo, { paisId, con, transporte, clase = 'economica', alojamiento }: PlanViaje): { dias: number; personas: number; transporte: number; alojamiento: number; total: number } {
  const dias = diasEn(mundo, paisId), t = TRANSPORTES[transporte].coste[tramoA(mundo, paisId)] ?? 0, van = viajeros(mundo, con), caro = 1 + efectoMundo(mundo, 'viajes');
  const menores = van.filter((x) => edadDe(mundo, persona(mundo, x)) < 18 && persona(mundo, x).progenitores.includes(mundo.protagonistaId)).map((x) => edadDe(mundo, persona(mundo, x)));
  // Con pareja en casa, los gastos de los hijos van a medias.
  const parte = conviviente(mundo) ? 0.5 : 1, suyo = (joven: number) => menores.reduce((n, e) => n + (e < 3 ? 0.1 : joven) * parte, 0);
  const viaje = mundial(mundo, t * (transporte === 'avion' ? CLASES[clase].precio : 1) * (transporte === 'coche' ? (conviviente(mundo) && van.includes(conviviente(mundo)!) ? 0.5 : 1 / (1 + van.length - menores.length)) : 1 + suyo(0.75)) * caro);
  // Dormir cuesta lo que cuesta allí, aunque quien viene de un país rico note menos la diferencia.
  const cama = redondo(alojamientoPorId(alojamiento).noche * dias * (factorMundial(paisPorId(paisId)) * 0.7 + 0.3 * mundial(mundo, 100) / 100) * (1 + suyo(0.5)) * caro);
  return { dias, personas: 1 + van.length, transporte: viaje, alojamiento: cama, total: viaje + cama };
}
export const energiaViaje = (mundo: Mundo, { paisId, transporte, clase = 'economica' }: Pick<PlanViaje, 'paisId' | 'transporte' | 'clase'>) => {
  const lejos = tramoA(mundo, paisId) === 'lejos';
  return (lejos ? COSTE.viajeLejos : COSTE.viajeCerca) + TRANSPORTES[transporte].energia - (transporte === 'avion' ? Math.round(CLASES[clase].descanso * (lejos ? 1 : 0.5)) : 0);
};
export const reqViaje = (mundo: Mundo, plan: PlanViaje): Requisitos => ({ clave: `viaje:${plan.paisId}`, energia: energiaViaje(mundo, plan), coste: presupuestoViaje(mundo, plan).total });

export function motivoNoViajar(mundo: Mundo, plan: PlanViaje): string | null {
  if (edadDe(mundo, protagonista(mundo)) < EDAD_VIAJAR) return `Podrás organizar viajes a partir de los ${EDAD_VIAJAR} años`;
  if (plan.con !== 'solo' && !viajeros(mundo, plan.con).length) return 'No tienes con quién ir así';
  if (vecesHecho(mundo, `viaje:${plan.paisId}`)) return 'Ya has estado este año';
  if (plan.paisId !== protagonista(mundo).paisId && motivoViaje(mundo)) return motivoViaje(mundo);
  if (plan.con === 'solo' && teAfecta(mundo, 'viajar')) return 'Aquí una mujer no puede viajar sola';
  if (mundo.datos.enfermedades.baja >= 0.7) return 'Tu salud no te deja viajar';
  return destinoCerrado(mundo, plan.paisId) ?? motivoNoTransporte(mundo, plan) ?? (plan.transporte === 'avion' ? motivoNoClase(mundo, plan.paisId, plan.clase ?? 'economica') : null) ?? motivoNoHacer(mundo, reqViaje(mundo, plan));
}

/** El sitio concreto lo decide el juego: un lugar conocido del país o una de sus ciudades. */
function elegirLugar(ctx: Contexto, paisId: string): { lugar: string; hacia: string; recuerdo: string } {
  const { mundo, azar } = ctx, pais = paisPorId(paisId), yo = protagonista(mundo), vistos = new Set(mundo.datos.ocio.viajes.map((v) => v.lugar));
  const sitios = [
    ...VIAJES.filter((v) => v.pais === pais.nombre).map((v) => ({ peso: 3, lugar: v.nombre, hacia: haciaViaje(v), recuerdo: v.recuerdo })),
    ...pais.ciudades.filter((c) => c.id !== yo.ciudadId).map((c) => ({ peso: 1, lugar: c.nombre, hacia: `a ${c.nombre}`.replace(/^a El /, 'al '), recuerdo: azar.elegir(RECUERDOS[c.entorno]) })),
  ].filter((x, i, todos) => x.lugar !== ciudadPorId(yo.ciudadId).nombre && todos.findIndex((y) => y.lugar === x.lugar) === i);
  if (!sitios.length) return { lugar: pais.nombre, hacia: paisId === yo.paisId ? 'sin salir del país' : `a ${pais.nombre}`, recuerdo: azar.elegir(RECUERDOS.interior) };
  const nuevos = sitios.filter((x) => !vistos.has(x.lugar));
  return azar.elegirPorPeso(nuevos.length ? nuevos : sitios);
}

/** Lo que se vive en el viaje. Lo usan tus viajes y los que te proponen los demás. `ilusion` va de 0 a 1. Con `padres`, te llevan ellos y tú no pagas nada. */
export function vivirViaje(ctx: Contexto, plan: Omit<PlanViaje, 'con'>, grupo: string[], ilusion: number, { sitio, padres = [] }: { sitio?: FichaViaje; padres?: string[] } = {}) {
  const { mundo, azar } = ctx, yo = protagonista(mundo), d = mundo.datos.ocio, pais = paisPorId(plan.paisId), cama = alojamientoPorId(plan.alojamiento), fuera = plan.paisId !== yo.paisId;
  const clase = plan.transporte === 'avion' ? (plan.clase ?? 'economica') : undefined, primera = !d.viajes.some((v) => v.paisId === plan.paisId), dias = diasEn(mundo, plan.paisId);
  const { lugar, hacia, recuerdo } = sitio ? { lugar: sitio.nombre, hacia: haciaViaje(sitio), recuerdo: sitio.recuerdo } : elegirLugar(ctx, plan.paisId);
  const percance = azar.ocurre(0.2 * (0.5 + cama.lios / 2)) ? azar.elegirPorPeso(PERCANCES.filter((x) => (!x.en || x.en === plan.transporte)).map((x) => (x.cama ? { ...x, peso: x.peso * cama.lios } : x))) : null;
  const hallazgo = !percance && azar.ocurre(0.24) ? azar.elegirPorPeso(HALLAZGOS) : null;
  const juntos = grupo.length ? grupo.reduce((n, id) => n + (vinculoCon(mundo, id)?.cercania ?? 50), 0) / grupo.length : 55;
  const nota = Math.min(5, Math.max(1, Math.round(2.75 + cama.calidad + (clase ? CLASES[clase].animo : 0.1) + (juntos - 55) / 90 + azar.normal(0.65) + (hallazgo ? 0.5 : 0) + (percance ? percance.animo / 3 : 0))));
  d.viajes.push({ paisId: plan.paisId, lugar, anio: mundo.anio, con: grupo, transporte: plan.transporte, ...(clase && { clase }), alojamiento: plan.alojamiento, dias, nota });

  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: dec([0, -2, 2, 5, 7.5, 10.5][nota]! * (primera || nota < 2 ? 1 : 0.7) * (nota < 2 ? 1 : Math.max(0.6, ilusion))), salud: percance?.salud ?? (cama.calidad > 0.8 ? 0.6 : undefined) });
  if (percance?.lesion) ctx.emitir('salud.accidente', { lugar: 'viaje' });
  if (percance?.dinero && !padres.length) ctx.emitir('dinero.mueve', { concepto: 'Imprevistos de viaje', importe: -aqui(mundo, percance.dinero) });
  if (hallazgo?.aprende) ctx.emitir('persona.aprende', { personaId: yo.id, habilidad: [hallazgo.aprende, 1.2], pista: 1 });
  if (primera) ctx.emitir('persona.aprende', { personaId: yo.id, atributos: { inteligencia: 0.4, carisma: 0.4, creatividad: 0.4 } });
  if (fuera && dominio(mundo, pais.idioma) < 90) ctx.emitir('idioma.aprende', { idioma: pais.idioma, puntos: dias > 8 ? 2 : 1 });
  for (const x of grupo) {
    ctx.emitir('vinculo.cambia', { personaId: x, cercania: [0, -3, 3, 7, 9, 12][nota]! });
    ctx.emitir('persona.efecto', { personaId: x, felicidad: nota > 2 ? 4 : 0 });
  }
  // Con {persona} al frente: quien va contigo.
  const nombres = [...(padres.length ? [padres.length > 1 ? 'tus padres' : persona(mundo, padres[0]!).sexo === 'mujer' ? 'tu madre' : 'tu padre'] : []), ...grupo.filter((x) => !padres.includes(x)).map((x) => persona(mundo, x).nombre)], quienes = nombres.length ? ` con ${nombres.join(', ').replace(/, ([^,]*)$/, ' y $1')}` : '';
  const como = `${dias} días, ${TRANSPORTES[plan.transporte].en}${clase && clase !== 'economica' ? ` en ${CLASES[clase].nombre.toLowerCase()}` : ''} y ${cama.en}`;
  const juicio = nota === 1 ? ' No ha salido nada como estaba previsto.' : nota === 5 ? ' Un viaje de los que no se olvidan.' : '';
  ctx.emitir('diario.anotar', {
    texto: `Has viajado ${hacia}${fuera && lugar !== pais.nombre ? `, ${pais.nombre}` : ''}${quienes}: ${como}. ${recuerdo}${percance ? ` ${percance.texto}` : hallazgo ? ` ${hallazgo.texto}` : ''}${juicio}`,
    importante: (primera && fuera) || nota === 5 || nota === 1 || padres.length > 0,
    ...(grupo.length > 0 && { personas: grupo, tipo: padres.length ? 'familia' : grupo.some((x) => esMiPareja(mundo, x)) ? 'amor' : grupo.some((x) => persona(mundo, x).progenitores.includes(yo.id)) ? 'familia' : 'amistad' }),
  });
  encuentros(ctx, plan.paisId, grupo, nota);
  ctx.emitir('actividad.hecha', { clave: `viaje:${plan.paisId}`, momentos: grupo.length ? ['viaje', 'vacaciones'] : ['viaje'], ...(grupo[0] && { personaId: grupo[0] }) });
}

/** A quién te encuentras: alguien que se fue a vivir allí, una cara nueva o un roce con quien te acompaña. */
function encuentros(ctx: Contexto, paisId: string, grupo: string[], nota: number) {
  const { mundo, azar } = ctx, yo = protagonista(mundo);
  const alli = Object.keys(mundo.datos.vinculos.con).find((id) => { const p = persona(mundo, id), v = vinculoCon(mundo, id)!; return !p.fallecimiento && p.paisId === paisId && lejosDeTi(mundo, id) && v.cercania >= 25 && !v.enemistad; });
  if (alli) {
    ctx.emitir('vinculo.cambia', { personaId: alli, cercania: 10 });
    ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 3 });
    return ctx.emitir('diario.anotar', { texto: 'Has aprovechado el viaje para ver a {persona}, que vive allí. Os habéis abrazado en la estación más de la cuenta.', personas: [alli], tipo: 'amistad' });
  }
  if (grupo.length && nota <= 2 && azar.ocurre(0.4)) {
    const con = azar.elegir(grupo);
    ctx.emitir('vinculo.cambia', { personaId: con, cercania: -6 });
    return ctx.emitir('diario.anotar', { texto: 'En el viaje has discutido con {persona}. Primero por el mapa y después por todo lo demás.', personas: [con], tipo: esMiPareja(mundo, con) ? 'amor' : 'amistad', menor: true });
  }
  if (azar.ocurre(grupo.length ? 0.06 : 0.22)) {
    const nuevo = presentar(ctx, azar.entero(34, 52));
    ctx.emitir('diario.anotar', { texto: 'En el viaje has conocido a {persona}, que resulta que vive cerca de tu casa.', tipo: 'amistad', personas: [nuevo.id], menor: true });
  }
}
/** Países en los que has estado, y cuántas veces. */
export const paisesVisitados = (mundo: Mundo) => new Set(mundo.datos.ocio.viajes.map((v) => v.paisId));
export { ALOJAMIENTOS, NOTAS };
