/** Concursos de televisión: el casting, las rondas y lo que queda después, que puede ser dinero, fama o vergüenza. */
import { CONCURSOS, DE_ENTRADA, ESCALERA, ESCENAS, POR_TELEFONO, PREGUNTAS, SEGUROS, TODAS_ESCENAS, YA_DENTRO, type Escena, type TipoConcurso } from '../datos/concursos';
import { nombresDe } from '../datos/lugares/culturas';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { sortearAspecto, type Aspecto } from './aspecto';
import { motivoAusente } from './ausencia';
import { caracterDe, soltura } from './caracter';
import { motivoReinar } from './corona';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui, redondo, renta } from './lugar';
import { sortearCultura, sortearNombre } from './nombres';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';

/** Quien compite contigo. `fuera` es la ronda en la que cayó. */
export interface Rival { nombre: string; sexo: Sexo; edad: number; aspecto: Aspecto; apoyo: number; fuera?: number }

export interface Programa {
  tipo: TipoConcurso;
  /** Desde 0. */
  ronda: number;
  /** De 0 a 100: lo que gustas al jurado o al público. No se usa en el de preguntas. */
  apoyo: number;
  /** Cómo ha ido la ronda anterior. */
  cuenta: string | null;
  /** La pregunta de ahora: cuál es, en qué orden salen sus opciones y cuáles se han quitado. */
  pregunta: { nivel: number; cual: number; orden: number[]; quitadas: number[] } | null;
  /** Ayudas que quedan. */
  mitad: boolean;
  publico: boolean;
  /** Lo que ha dicho el público, en tanto por ciento y en el orden de las opciones. */
  votos: number[] | null;
  /** La llamada a alguien de tu vida: si falta, todavía se puede hacer. */
  llamar?: boolean;
  llamada?: { personaId: string; /** Su sitio en la pantalla. */ opcion: number; seguridad: 0 | 1 | 2; frase: number } | null;
  /** Lo que has dado por última respuesta. Ya no se puede cambiar. */
  dicha?: number;
  /** Las pruebas que tocan esta vez, por orden. */
  escenas?: string[];
  rivales?: Rival[];
}
export interface Participacion { tipo: TipoConcurso; anio: number; ronda: number; gana: boolean; premio: number }

declare module '../motor/tipos' {
  interface DatosSistemas {
    concursos: { actual: Programa | null; historial: Participacion[]; /** Preguntas que ya te han hecho. */ usadas: string[]; ultima: string | null };
  }
  interface Eventos {
    'concurso.casting': { tipo: TipoConcurso };
    /** La opción elegida, por su sitio en la pantalla. */
    'concurso.responder': { opcion: number };
    'concurso.ayuda': { cual: 'mitad' | 'publico' };
    'concurso.llamar': { personaId: string };
    /** «Sí, es mi última respuesta». */
    'concurso.decir': { opcion: number };
    'concurso.plantarse': Record<string, never>;
  }
}
export const concursosInicial = (): Mundo['datos']['concursos'] => ({ actual: null, historial: [], usadas: [], ultima: null });
const datos = (mundo: Mundo) => mundo.datos.concursos;

