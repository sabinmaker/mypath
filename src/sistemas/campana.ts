/** La política por etapas: fundar un partido, ganarte la candidatura, la campaña, la noche electoral y gobernar. */
import { ATRIBUTOS, type Atributo, type Habilidad } from '../datos/caracter';
import { ACTOS, actoPorId, AREAS, CAJA_CAMPANA, COLORES_PARTIDO, DEBATE, EQUIPO, JUGADAS_PRIMARIA, PREGUNTAS_POR_DEBATE, promesaPorId, SEMANAS, TOPE_PROMESAS, type Area, type JugadaPrimaria, type PuestoEquipo } from '../datos/campana';
import { nombresDe } from '../datos/lugares/culturas';
import { LEYES, leyPorId } from '../datos/noticias/leyes';
import { CARGOS, IDEOLOGIAS, type Ideologia } from '../datos/politica';
import { edadDe, nombreCompleto, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { caracterDe, soltura } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { leyesVigentes } from './legislacion';
import { paisDe, redondo, renta } from './lugar';
import { culturaPrincipal, sortearApellidos, sortearNombre } from './nombres';
import { colorPartido, partidoPorId, seVota, type Partido } from './partidos';
import { generalPolitica, probabilidadGanar, tuCargo, tuPartido, moverPolitica } from './politica';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';

export interface RivalPrimaria { nombre: string; mujer: boolean; apoyo: number }
export interface Primaria { puesto: number; mio: number; rivales: RivalPrimaria[]; quedan: number; hechas: JugadaPrimaria[] }
export interface Debate { preguntas: number[]; van: number; puntos: number; dicho: number[] }
export interface Candidatura { puesto: number; /** Lo que llevas ganado pidiendo el voto. */ campana: number; semanas?: number; caja?: number; promesas?: string[]; actos?: string[]; debate?: Debate; /** Cómo han ido saliendo las encuestas. */ encuestas?: number[] }
export interface FilaVoto { id: string; nombre: string; color: string; voto: number; escanos: number }
export interface Noche { anio: number; puesto: number; filas: FilaVoto[]; escanos: number; ganas: boolean; /** Lo que haces con unos resultados sin mayoría. */ pacto?: 'pendiente' | 'si' | 'no'; intentos?: string[] }
export interface Colaborador { nombre: string; mujer: boolean; edad: number; /** De 0 a 100. */ vale: number; honrado: number }
export interface Gobierno { reparto: Record<Area, number>; estado: Record<Area, number>; antes?: Record<Area, number>; equipo: Partial<Record<PuestoEquipo, Colaborador>>; ley?: number }
export interface LaPolitica { primaria?: Primaria | null; noche?: Noche; promesas?: { id: string; desde: number }[]; balance?: { anio: number; bien: string[]; mal: string[] }; gobierno?: Gobierno | null; socio?: string | null }

declare module '../motor/tipos' {
  interface Eventos {
    'politica.fundar': { nombre: string; ideologia: Ideologia; programa: string[]; color: string };
    'politica.primaria': { jugada: JugadaPrimaria };
    'politica.promesas': { promesas: string[] };
    'politica.acto': { id: string };
    'politica.poner': { importe: number };
    'politica.debatir': { opcion: number };
    'politica.presupuesto': { reparto: Record<Area, number> };
    'politica.equipo': { puesto: PuestoEquipo; candidato: number };
    'politica.ley': { id: string };
  }
}
const datos = (mundo: Mundo) => mundo.datos.politica;
const dec = (n: number) => Math.round(n * 10) / 10;
const nivel = (mundo: Mundo, de: Atributo | Habilidad) => { const c = caracterDe(mundo, mundo.protagonistaId); return (ATRIBUTOS as readonly string[]).includes(de) ? c.atributos[de as Atributo] : soltura(c, de as Habilidad); };
const saldra = (mundo: Mundo, x: { de: Atributo | Habilidad; dificultad: number }) => conSuerte(mundo, limitar(0.56 + (nivel(mundo, x.de) - x.dificultad) / 70, 0.1, 0.94));
const alguien = (mundo: Mundo, azar: ReturnType<typeof azarDe>) => { const sexo: Sexo = azar.ocurre(0.5) ? 'mujer' : 'hombre', cultura = culturaPrincipal(paisDe(mundo).id); return { nombre: `${sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - 45))} ${sortearApellidos(azar, cultura, sexo).split(' ')[0]}`, mujer: sexo === 'mujer' }; };

// ---------- Fundar un partido ----------

const COSTE_FUNDAR = 6000;
export const costeFundar = (mundo: Mundo) => redondo(renta(mundo, COSTE_FUNDAR));
export function motivoNoFundar(mundo: Mundo): string | null {
  const d = datos(mundo);
  return generalPolitica(mundo) ?? (edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás a los 18 años' : !seVota(mundo) ? 'Aquí no se pueden fundar partidos' : !mundo.datos.partidos.lista.length ? 'Los partidos se presentarán el año que viene' : mundo.datos.ejercito.actual ? 'Estando en el ejército no puedes' : d.cargo ? 'Antes tienes que dejar tu cargo' : tuPartido(mundo)?.tuyo ? 'Ya tienes el tuyo'
    : mundo.datos.dinero.efectivo < costeFundar(mundo) ? `Necesitas ${enMoneda(mundo, costeFundar(mundo))}` : null);
}

// ---------- La candidatura dentro del partido ----------

/** Con mucho más peso del que hace falta, o en tu propio partido, nadie te discute el puesto. */
export const hayPrimaria = (mundo: Mundo, puesto: number) => { const d = datos(mundo); return !tuPartido(mundo)?.tuyo && d.cargo?.puesto !== puesto && d.peso < CARGOS[puesto]!.peso + 22; };
export function empezarPrimaria(ctx: Contexto, puesto: number) {
  const { mundo, azar } = ctx, d = datos(mundo), cuantos = puesto > 1 ? 3 : 2, margen = d.peso - CARGOS[puesto]!.peso;
  d.primaria = { puesto, mio: dec(limitar(26 + margen * 0.7 + azar.normal(3), 14, 48)), rivales: Array.from({ length: cuantos }, (_, i) => ({ ...alguien(mundo, azar), apoyo: dec(limitar((i ? 22 : 34) + azar.normal(5), 10, 46)) })), quedan: 3, hechas: [] };
}
const requisitoPrimaria: Requisitos = { clave: 'politica:primaria', energia: 6 };
export const motivoNoPrimaria = (mundo: Mundo, jugada?: JugadaPrimaria): string | null => generalPolitica(mundo) ?? (!datos(mundo).primaria ? 'No te disputas ningún puesto' : jugada && jugada !== 'militantes' && datos(mundo).primaria!.hechas.includes(jugada) ? 'Ya lo has hecho' : motivoNoHacer(mundo, requisitoPrimaria));
export const probabilidadPrimaria = (mundo: Mundo, j: JugadaPrimaria) => saldra(mundo, JUGADAS_PRIMARIA[j]);
/** En porcentaje, para enseñarlo. */
export const votosPrimaria = (p: Primaria): { mio: number; rivales: number[] } => { const t = p.mio + p.rivales.reduce((n, r) => n + r.apoyo, 0); return { mio: Math.round((p.mio / t) * 100), rivales: p.rivales.map((r) => Math.round((r.apoyo / t) * 100)) }; };
export const nuevaCandidatura = (mundo: Mundo, puesto: number): Candidatura => ({ puesto, campana: 0, semanas: SEMANAS, caja: redondo(renta(mundo, CAJA_CAMPANA[puesto]! * (0.4 + Math.min(1, (tuPartido(mundo)?.popularidad ?? 0) / 25)))), promesas: [], actos: [], encuestas: [] });
export function votarPrimaria(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), p = d.primaria;
  if (!p) return;
  d.primaria = null;
  const mio = p.mio + azar.normal(2), mejor = p.rivales.map((r) => ({ ...r, final: r.apoyo + azar.normal(2) })).sort((a, b) => b.final - a.final)[0]!, gana = mio >= mejor.final;
  if (gana) { d.candidatura = nuevaCandidatura(mundo, p.puesto); moverPolitica(mundo, 2, 4); } else moverPolitica(mundo, 0, -3);
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: gana ? 5 : -6 });
  ctx.emitir('diario.anotar', { texto: gana ? `Tu partido te ha elegido a ti: irás en la papeleta. ${mejor.nombre} ha quedado detrás y te ha dado un abrazo muy corto.` : `Tu partido ha elegido a ${mejor.nombre}. Has aplaudido lo justo, y se ha notado que era lo justo.`, importante: true });
}

