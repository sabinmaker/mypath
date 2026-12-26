/** Un caso de tu oficio al año: lees lo que se sabe, decides y ves qué pasa. Quien juzga tiene además sus juicios. */
import { CASOS_COMUNES, casosDe, type OpcionCaso } from '../datos/casos';
import { COARTADAS, DICEN, EN_BLANCO, JUICIOS, MOLDES, PENAS, SOSPECHAS, type Juicio, type Pena } from '../datos/juicios';
import { oficioPorId } from '../datos/oficios';
import { protagonista } from '../motor/consultas';
import type { Azar } from '../motor/azar';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { esProfesional } from './atleta';
import { tuProfesion } from './autonomo';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { nombrePuesto } from './ocupaciones';
import { segunGenero } from './textos';

declare module '../motor/tipos' {
  interface DatosSistemas { casos?: { /** Año en que se vio cada uno. */ vistos: Record<string, number>; hechos: number; acertados: number; juicios: number; justos: number } }
  interface Eventos { 'caso.resolver': { oficio: string; opcion: number; pena?: Pena } }
}
const datos = (mundo: Mundo) => (mundo.datos.casos ??= { vistos: {}, hechos: 0, acertados: 0, juicios: 0, justos: 0 });

/** De qué trabajas ahora, para saber qué casos te tocan. */
export function oficioDeCaso(mundo: Mundo, propio: boolean): { oficio: string; nombre: string } | null {
  const yo = protagonista(mundo), e = mundo.datos.trabajo.empleo;
  if (yo.fallecimiento) return null;
  // Los de deporte son para quien entrena o arbitra, no para quien juega.
  if (!propio) return e && !esProfesional(mundo) && e.jornada !== 'verano' ? { oficio: e.oficio, nombre: nombrePuesto(e.oficio, e.puesto, yo) } : null;
  const tuya = tuProfesion(mundo), oficio = tuya?.ficha.oficios.find((o) => casosDe(o).length);
  return tuya && oficio && oficio !== e?.oficio ? { oficio, nombre: segunGenero(tuya.ficha.nombre, yo.sexo) } : null;
}

export interface CasoDeHoy { id: string; titulo: string; historia: string; pistas: string[]; opciones: OpcionCaso[] }
const ESPERA = 10;
/** El que toca este año. Primero los de tu oficio; las respuestas salen cada vez en otro orden. */
export function casoDe(mundo: Mundo, oficio: string): CasoDeHoy {
  const vistos = mundo.datos.casos?.vistos ?? {}, azar = azarDe(mundo, `caso:${oficio}`), libre = (x: { id: string }) => (vistos[x.id] ?? -99) <= mundo.anio - ESPERA;
  const suyos = casosDe(oficio).filter(libre), comunes = CASOS_COMUNES.filter(libre), todos = [...casosDe(oficio), ...CASOS_COMUNES];
  const c = suyos.length ? azar.elegir(suyos) : comunes.length ? azar.elegir(comunes) : todos.sort((a, b) => (vistos[a.id] ?? 0) - (vistos[b.id] ?? 0))[0]!;
  return { ...c, opciones: mezclar(azar, c.opciones) };
}
function mezclar<T>(azar: Azar, lista: readonly T[]): T[] {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) { const j = azar.entero(0, i); [l[i], l[j]] = [l[j]!, l[i]!]; }
  return l;
}

const mayuscula = (t: string) => t.replace(/^(«?)(.)/, (_, a: string, b: string) => a + b.toUpperCase());
const con = (t: string, q: string) => mayuscula(t.replaceAll('{q}', q).replace(/\bde el /g, 'del ').replace(/\ba el /g, 'al ')).replace(/(\. )([a-zñ])/g, (_, a: string, b: string) => a + b.toUpperCase());
function montar(azar: Azar, n: number): Juicio {
  const molde = azar.elegir(MOLDES), gente = mezclar(azar, molde.acusados).slice(0, 3), nadie = azar.ocurre(0.22), fue = nadie ? -1 : azar.entero(0, 2);
  const [coartadas, sospechas, dicen, blanco] = [COARTADAS, SOSPECHAS, DICEN, EN_BLANCO].map((l) => mezclar(azar, l)) as [string[], string[], string[], string[]], pruebas: string[] = [];
  gente.forEach((q, i) => {
    if (i === fue) pruebas.push(...mezclar(azar, molde.fuertes).slice(0, 2).map((t) => con(t, q)));
    else { if (!nadie || i) pruebas.push(con(coartadas.pop()!, q)); if (nadie || azar.ocurre(0.7)) pruebas.push(con(sospechas.pop()!, q)); }
  });
  if (nadie) pruebas.push(blanco.pop()!);
  return {
    id: `m${n}`, titulo: molde.titulo, historia: molde.historia, pena: molde.pena, fue, acusados: gente.map((q) => ({ quien: mayuscula(q), dice: dicen.pop()! })), pruebas: mezclar(azar, pruebas),
    verdad: nadie ? 'Nunca se supo quién fue. Lo que sí se supo, años después, es que no había sido nadie de esa sala.' : con(molde.verdad, gente[fue]!),
  };
}
/** El juicio que tienes sobre la mesa. */
export function juicioDe(mundo: Mundo): Juicio {
  const d = mundo.datos.casos, n = d?.juicios ?? 0, azar = azarDe({ ...mundo, anio: 0 }, `juicio:${n}`), nuevos = JUICIOS.filter((j) => !d?.vistos[`j-${j.id}`]);
  return nuevos.length && n % 3 !== 2 ? azar.elegir(nuevos) : montar(azar, n);
}