export const costeCasting = (mundo: Mundo, tipo: TipoConcurso) => aqui(mundo, CONCURSOS[tipo].inscripcion);
const REQ = (mundo: Mundo, tipo: TipoConcurso): Requisitos => ({ clave: `concurso:${tipo}`, energia: CONCURSOS[tipo].energia, coste: costeCasting(mundo, tipo), porAnio: 1, edad: CONCURSOS[tipo].edad });
export function motivoNoCasting(mundo: Mundo, tipo: TipoConcurso): string | null {
  const d = datos(mundo), ultimo = d.historial.findLast((x) => x.tipo === tipo);
  return d.actual ? 'Termina primero el que has empezado' : d.historial.some((x) => x.tipo === tipo && x.gana) ? 'Ya lo ganaste' : motivoAusente(mundo) ?? motivoReinar(mundo) ?? (ultimo && mundo.anio - ultimo.anio < 5 ? `Podrás volver en ${ultimo.anio + 5}` : null) ?? motivoNoHacer(mundo, REQ(mundo, tipo));
}
export function probabilidadCasting(mundo: Mundo, tipo: TipoConcurso): number {
  const [atributo, dificultad] = CONCURSOS[tipo].casting, yo = mundo.protagonistaId;
  return limitar(0.32 + (caracterDe(mundo, yo).atributos[atributo] - dificultad) / 130 + (mundo.datos.popularidad.de[yo] ?? 0) / 250, 0.06, 0.85);
}
export const premioDeRonda = (mundo: Mundo, n: number) => redondo(renta(mundo, ESCALERA[n] ?? 0));
/** Lo que te llevas si te plantas ahora, y si fallas. */
export const ganadoHasta = (mundo: Mundo, ronda: number) => (ronda > 0 ? premioDeRonda(mundo, ronda - 1) : 0);
export const aseguradoHasta = (mundo: Mundo, ronda: number) => { const s = SEGUROS.filter((x) => x < ronda).at(-1); return s === undefined ? 0 : premioDeRonda(mundo, s); };
export const premioFinal = (mundo: Mundo, tipo: TipoConcurso) => redondo(renta(mundo, CONCURSOS[tipo].premio));
export const preguntaDe = (p: Programa) => PREGUNTAS[p.pregunta!.nivel]![p.pregunta!.cual]!;
export const escenaDe = (p: Programa): Escena | null => (p.tipo === 'preguntas' ? null : p.escenas ? TODAS_ESCENAS[p.tipo].find((e) => e.id === p.escenas![p.ronda]) ?? null : ESCENAS[p.tipo][p.ronda] ?? null);
/** A quién puedes llamar: gente cercana con edad para saber algo. */
export const quienesLlamar = (mundo: Mundo): string[] => Object.entries(mundo.datos.vinculos.con)
  .filter(([id, v]) => { const p = mundo.personas[id]; return p && !p.fallecimiento && !v.distante && v.cercania >= 40 && edadDe(mundo, p) >= 14; })
  .sort((a, b) => b[1].cercania - a[1].cercania).slice(0, 6).map(([id]) => id);
const NIVEL = (ronda: number) => (ronda < 4 ? 0 : ronda < 7 ? 1 : 2);
/** Lo que te ha dicho quien ha cogido el teléfono. */
export const loQueDice = (p: Programa): string | null => (p.llamada ? POR_TELEFONO[p.llamada.seguridad][p.llamada.frase]!.replace('{r}', () => `«${preguntaDe(p).opciones[p.pregunta!.orden[p.llamada!.opcion]!]}»`) : null);

/** Las pruebas de esta edición: cuatro al azar y la final. */
function sortearEscenas(ctx: Contexto, tipo: 'cocina' | 'convivencia'): string[] {
  const libres = TODAS_ESCENAS[tipo].map((e) => e.id).filter((id) => id !== 'final'), van: string[] = [];
  while (van.length < CONCURSOS[tipo].rondas - 1) van.push(libres.splice(ctx.azar.entero(0, libres.length - 1), 1)[0]!);
  const peso = (id: string) => (id === DE_ENTRADA ? 0 : YA_DENTRO.includes(id) ? 2 : 1);
  return [...van.sort((a, b) => peso(a) - peso(b)), 'final'];
}
function sortearRivales({ mundo, azar }: Contexto): Rival[] {
  const { paisId } = protagonista(mundo), usados = new Set([protagonista(mundo).nombre]);
  return Array.from({ length: 6 }, (_, i) => {
    const cultura = sortearCultura(azar, paisId), sexo = i % 2 ? 'hombre' as const : 'mujer' as const, edad = azar.entero(20, 62);
    let nombre = sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - edad));
    for (let n = 0; n < 8 && usados.has(nombre); n++) nombre = sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - edad));
    usados.add(nombre);
    return { nombre, sexo, edad, aspecto: sortearAspecto(azar, sexo, [], {}, { paisId, cultura }), apoyo: azar.entero(38, 62) };
  });
}
export const quedan = (p: Programa) => (p.rivales ?? []).filter((r) => r.fuera === undefined);
/** Suben y bajan como tú, y se va quien menos gusta. Devuelve su nombre. */
function pasaRonda({ azar }: Contexto, p: Programa): string | null {
  for (const r of quedan(p)) r.apoyo = Math.round(limitar(r.apoyo + azar.entero(-13, 16)));
  const cae = quedan(p).length > 2 ? quedan(p).reduce((a, b) => (b.apoyo < a.apoyo ? b : a)) : null;
  if (cae) cae.fuera = p.ronda;
  return cae?.nombre ?? null;
}