// ---------- La campaña ----------

const requisitoActo: Requisitos = { clave: 'politica:acto', energia: 6 };
export const costeActo = (mundo: Mundo, id: string) => redondo(renta(mundo, CAJA_CAMPANA[datos(mundo).candidatura?.puesto ?? 0]! * actoPorId(id).coste));
const semanasDe = (c: Candidatura) => c.semanas ?? SEMANAS;
export const cajaDe = (mundo: Mundo) => { const c = datos(mundo).candidatura; return !c ? 0 : c.caja ?? nuevaCandidatura(mundo, c.puesto).caja!; };
const enCampana = (mundo: Mundo): string | null => generalPolitica(mundo) ?? (!datos(mundo).candidatura ? 'Solo durante una campaña' : !seVota(mundo) ? 'Aquí no se hace campaña' : null);
export const motivoNoActo = (mundo: Mundo, id: string): string | null => enCampana(mundo) ?? (semanasDe(datos(mundo).candidatura!) < 1 ? 'La campaña ha terminado' : datos(mundo).candidatura!.actos?.includes(id) ? 'Ya lo has hecho en esta campaña' : cajaDe(mundo) < costeActo(mundo, id) ? 'No queda dinero para eso' : motivoNoHacer(mundo, requisitoActo));
export const probabilidadActo = (mundo: Mundo, id: string) => saldra(mundo, actoPorId(id).prueba);
export const motivoNoPromesas = (mundo: Mundo): string | null => enCampana(mundo) ?? (datos(mundo).candidatura!.promesas?.length ? 'Lo prometido, prometido está' : null);
export const motivoNoDebatir = (mundo: Mundo): string | null => { const x = datos(mundo).candidatura?.debate; return enCampana(mundo) ?? (x && x.van >= x.preguntas.length ? 'El debate ya ha terminado' : null); };
/** Las que tocan en esta campaña, siempre las mismas hasta que contestas. */
export const preguntasDebate = (mundo: Mundo): number[] => datos(mundo).candidatura?.debate?.preguntas ?? (() => { const azar = azarDe(mundo, 'debate'), quedan = DEBATE.map((_, i) => i); return Array.from({ length: PREGUNTAS_POR_DEBATE }, () => quedan.splice(azar.entero(0, quedan.length - 1), 1)[0]!); })();
export const motivoNoPoner = (mundo: Mundo, importe: number): string | null => enCampana(mundo) ?? (!(importe > 0) ? 'Elige una cantidad' : importe > mundo.datos.dinero.efectivo ? 'No tienes tanto dinero' : null);