const JUICIOS_AL_ANIO = 2;
const requisito = (oficio: string): Requisitos => ({ clave: `caso:${oficio}`, energia: 7, porAnio: oficio === 'juez' ? JUICIOS_AL_ANIO : 1 });
export const energiaCaso = (oficio: string) => requisito(oficio);
export function motivoNoCaso(mundo: Mundo, oficio: string): string | null {
  if (![false, true].some((p) => oficioDeCaso(mundo, p)?.oficio === oficio)) return 'No trabajas de esto';
  const r = requisito(oficio);
  if (vecesHecho(mundo, r.clave) >= r.porAnio!) return oficio === 'juez' ? 'Has cerrado los juicios de este año' : 'Has resuelto el de este año';
  return motivoNoHacer(mundo, r);
}

/** Qué tal se ha juzgado: a quién y con cuánta mano dura. */
export function valorar(j: Juicio, opcion: number, pena: Pena | undefined): 0 | 1 | 2 {
  if (opcion !== j.fue) return 0;
  if (opcion < 0) return 2;
  const orden = Object.keys(PENAS);
  return Math.abs(orden.indexOf(pena ?? 'media') - orden.indexOf(j.pena)) === 0 ? 2 : 1;
}

function resolver(ctx: Contexto, oficio: string, opcion: number, pena?: Pena) {
  const { mundo } = ctx, no = motivoNoCaso(mundo, oficio), yo = mundo.protagonistaId;
  if (no) throw new Error(no);
  let vale: 0 | 1 | 2, texto: string;
  if (oficio === 'juez') {
    const j = juicioDe(mundo);
    if (opcion < -1 || opcion >= j.acusados.length || (opcion >= 0 && (!pena || !PENAS[pena]))) throw new Error('Elige a quién condenar y con qué pena');
    vale = valorar(j, opcion, pena);
    const quien = opcion < 0 ? 'nadie' : j.acusados[opcion]!.quien.replace(/^./, (l) => l.toLowerCase());
    texto = `${j.titulo}: ${opcion < 0 ? 'has absuelto a todos' : `has condenado a ${quien}, con una pena ${PENAS[pena!].nombre.toLowerCase()}`}. ${vale === 2 ? 'Con el tiempo se ha visto que era lo justo.' : vale === 1 ? `Era la persona correcta, pero la pena no ha convencido a nadie.` : j.fue < 0 ? 'Has condenado a alguien inocente.' : opcion < 0 ? 'Quien lo hizo ha salido por la puerta.' : 'Te has equivocado de persona.'} ${j.verdad}`.replace(/ a el /g, ' al ');
    datos(mundo).vistos[`j-${j.id}`] = mundo.anio;
    datos(mundo).juicios += 1;
    if (vale === 2) datos(mundo).justos += 1;
    if (vale !== 1) ctx.emitir('reputacion.cambia', { puntos: vale ? 2 : -2.5 });
  } else {
    const c = casoDe(mundo, oficio), o = c.opciones[opcion];
    if (!o) throw new Error('Elige qué hacer');
    vale = o.vale;
    texto = `${c.titulo}: ${o.pasa.replace(/^(.)/, (l) => l.toLowerCase())}`;
    datos(mundo).vistos[c.id] = mundo.anio;
    datos(mundo).hechos += 1;
    if (vale === 2) datos(mundo).acertados += 1;
  }
  hacer(ctx, requisito(oficio));
  const propio = mundo.datos.trabajo.empleo?.oficio !== oficio, puntos = [-5, 1, 6][vale]!;
  ctx.emitir(propio ? 'autonomo.agenda' : 'trabajo.rinde', { puntos });
  if (vale !== 1) ctx.emitir('carrera.prestigio', { puntos: vale ? 2.5 : -1.5 });
  if (!vale) ctx.emitir('estres.cambia', { puntos: 4 });
  const { habilidad } = oficioPorId(oficio);
  ctx.emitir('persona.aprende', { personaId: yo, ...(habilidad && { habilidad: [habilidad, vale ? 1.4 : 0.8] }) });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: [-4, 0, 4][vale]! });
  ctx.emitir('diario.anotar', { texto, menor: true });
  ctx.emitir('actividad.hecha', { clave: `caso:${oficio}`, momentos: ['trabajo'] });
}

export const casos: Sistema = { id: 'casos', propio: true, iniciar: ({ mundo }) => void delete mundo.datos.casos, escucha: { 'caso.resolver': (ctx, { oficio, opcion, pena }) => resolver(ctx, oficio, opcion, pena) } };