function preguntar(ctx: Contexto, p: Programa) {
  const { mundo, azar } = ctx, d = datos(mundo), nivel = NIVEL(p.ronda);
  let libres = PREGUNTAS[nivel]!.map((_, i) => i).filter((i) => !d.usadas.includes(`${nivel}-${i}`));
  if (!libres.length) { d.usadas = d.usadas.filter((x) => !x.startsWith(`${nivel}-`)); libres = PREGUNTAS[nivel]!.map((_, i) => i); }
  const cual = azar.elegir(libres), orden = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = azar.entero(0, i); [orden[i], orden[j]] = [orden[j]!, orden[i]!]; }
  d.usadas.push(`${nivel}-${cual}`);
  p.pregunta = { nivel, cual, orden, quitadas: [] };
  p.votos = null; p.llamada = null; delete p.dicha;
}
/** Se apagan los focos: se cobra y se cuenta. */
function terminar(ctx: Contexto, gana: boolean, premio: number, texto: string) {
  const { mundo } = ctx, d = datos(mundo), p = d.actual!, yo = mundo.protagonistaId, f = CONCURSOS[p.tipo];
  const cerca = gana ? 1 : p.ronda / f.rondas, ridiculo = p.tipo !== 'preguntas' && !gana && p.apoyo < 25;
  d.historial.push({ tipo: p.tipo, anio: mundo.anio, ronda: p.ronda, gana, premio });
  d.actual = null; d.ultima = texto;
  if (premio) ctx.emitir('dinero.mueve', { concepto: 'Concursos de televisión', importe: premio });
  const fama = ({ preguntas: 9, cocina: 20, convivencia: 32 }[p.tipo]) * (0.25 + cerca * 0.75);
  ctx.emitir('popularidad.cambia', { personaId: yo, puntos: Math.round(fama) });
  ctx.emitir('redes.sacudida', { seguidores: Math.round(fama * (ridiculo ? 0.8 : 1.6)) / 100 });
  ctx.emitir('reputacion.cambia', { puntos: gana ? 4 : ridiculo ? -5 : cerca > 0.5 ? 1 : 0 });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: gana ? 14 : ridiculo ? -9 : Math.round(cerca * 6) - 1 });
  ctx.emitir('diario.anotar', { texto: ridiculo ? `${texto} Un trozo tuyo de siete segundos lleva dos millones de reproducciones, y no es tu mejor trozo.` : texto, importante: gana || p.tipo !== 'preguntas' });
}
function responderPregunta(ctx: Contexto, p: Programa, sitio: number) {
  const { mundo } = ctx, q = p.pregunta!;
  sitio = p.dicha ?? sitio;
  if (!(sitio in q.orden) || q.quitadas.includes(sitio)) throw new Error('Esa opción no está');
  if (q.orden[sitio] === 0) {
    p.ronda += 1;
    if (p.ronda >= CONCURSOS.preguntas.rondas) return terminar(ctx, true, premioFinal(mundo, 'preguntas'), `Has acertado las diez preguntas de «${CONCURSOS.preguntas.nombre}» y te llevas ${enMoneda(mundo, premioFinal(mundo, 'preguntas'))}. Ha caído confeti y has tragado un poco.`);
    p.cuenta = `¡Correcto! Ya tienes ${enMoneda(mundo, ganadoHasta(mundo, p.ronda))}.`;
    return preguntar(ctx, p);
  }
  const queda = aseguradoHasta(mundo, p.ronda), buena = preguntaDe(p).opciones[0];
  terminar(ctx, false, queda, `Has fallado en «${CONCURSOS.preguntas.nombre}». Era «${buena}». ${queda ? `Te llevas ${enMoneda(mundo, queda)}, que ya no te podían quitar.` : 'Te llevas un bolígrafo del programa.'}`);
}
function responderEscena(ctx: Contexto, p: Programa, i: number) {
  const { mundo, azar } = ctx, e = escenaDe(p)!, o = e.opciones[i], f = CONCURSOS[p.tipo], c = caracterDe(mundo, mundo.protagonistaId);
  if (!o) throw new Error('Esa opción no está');
  const [que, dificultad] = o.prueba, tuyo = que === 'cocina' ? soltura(c, 'cocina') : c.atributos[que];
  const [texto, apoyo] = azar.ocurre(conSuerte(mundo, limitar(0.56 + (tuyo - dificultad) / 95, 0.08, 0.93))) ? o.bien : o.mal;
  p.apoyo = Math.round(limitar(p.apoyo + apoyo)); p.ronda += 1; p.cuenta = texto;
  if (p.ronda >= f.rondas) {
    const gana = azar.ocurre(conSuerte(mundo, limitar((p.apoyo - 35) / 75, 0.02, 0.88))), premio = gana ? premioFinal(mundo, p.tipo) : redondo(renta(mundo, 4000));
    return terminar(ctx, gana, premio, gana ? `${texto} Has ganado «${f.nombre}» y ${enMoneda(mundo, premio)}. Has levantado el trofeo por el lado que no era.` : `${texto} Has quedado en segundo lugar en «${f.nombre}», con ${enMoneda(mundo, premio)} y un ramo de flores enorme.`);
  }
  // A quien va en cabeza no lo echa nadie.
  const enCabeza = p.rivales && quedan(p).every((r) => r.apoyo <= p.apoyo);
  if (!enCabeza && azar.ocurre(conSuerte(mundo, limitar(0.12 + (45 - p.apoyo) / 70, 0.02, 0.85), -0.05))) {
    const paga = redondo(renta(mundo, 400 * p.ronda));
    terminar(ctx, false, paga, `${texto} Te han eliminado de «${f.nombre}» ${p.ronda === 1 ? 'a la primera' : `después de ${p.ronda} ${p.tipo === 'cocina' ? 'pruebas' : 'semanas'}`}.`);
    return;
  }
  const cae = pasaRonda(ctx, p);
  if (cae) p.cuenta = `${texto} Se despide ${cae}.`;
}