/** El voto de cada partido donde te presentas. Cambia de un sitio a otro, pero no de un día para otro. */
function votosDe(mundo: Mundo, puesto: number): { p: Partido; voto: number }[] {
  const { lista, proximas } = mundo.datos.partidos, urnas = CARGOS[puesto]!.urnas ?? 'general', azar = azarDe({ ...mundo, anio: urnas === 'local' ? 0 : proximas.general }, `voto:${urnas}`);
  return lista.map((p) => ({ p, voto: p.popularidad * (urnas === 'local' ? Math.exp(azar.normal(0.22)) : 1) }));
}
const alCien = (l: { p: Partido; voto: number }[]) => { const t = l.reduce((n, x) => n + x.voto, 0) || 1; return l.map((x) => ({ ...x, voto: (x.voto / t) * 100 })).sort((a, b) => b.voto - a.voto); };
/** Lo que dirían hoy las urnas. Tu sitio sale de las opciones que tienes de verdad. */
export function encuesta(mundo: Mundo): { p: Partido; voto: number }[] {
  const d = datos(mundo), puesto = d.candidatura?.puesto ?? 0, l = votosDe(mundo, puesto), mio = l.find((x) => x.p.id === d.partidoId), otros = l.filter((x) => x !== mio), mejor = Math.max(1, ...otros.map((x) => x.voto));
  if (mio) mio.voto = [1, 4, 5].includes(puesto) ? limitar(mejor + (probabilidadGanar(mundo, puesto) - 0.5) * 26, 1.5, 75) : limitar(mio.voto * (0.8 + probabilidadGanar(mundo, puesto) * 0.5), 1, 70);
  return alCien(l);
}
const apunta = (mundo: Mundo, campana: number) => { const c = datos(mundo).candidatura!; c.campana = dec(limitar(c.campana + campana, -20, 45)); c.encuestas = [...(c.encuestas ?? []), dec(encuesta(mundo).find((x) => x.p.id === datos(mundo).partidoId)?.voto ?? 0)].slice(-12); };

// ---------- La noche electoral ----------

