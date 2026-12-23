/** Concursos de televisión: el casting, las rondas y lo que queda después, que puede ser dinero, fama o vergüenza. */
import { CONCURSOS, ESCALERA, ESCENAS, PREGUNTAS, SEGUROS, type Escena, type TipoConcurso } from '../datos/concursos';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { motivoAusente } from './ausencia';
import { caracterDe, soltura } from './caracter';
import { motivoReinar } from './corona';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { redondo, renta } from './lugar';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';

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
    'concurso.plantarse': Record<string, never>;
  }
}
export const concursosInicial = (): Mundo['datos']['concursos'] => ({ actual: null, historial: [], usadas: [], ultima: null });
const datos = (mundo: Mundo) => mundo.datos.concursos;

const REQ = (tipo: TipoConcurso): Requisitos => ({ clave: `concurso:${tipo}`, energia: CONCURSOS[tipo].energia, porAnio: 1, edad: CONCURSOS[tipo].edad });
export function motivoNoCasting(mundo: Mundo, tipo: TipoConcurso): string | null {
  const d = datos(mundo), ultimo = d.historial.findLast((x) => x.tipo === tipo);
  return d.actual ? 'Termina primero el que has empezado' : d.historial.some((x) => x.tipo === tipo && x.gana) ? 'Ya lo ganaste' : motivoAusente(mundo) ?? motivoReinar(mundo) ?? (ultimo && mundo.anio - ultimo.anio < 5 ? `Podrás volver en ${ultimo.anio + 5}` : null) ?? motivoNoHacer(mundo, REQ(tipo));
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
export const escenaDe = (p: Programa): Escena | null => (p.tipo === 'preguntas' ? null : ESCENAS[p.tipo][p.ronda] ?? null);

function preguntar(ctx: Contexto, p: Programa) {
  const { mundo, azar } = ctx, d = datos(mundo), nivel = p.ronda < 2 ? 0 : p.ronda < 5 ? 1 : 2;
  let libres = PREGUNTAS[nivel]!.map((_, i) => i).filter((i) => !d.usadas.includes(`${nivel}-${i}`));
  if (!libres.length) { d.usadas = d.usadas.filter((x) => !x.startsWith(`${nivel}-`)); libres = PREGUNTAS[nivel]!.map((_, i) => i); }
  const cual = azar.elegir(libres), orden = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = azar.entero(0, i); [orden[i], orden[j]] = [orden[j]!, orden[i]!]; }
  d.usadas.push(`${nivel}-${cual}`);
  p.pregunta = { nivel, cual, orden, quitadas: [] };
  p.votos = null;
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
  if (!(sitio in q.orden) || q.quitadas.includes(sitio)) throw new Error('Esa opción no está');
  if (q.orden[sitio] === 0) {
    p.ronda += 1;
    if (p.ronda >= CONCURSOS.preguntas.rondas) return terminar(ctx, true, premioFinal(mundo, 'preguntas'), `Has acertado las siete preguntas de «${CONCURSOS.preguntas.nombre}» y te llevas ${enMoneda(mundo, premioFinal(mundo, 'preguntas'))}. Ha caído confeti y has tragado un poco.`);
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
  if (azar.ocurre(conSuerte(mundo, limitar(0.12 + (45 - p.apoyo) / 70, 0.02, 0.85), -0.05))) {
    const paga = redondo(renta(mundo, 400 * p.ronda));
    terminar(ctx, false, paga, `${texto} Te han eliminado de «${f.nombre}» ${p.ronda === 1 ? 'a la primera' : `después de ${p.ronda} ${p.tipo === 'cocina' ? 'pruebas' : 'semanas'}`}.`);
  }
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
    if (edadDe(mundo, protagonista(mundo)) < 18 || protagonista(mundo).fallecimiento) { d.actual = null; return; }
    terminar(ctx, false, p.tipo === 'preguntas' ? ganadoHasta(mundo, p.ronda) : 0, `Has dejado «${CONCURSOS[p.tipo].nombre}» a medias y te has ido a casa.`);
    d.ultima = null;
  },

  escucha: {
    'concurso.casting'(ctx, { tipo }) {
      const { mundo, azar } = ctx, motivo = motivoNoCasting(mundo, tipo), d = datos(mundo), f = CONCURSOS[tipo], p = probabilidadCasting(mundo, tipo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, REQ(tipo));
      d.ultima = null;
      if (!azar.ocurre(conSuerte(mundo, p))) { d.ultima = f.noPasa; return ctx.emitir('diario.anotar', { texto: f.noPasa, menor: true }); }
      d.actual = { tipo, ronda: 0, apoyo: 50, cuenta: f.pasa, pregunta: null, mitad: tipo === 'preguntas', publico: tipo === 'preguntas', votos: null };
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
      if (!p?.pregunta || !p[cual]) throw new Error('Esa ayuda ya no está');
      p[cual] = false;
      const { orden, quitadas, nivel } = p.pregunta, malas = orden.map((x, i) => (x === 0 ? -1 : i)).filter((i) => i >= 0 && !quitadas.includes(i));
      if (cual === 'mitad') { while (malas.length > 1) quitadas.push(malas.splice(azar.entero(0, malas.length - 1), 1)[0]!); return; }
      const peso = orden.map((x, i) => (quitadas.includes(i) ? 0 : x === 0 ? [70, 45, 26][nivel]! + azar.entero(0, 15) : azar.entero(5, 25))), suma = peso.reduce((a, b) => a + b, 0);
      p.votos = peso.map((n) => Math.round((n / suma) * 100));
    },
    'concurso.plantarse'(ctx) {
      const { mundo } = ctx, p = datos(mundo).actual;
      if (!p) throw new Error('No estás en ningún concurso');
      const lleva = p.tipo === 'preguntas' ? ganadoHasta(mundo, p.ronda) : 0, { nombre } = CONCURSOS[p.tipo];
      terminar(ctx, false, lleva, lleva ? `Te has plantado en «${nombre}» con ${enMoneda(mundo, lleva)}. Te sabías la siguiente, o eso dices ahora.` : `Has dejado «${nombre}» antes de tiempo. Te han guardado el micrófono de recuerdo.`);
    },
  },
};