export const concursos: Sistema = {
  id: 'concursos',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.concursos = concursosInicial()),

  /** Un programa a medias no espera: si pasa el año, te has ido. */
  anual(ctx) {
    const { mundo } = ctx, d = datos(mundo), p = d.actual;
    d.ultima = null;
    if (!p) return;
    if (p.dicha !== undefined && !protagonista(mundo).fallecimiento && p.pregunta!.orden[p.dicha] !== 0) { responderPregunta(ctx, p, p.dicha); d.ultima = null; return; }
    if (edadDe(mundo, protagonista(mundo)) < 18 || protagonista(mundo).fallecimiento) { d.actual = null; return; }
    terminar(ctx, false, p.tipo === 'preguntas' ? ganadoHasta(mundo, p.ronda) : 0, `Has dejado «${CONCURSOS[p.tipo].nombre}» a medias y te has ido a casa.`);
    d.ultima = null;
  },

  escucha: {
    'concurso.casting'(ctx, { tipo }) {
      const { mundo, azar } = ctx, motivo = motivoNoCasting(mundo, tipo), d = datos(mundo), f = CONCURSOS[tipo], p = probabilidadCasting(mundo, tipo);
      if (motivo) throw new Error(motivo);
      const { coste } = REQ(mundo, tipo);
      hacer(ctx, REQ(mundo, tipo));
      ctx.emitir('dinero.mueve', { concepto: 'Castings de televisión', importe: -coste! });
      d.ultima = null;
      if (!azar.ocurre(conSuerte(mundo, p))) { d.ultima = f.noPasa; return ctx.emitir('diario.anotar', { texto: f.noPasa, menor: true }); }
      d.actual = { tipo, ronda: 0, apoyo: 50, cuenta: f.pasa, pregunta: null, mitad: tipo === 'preguntas', publico: tipo === 'preguntas', votos: null };
      if (tipo !== 'preguntas') { d.actual.escenas = sortearEscenas(ctx, tipo); d.actual.rivales = sortearRivales(ctx); }
      if (tipo === 'preguntas') preguntar(ctx, d.actual);
      ctx.emitir('diario.anotar', { texto: f.pasa, menor: true });
    },
    'concurso.responder'(ctx, { opcion }) {
      const p = datos(ctx.mundo).actual;
      if (!p) throw new Error('No estás en ningún concurso');
      if (p.tipo === 'preguntas') responderPregunta(ctx, p, opcion); else responderEscena(ctx, p, opcion);
    },
    'concurso.ayuda'(ctx, { cual }) {
      const { mundo, azar } = ctx, p = datos(mundo).actual;
      if (!p?.pregunta || !p[cual] || p.dicha !== undefined) throw new Error('Esa ayuda ya no está');
      p[cual] = false;
      const { orden, quitadas, nivel } = p.pregunta, malas = orden.map((x, i) => (x === 0 ? -1 : i)).filter((i) => i >= 0 && !quitadas.includes(i));
      if (cual === 'mitad') { while (malas.length > 1) quitadas.push(malas.splice(azar.entero(0, malas.length - 1), 1)[0]!); return; }
      const peso = orden.map((x, i) => (quitadas.includes(i) ? 0 : x === 0 ? [70, 45, 26][nivel]! + azar.entero(0, 15) : azar.entero(5, 25))), suma = peso.reduce((a, b) => a + b, 0);
      p.votos = peso.map((n) => Math.round((n / suma) * 100));
    },
    'concurso.llamar'(ctx, { personaId }) {
      const { mundo, azar } = ctx, p = datos(mundo).actual;
      if (!p?.pregunta || p.llamar === false || p.dicha !== undefined) throw new Error('Esa ayuda ya no está');
      if (!quienesLlamar(mundo).includes(personaId)) throw new Error('No puedes llamar a esa persona');
      p.llamar = false;
      const { orden, quitadas, nivel } = p.pregunta, sabe = limitar([0.86, 0.6, 0.36][nivel]! + (caracterDe(mundo, personaId).atributos.inteligencia - 50) / 110 + (edadDe(mundo, persona(mundo, personaId)) < 18 ? -0.12 : 0), 0.12, 0.97);
      const acierta = azar.ocurre(sabe), malas = orden.map((x, i) => (x === 0 ? -1 : i)).filter((i) => i >= 0 && !quitadas.includes(i));
      const duda = sabe + (acierta ? 0.12 : -0.22) + azar.entero(-15, 15) / 100, seguridad = duda > 0.78 ? 2 : duda > 0.46 ? 1 : 0;
      p.llamada = { personaId, opcion: acierta || !malas.length ? orden.indexOf(0) : azar.elegir(malas), seguridad, frase: azar.entero(0, POR_TELEFONO[seguridad].length - 1) };
    },
    'concurso.decir'(ctx, { opcion }) {
      const p = datos(ctx.mundo).actual;
      if (!p?.pregunta || p.dicha !== undefined || !(opcion in p.pregunta.orden) || p.pregunta.quitadas.includes(opcion)) throw new Error('Esa opción no está');
      p.dicha = opcion;
    },
    'concurso.plantarse'(ctx) {
      const { mundo } = ctx, p = datos(mundo).actual;
      if (!p || p.dicha !== undefined) throw new Error('Ya no puedes plantarte');
      const lleva = p.tipo === 'preguntas' ? ganadoHasta(mundo, p.ronda) : 0, { nombre } = CONCURSOS[p.tipo];
      terminar(ctx, false, lleva, lleva ? `Te has plantado en «${nombre}» con ${enMoneda(mundo, lleva)}. Te sabías la siguiente, o eso dices ahora.` : `Has dejado «${nombre}» antes de tiempo. Te han guardado el micrófono de recuerdo.`);
    },
  },
};