const CONCEJALES = 25;
function sentar(filas: FilaVoto[], total: number) {
  const dentro = filas.filter((f) => f.voto >= 3), suma = dentro.reduce((n, f) => n + f.voto, 0) || 1;
  for (const f of dentro) f.escanos = Math.floor((f.voto / suma) * total);
  for (let i = 0; dentro.length && filas.reduce((n, f) => n + f.escanos, 0) < total; i++) dentro[i % dentro.length]!.escanos += 1;
}
/** Cuenta los votos. Lo que se ve en el cuadro siempre cuadra con lo que ha pasado. */
export function contarVotos(ctx: Contexto, puesto: number, gana: boolean): Noche {
  const { mundo, azar } = ctx, d = datos(mundo), l = votosDe(mundo, puesto).map((x) => ({ ...x, voto: Math.max(0.6, x.voto * Math.exp(azar.normal(0.07))) })), mio = l.find((x) => x.p.id === d.partidoId)!;
  if ([1, 4, 5].includes(puesto)) {
    const mejor = Math.max(1, ...l.filter((x) => x !== mio).map((x) => x.voto)), hueco = 0.3 + Math.abs(azar.normal(6));
    mio.voto = Math.max(0.6, gana ? Math.max(mio.voto, mejor + hueco) : Math.min(mio.voto, mejor - hueco));
  }
  const filas: FilaVoto[] = alCien(l).map(({ p, voto }) => ({ id: p.id, nombre: p.nombre, color: colorPartido(p), voto: Math.round(voto * 10) / 10, escanos: 0 })), general = puesto === 2;
  const escanos = puesto === 5 ? 0 : puesto < 2 ? CONCEJALES : mundo.datos.partidos.escanos;
  if (general) for (const f of filas) f.escanos = partidoPorId(mundo, f.id)!.escanos; else if (escanos) sentar(filas, escanos);
  const tuya = filas.find((f) => f.id === d.partidoId)!;
  if (puesto === 0 && gana && !tuya.escanos) { filas[0]!.escanos -= 1; tuya.escanos = 1; }
  return { anio: mundo.anio, puesto, filas, escanos, ganas: gana };
}
export const mayoria = (n: Noche) => Math.floor(n.escanos / 2) + 1;
const suyos = (n: Noche, id: string | null | undefined) => n.filas.find((f) => f.id === id)?.escanos ?? 0;
/** Los polos opuestos no se atraen: cuanto más se parecen las ideas, más fácil. */
const CERCA: Record<Ideologia, number> = { socialismo: 0, ecologismo: 1, socialdemocracia: 1.4, regionalismo: 2.4, centrismo: 2.6, liberalismo: 3.8, conservadurismo: 4.4, tradicionalismo: 5 };
export function probabilidadPacto(mundo: Mundo, id: string): number {
  const mio = tuPartido(mundo), otro = partidoPorId(mundo, id);
  if (!mio || !otro) return 0;
  return conSuerte(mundo, limitar(0.82 - Math.abs(CERCA[mio.ideologia] - CERCA[otro.ideologia]) * 0.13 + (nivel(mundo, 'carisma') - 30) / 220, 0.08, 0.93));
}
const socios = (mundo: Mundo, n: Noche) => n.filas.filter((f) => f.id !== datos(mundo).partidoId && f.escanos > 0 && !n.intentos?.includes(f.id));
export function hayQuePactar(mundo: Mundo, n: Noche): boolean {
  if (![1, 4].includes(n.puesto) || !n.escanos) return false;
  const mio = suyos(n, datos(mundo).partidoId), falta = mayoria(n);
  // Quien queda en segundo lugar también puede sumar, si está cerca.
  return n.ganas ? mio < falta : mio >= n.escanos * 0.22 && n.filas[1]?.id === datos(mundo).partidoId && n.filas[0]!.escanos < falta && n.filas[0]!.voto - n.filas[1]!.voto < 6 && n.filas.slice(2).some((f) => f.escanos + mio >= falta);
}
const facil = (p: number) => (p >= 0.7 ? 'Se llevan bien con vosotros' : p >= 0.45 ? 'Habría que negociar mucho' : 'Pensáis casi lo contrario');
export function plantearPacto(ctx: Contexto, cargo: string) {
  const { mundo } = ctx, d = datos(mundo), n = d.noche!, mio = suyos(n, d.partidoId), falta = mayoria(n), puede = socios(mundo, n).filter((f) => n.ganas || f.id !== n.filas[0]!.id);
  const suma = puede.filter((f) => f.escanos + mio >= falta).slice(0, 3), van = suma.length ? suma : puede.slice(0, 2);
  n.pacto = 'pendiente';
  ctx.emitir('decision.plantear', { origen: 'politica', sucesoId: 'pacto', espera: true, texto: `${n.ganas ? 'Has quedado en primer lugar' : 'Has quedado en segundo lugar, muy cerca'} con ${mio} de ${n.escanos} puestos. Para tener mayoría hacen falta ${falta}. Son las dos de la mañana y suena el teléfono. ¿Cómo intentas ser ${cargo}?`,
    opciones: [...van.map((f) => ({ id: `con:${f.id}`, texto: `Pactar con ${f.nombre}`, detalle: `${f.escanos} puestos${f.escanos + mio >= falta ? ', suficientes' : ', y aún faltarían'}. ${facil(probabilidadPacto(mundo, f.id))}` })), ...(n.ganas ? [{ id: 'minoria', texto: 'Gobernar en solitario', detalle: 'Sin mayoría, si los demás te dejan. Cada decisión costará más' }] : []), { id: 'ceder', texto: 'Dejar que gobierne otro', detalle: 'Te quedas sin el puesto' }] });
}
export const resolverPacto = (ctx: Contexto, opcionId: string): 'si' | 'otra' | 'no' => {
  const { mundo, azar } = ctx, d = datos(mundo), n = d.noche!, mio = suyos(n, d.partidoId), id = opcionId.startsWith('con:') ? opcionId.slice(4) : null;
  if (opcionId === 'ceder') { n.pacto = 'no'; return 'no'; }
  const otro = id ? suyos(n, id) : 0, corto = Math.max(0, mayoria(n) - mio - otro) / n.escanos;
  const p = id ? probabilidadPacto(mundo, id) - corto * 0.8 : conSuerte(mundo, limitar(0.4 + (mio / n.escanos - 0.3) * 1.5 + (d.apoyo - 40) / 200, 0.12, 0.85));
  if (azar.ocurre(limitar(p, 0.05, 0.95))) { n.pacto = 'si'; d.socio = id; return 'si'; }
  n.intentos = [...(n.intentos ?? []), id ?? 'minoria'];
  if (n.intentos.length < 2 && socios(mundo, n).some((f) => n.ganas || f.id !== n.filas[0]!.id)) return 'otra';
  n.pacto = 'no';
  return 'no';
};

// ---------- Gobernar ----------

export const AREA_IDS = Object.keys(AREAS) as Area[];
/** Los cargos que reparten dinero: alcaldía, ministerio y presidencia. */
export const gobiernas = (mundo: Mundo) => [1, 3, 4].includes(tuCargo(mundo)?.puesto ?? -1);
export function gobiernoTuyo(mundo: Mundo): Gobierno | null {
  if (!gobiernas(mundo)) return null;
  const d = datos(mundo), desde = d.cargo!.desde, azar = azarDe({ ...mundo, anio: desde }, `gobierno:${d.cargo!.puesto}`);
  return d.gobierno ?? { reparto: Object.fromEntries(AREA_IDS.map((a, i) => [a, i < 4 ? 17 : 16])) as Record<Area, number>, estado: Object.fromEntries(AREA_IDS.map((a) => [a, azar.entero(32, 58)])) as Record<Area, number>, equipo: {} };
}
const vale = (g: Gobierno, p: PuestoEquipo) => ((g.equipo[p]?.vale ?? 34) - 34) / 60;
export const candidatosEquipo = (mundo: Mundo, puesto: PuestoEquipo): Colaborador[] => { const azar = azarDe(mundo, `equipo:${puesto}`); return Array.from({ length: 3 }, (_, i) => ({ ...alguien(mundo, azar), edad: azar.entero(27, 64), vale: Math.round(limitar([58, 72, 46][i]! + azar.normal(9), 20, 96)), honrado: Math.round(limitar([72, 52, 84][i]! + azar.normal(12), 10, 98)) })); };
export const motivoNoGobernar = (mundo: Mundo): string | null => generalPolitica(mundo) ?? (!gobiernas(mundo) ? 'Tu cargo no reparte dinero' : null);
/** A dónde va cada cosa con el dinero que le das. */
export const metaArea = (g: Gobierno, a: Area) => limitar(20 + g.reparto[a] * (1.85 + vale(g, 'cuentas') * 0.35) + vale(g, 'mano') * 7, 0, 97);
/** Lo contentos que están con lo que gobiernas. */
export const notaGobierno = (g: Gobierno) => AREA_IDS.reduce((n, a) => n + g.estado[a], 0) / AREA_IDS.length;
export const ventajaMedidas = (mundo: Mundo) => { const g = gobiernoTuyo(mundo); return g ? vale(g, 'prensa') * 0.14 : 0; };
export function pasaGobierno(ctx: Contexto) {
  const { mundo } = ctx, g0 = gobiernoTuyo(mundo), d = datos(mundo);
  if (!g0) { if (d.gobierno) d.gobierno = null; return; }
  const g: Gobierno = { ...g0, antes: g0.estado, estado: { ...g0.estado } }, azar = azarDe(mundo, 'gobernar');
  for (const a of AREA_IDS) g.estado[a] = Math.round(limitar(g.estado[a] + (metaArea(g, a) - g.estado[a]) * 0.38 + azar.normal(3)));
  d.gobierno = g;
  const cambio = notaGobierno(g) - notaGobierno({ ...g, estado: g.antes! }), orden = [...AREA_IDS].sort((x, y) => (g.estado[y] - g.antes![y]) - (g.estado[x] - g.antes![x])), sube = orden[0]!, baja = orden.at(-1)!;
  moverPolitica(mundo, cambio * 0.8 + (notaGobierno(g) - 48) / 9 + vale(g, 'vecinos') * 2.5, 0);
  if (d.cargo!.puesto === 4 && d.partidoId) ctx.emitir('partido.cambia', { id: d.partidoId, puntos: dec((notaGobierno(g) - 46) / 14) });
  const cuenta = [...(g.estado[sube] > g.antes![sube] + 3 ? [`${AREAS[sube].bien}.`] : []), ...(g.estado[baja] < 34 || g.estado[baja] < g.antes![baja] - 3 ? [`${AREAS[baja].mal}.`] : [])];
  if (cuenta.length) ctx.emitir('diario.anotar', { texto: `Un año gobernando. ${cuenta.join(' ')}`, menor: true });
}
/** Al acabar el mandato se repasa lo prometido. */
export function repasarPromesas(ctx: Contexto) {
  const { mundo } = ctx, d = datos(mundo), g = gobiernoTuyo(mundo), hechas = d.promesas ?? [];
  if (!hechas.length) return;
  d.promesas = [];
  if (!g) return;
  const bien = hechas.filter((x) => g.estado[promesaPorId(x.id).area] >= promesaPorId(x.id).meta).map((x) => x.id), mal = hechas.filter((x) => !bien.includes(x.id)).map((x) => x.id);
  d.balance = { anio: mundo.anio, bien, mal };
  d.apoyo = dec(limitar(d.apoyo + bien.length * 6 - mal.length * 8));
  ctx.emitir('diario.anotar', { texto: mal.length ? `Llega la hora de rendir cuentas: ${bien.length ? `cumpliste ${bien.length} de ${hechas.length} promesas` : 'no cumpliste nada de lo prometido'}. La gente se acuerda de «${promesaPorId(mal[0]!).texto.toLowerCase()}».` : 'Has cumplido todo lo que prometiste. Un periódico lo ha comprobado dos veces porque no se lo creía.' });
}
export const promesaCumplida = (mundo: Mundo, id: string) => { const g = gobiernoTuyo(mundo), p = promesaPorId(id); return !!g && g.estado[p.area] >= p.meta; };

/** Las leyes solo las proponen quienes están en el parlamento o en el gobierno. */
export function motivoNoLey(mundo: Mundo, id?: string): string | null {
  const c = tuCargo(mundo), g = datos(mundo);
  return generalPolitica(mundo) ?? (!c || ![2, 3, 4].includes(c.puesto) ? 'Desde tu cargo no se proponen leyes' : (g.leyPedida ?? -9) > mundo.anio - 2 ? `Podrás proponer otra en ${g.leyPedida! + 2}` : id && leyesVigentes(mundo, paisDe(mundo).id).some((l) => l.id === id) ? 'Ya está en vigor' : motivoNoHacer(mundo, { clave: 'politica:ley', energia: 10 }));
}
export function probabilidadLey(mundo: Mundo, id: string): number {
  const c = tuCargo(mundo), p = tuPartido(mundo);
  if (!c || !p) return 0;
  const manda = mundo.datos.partidos.gobierno === p.id, ventaja = p.escanos / Math.max(1, mundo.datos.partidos.escanos);
  return conSuerte(mundo, limitar({ 2: 0.04, 3: 0.2, 4: 0.3 }[c.puesto as 2]! + (manda ? 0.14 : 0) + ventaja * 0.35 + (leyPorId(id).de.includes(p.ideologia) ? 0.12 : -0.14) + (datos(mundo).peso - 50) / 400, 0.05, 0.92));
}
export { ACTOS, LEYES, TOPE_PROMESAS, COLORES_PARTIDO, EQUIPO, IDEOLOGIAS };

export const campana: Sistema = {
  id: 'campana',
  propio: true,
  iniciar() {},
  escucha: {
    'politica.fundar'(ctx, { nombre, ideologia, programa, color }) {
      const { mundo } = ctx, motivo = motivoNoFundar(mundo), limpio = nombre.replace(/[{}[\]|<>]/g, '').trim().slice(0, 34), coste = costeFundar(mundo);
      if (motivo) throw new Error(motivo);
      if (!limpio) throw new Error('Ponle un nombre');
      if (mundo.datos.partidos.lista.some((p) => p.nombre.toLowerCase() === limpio.toLowerCase())) throw new Error('Ya hay un partido con ese nombre');
      if (!IDEOLOGIAS[ideologia] || programa.length !== 3 || new Set(programa).size !== 3 || programa.some((x) => !IDEOLOGIAS[ideologia].programa.includes(x))) throw new Error('Elige tres ideas');
      if (!COLORES_PARTIDO.some(([c]) => c === color)) throw new Error('Elige un color');
      ctx.emitir('dinero.mueve', { concepto: 'Fundar un partido', importe: -coste });
      ctx.emitir('partido.fundado', { nombre: limpio, ideologia, programa, color, lider: nombreCompleto(protagonista(mundo)) });
      const d = datos(mundo);
      if (d.partidoId) ctx.emitir('reputacion.cambia', { puntos: -2 });
      // En tu partido mandas tú, pero fuera casi nadie os conoce.
      Object.assign(d, { partidoId: `tuyo${mundo.anio}`, desde: mundo.anio, peso: Math.max(d.peso, 55), apoyo: Math.max(d.apoyo * 0.85, 5), candidatura: null, primaria: null });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 7 });
      ctx.emitir('diario.anotar', { texto: `Has fundado ${limpio}. En la primera reunión erais nueve, contando a quien venía a preguntar por otra cosa.`, importante: true });
    },
    'politica.primaria'(ctx, { jugada }) {
      const { mundo, azar } = ctx, f = JUGADAS_PRIMARIA[jugada], motivo = !f ? 'Eso no se puede' : motivoNoPrimaria(mundo, jugada), p = datos(mundo).primaria!;
      if (motivo) throw new Error(motivo);
      const rinde = hacer(ctx, requisitoPrimaria), bien = azar.ocurre(probabilidadPrimaria(mundo, jugada)), favorito = [...p.rivales].sort((a, b) => b.apoyo - a.apoyo)[0]!;
      p.mio = dec(limitar(p.mio + (bien ? f.bien : f.mal) * (jugada === 'trapos' && bien ? 0.35 : 1) * (0.6 + rinde * 0.4), 4, 90));
      if (bien && jugada !== 'militantes') favorito.apoyo = dec(Math.max(5, favorito.apoyo - (jugada === 'trapos' ? 11 : 4)));
      if (jugada === 'trapos') ctx.emitir('reputacion.cambia', { puntos: bien ? -1 : -4 });
      p.quedan -= 1; p.hechas.push(jugada);
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: ['social', 1.2] });
      ctx.emitir('diario.anotar', { texto: f.textos[bien ? 0 : 1]!, decision: `${f.nombre}, para ganar la candidatura`, menor: true });
      if (p.quedan < 1) votarPrimaria(ctx);
    },
    'politica.promesas'(ctx, { promesas }) {
      const { mundo } = ctx, motivo = motivoNoPromesas(mundo), c = datos(mundo).candidatura!, van = [...new Set(promesas)], partido = tuPartido(mundo)!;
      if (motivo) throw new Error(motivo);
      if (!van.length || van.length > TOPE_PROMESAS || van.some((x) => !promesaPorId(x))) throw new Error(`Elige hasta ${TOPE_PROMESAS} promesas`);
      c.promesas = van;
      apunta(mundo, van.reduce((n, x) => n + promesaPorId(x).gusta * (promesaPorId(x).de.includes(partido.ideologia) ? 1.35 : 0.85), 0) * 0.8);
      ctx.emitir('diario.anotar', { texto: `Ya tienes programa: ${van.map((x) => promesaPorId(x).texto.toLowerCase()).join(', ')}. Está impreso, así que ahora hay que cumplirlo.`, menor: true });
    },
    'politica.poner'(ctx, { importe }) {
      const { mundo } = ctx, motivo = motivoNoPoner(mundo, importe), c = datos(mundo).candidatura!;
      if (motivo) throw new Error(motivo);
      c.caja = cajaDe(mundo) + Math.round(importe);
      ctx.emitir('dinero.mueve', { concepto: 'Tu campaña', importe: -Math.round(importe) });
    },
    'politica.acto'(ctx, { id }) {
      const { mundo, azar } = ctx, f = ACTOS.find((x) => x.id === id), motivo = f ? motivoNoActo(mundo, id) : 'Eso no se puede', c = datos(mundo).candidatura!;
      if (motivo || !f) throw new Error(motivo ?? 'Eso no se puede');
      const coste = costeActo(mundo, id), rinde = hacer(ctx, requisitoActo), bien = azar.ocurre(probabilidadActo(mundo, id));
      c.caja = cajaDe(mundo) - coste; c.semanas = semanasDe(c) - 1; c.actos = [...(c.actos ?? []), id];
      apunta(mundo, (bien ? f.bien : f.mal) * (0.6 + rinde * 0.4));
      moverPolitica(mundo, bien ? 1.5 : 0, bien ? 0.5 : 0);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 2 : -1 });
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: ['social', 1.2], atributos: { carisma: 0.3 } });
      ctx.emitir('diario.anotar', { texto: f.textos[bien ? 0 : 1], decision: `${f.nombre}, en campaña`, menor: true });
    },
    'politica.debatir'(ctx, { opcion }) {
      const { mundo } = ctx, motivo = motivoNoDebatir(mundo), c = datos(mundo).candidatura!;
      if (motivo) throw new Error(motivo);
      const x: Debate = c.debate ?? { preguntas: preguntasDebate(mundo), van: 0, puntos: 0, dicho: [] }, r = DEBATE[x.preguntas[x.van]!]!.opciones[opcion];
      if (!r) throw new Error('Esa respuesta no existe');
      c.debate = { ...x, van: x.van + 1, puntos: x.puntos + r[1], dicho: [...x.dicho, opcion] };
      if (c.debate.van < x.preguntas.length) return;
      const total = c.debate.puntos + (nivel(mundo, 'inteligencia') + nivel(mundo, 'carisma') - 100) / 25;
      apunta(mundo, limitar(total * 1.15, -13, 14));
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: total > 4 ? 4 : total < 0 ? -4 : 0 });
      ctx.emitir('diario.anotar', { texto: total > 6 ? 'Has ganado el debate. Al salir, hasta el cámara te ha dado la mano.' : total > 1 ? 'El debate ha acabado en tablas. Cada partido ha celebrado su victoria.' : 'Has perdido el debate. En tu equipo dicen que «se ha visto otra cosa».', decision: 'El debate de campaña', importante: true });
    },
    'politica.presupuesto'({ mundo }, { reparto }) {
      const motivo = motivoNoGobernar(mundo), g = gobiernoTuyo(mundo)!;
      if (motivo) throw new Error(motivo);
      if (AREA_IDS.some((a) => !Number.isInteger(reparto[a]) || reparto[a] < 0 || reparto[a] > 60) || AREA_IDS.reduce((n, a) => n + reparto[a], 0) !== 100) throw new Error('Hay que repartirlo todo: 100 de 100');
      datos(mundo).gobierno = { ...g, reparto: Object.fromEntries(AREA_IDS.map((a) => [a, reparto[a]])) as Record<Area, number> };
    },
    'politica.equipo'(ctx, { puesto, candidato }) {
      const { mundo } = ctx, motivo = motivoNoGobernar(mundo), g = gobiernoTuyo(mundo)!, quien = EQUIPO[puesto] && candidatosEquipo(mundo, puesto)[candidato];
      if (motivo || !quien) throw new Error(motivo ?? 'Esa persona ya no está disponible');
      if (g.equipo[puesto]?.nombre === quien.nombre) throw new Error('Ya está en tu equipo');
      const antes = g.equipo[puesto];
      datos(mundo).gobierno = { ...g, equipo: { ...g.equipo, [puesto]: quien } };
      ctx.emitir('diario.anotar', { texto: antes ? `${quien.nombre} entra en tu equipo en lugar de ${antes.nombre}, que se ha llevado hasta la grapadora.` : `${quien.nombre} entra en tu equipo: ${EQUIPO[puesto].nombre.toLowerCase()}. Ha pedido una silla mejor.`, menor: true });
    },
    'politica.ley'(ctx, { id }) {
      const { mundo, azar } = ctx, l = LEYES.find((x) => x.id === id), motivo = l ? motivoNoLey(mundo, id) : 'Esa ley no existe', { id: paisId } = paisDe(mundo), n = mundo.datos.noticias;
      if (motivo || !l) throw new Error(motivo ?? 'Esa ley no existe');
      hacer(ctx, { clave: 'politica:ley', energia: 10 });
      const sale = azar.ocurre(probabilidadLey(mundo, id)), gusta = (l.efecto.felicidad ?? 0) >= 0;
      datos(mundo).leyPedida = mundo.anio;
      if (sale) {
        n.leyes[paisId] = [...(n.leyes[paisId] ?? []).filter((v) => leyPorId(v.id).asunto !== l.asunto), { id, desde: mundo.anio }];
        ctx.emitir('ley.aprobada', { id });
        moverPolitica(mundo, gusta ? 6 : -4, 4);
        ctx.emitir('carrera.prestigio', { puntos: 4 });
      } else moverPolitica(mundo, -1, -2);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: sale ? 6 : -4 });
      ctx.emitir('diario.anotar', { texto: sale ? `Se aprueba tu ley: ${l.nombre.toLowerCase()}. ${l.texto}` : `Tu ley no sale adelante: ${l.nombre.toLowerCase()}. Han faltado votos, y dos eran de los tuyos.`, importante: true });
    },
  },
};
