/** Cine, música, libros y lo demás: audiciones, estrenos, críticas, público y premios. */
import { ARTES, ARTES_ORDEN, CRITICAS, PAPELES, TITULOS_OBRA, tipoObra, type Arte, type TipoObra } from '../datos/obras';
import { CLIENTES_MURAL } from '../datos/escena';
import { protagonista } from '../motor/consultas';
import { Azar } from '../motor/azar';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { caracterDe } from './caracter';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { aqui, redondo, renta } from './lugar';
import { motivoProfesion } from './normas';
import { limitar } from './salud';
import { conSuerte, suerteDe } from './suerte';
import { enMoneda } from './textos';
import { empujeMusica, tuMusica } from './musico';
import { nivelArte, seDedica } from './vocacion';

export interface Obra {
  id: number; arte: Arte; tipo: string; titulo: string;
  /** Las giras no tienen. */
  genero: string | null;
  /** De qué habla una canción. */
  tema?: string;
  papel?: string;
  anio: number;
  /** De 0 a 100. */
  critica: number; publico: number;
  resena: string;
  dinero: number;
  premio?: true;
}
/** Un papel al que te puedes presentar este año. */
export interface Papel { cual: number; tipo: TipoObra; titulo: string; genero: string; papel: string; paga: number }

declare module '../motor/tipos' {
  interface DatosSistemas { obras: { hechas: Obra[]; siguiente: number; /** La obra que opta a premio, mientras decides cómo vas a la gala. */ opta: number | null } }
  interface Eventos {
    'obra.crear': { arte: Arte; tipo: string; titulo: string; genero: string; tema?: string; /** En un mural, cuál de las ideas que te han dado. */ idea?: number };
    'obra.audicion': { cual: number; ensayo: boolean };
  }
}
export const obrasInicial = (): Mundo['datos']['obras'] => ({ hechas: [], siguiente: 1, opta: null });
const datos = (mundo: Mundo) => mundo.datos.obras;
export const obrasDe = (mundo: Mundo, arte: Arte) => datos(mundo).hechas.filter((o) => o.arte === arte);
export const premiosDe = (mundo: Mundo) => datos(mundo).hechas.filter((o) => o.premio);

/** La fama que mantienen las obras: manda la mejor, y se va olvidando si no haces nada nuevo. */
export function famaObras(mundo: Mundo): number {
  const hechas = datos(mundo).hechas, valor = hechas.map((o) => tipoObra(o.arte, o.tipo).fama * (o.papel === 'Papel pequeño' ? 0.3 : 1) * (o.publico / 100) * 4.2 * 0.93 ** (mundo.anio - o.anio)).sort((a, b) => b - a);
  return Math.round(limitar((valor[0] ?? 0) + ((valor[1] ?? 0) + (valor[2] ?? 0)) * 0.3 + Math.min(4, premiosDe(mundo).length) * 5, 0, 86));
}

const EDAD = 16;
/** Las artes de las que vives: porque lo has decidido o porque te pagan por ello. Lo que se hace por gusto está en las aficiones. */
export const tusArtes = (mundo: Mundo): Arte[] => ARTES_ORDEN.filter((a) => seDedica(mundo, a) || mundo.datos.trabajo.empleo?.oficio === a);

/** La que manda ahora: de la que vives o, si no, la de tu última obra. */
export function arteActual(mundo: Mundo): Arte | undefined {
  const artes = tusArtes(mundo), ultima = datos(mundo).hechas.at(-1)?.arte;
  return artes.find((a) => mundo.datos.trabajo.empleo?.oficio === a) ?? artes.find((a) => a === ultima) ?? artes[0];
}
/** Un azar aparte para lo que tiene que salir igual cada vez que se mira. */
export function fijo(mundo: Mundo, texto: string): Azar {
  let n = 2166136261 ^ mundo.semilla;
  for (const c of `${texto}|${mundo.protagonistaId}`) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return new Azar({ azar: n | 0 });
}
/** El género que más gusta este año. */
export const deModa = (mundo: Mundo, arte: Arte): string => fijo(mundo, `moda:${arte}:${mundo.anio}`).elegir(ARTES[arte].generos);
const inventar = (azar: Azar) => (azar.ocurre(0.42) ? azar.elegir(TITULOS_OBRA.sueltos) : `${azar.elegir(TITULOS_OBRA.cosa)} ${azar.elegir(TITULOS_OBRA.de)}`);
export const tituloPropuesto = (mundo: Mundo, arte: Arte, vuelta = 0): string => inventar(fijo(mundo, `titulo:${arte}:${datos(mundo).siguiente}:${vuelta}`));

const fama = (mundo: Mundo) => mundo.datos.popularidad.de[mundo.protagonistaId] ?? 0;
function alcance(mundo: Mundo, arte: Arte, t: TipoObra): string | null {
  if (t.pideFama && fama(mundo) < t.pideFama) return `Necesitas más fama: ${Math.round(t.pideFama * 0.6)} de 100`;
  if (t.pideNivel && nivelArte(mundo, arte) + Math.min(14, (mundo.datos.trabajo.experiencia[arte] ?? 0) * 2) < t.pideNivel) return 'Todavía te falta oficio';
  if (t.despues && !obrasDe(mundo, arte).some((o) => t.despues!.includes(o.tipo))) return `Antes tienes que hacer ${t.despues.map((id) => tipoObra(arte, id).una).join(' o ')}`;
  return null;
}
const requisito = (mundo: Mundo, arte: Arte, t: TipoObra): Requisitos => ({ clave: `obra:${arte}`, energia: t.energia, porAnio: 2, edad: [EDAD, 95], ...(t.coste && { coste: aqui(mundo, t.coste) }) });
const vetada = (mundo: Mundo, arte: Arte) => motivoProfesion(mundo, arte === 'escritor' ? 'escritor' : arte);
export function motivoNoObra(mundo: Mundo, arte: Arte, tipo: string): string | null {
  const t = tipoObra(arte, tipo);
  if (arte === 'actor') return 'Los papeles se consiguen en las audiciones';
  if (!tusArtes(mundo).includes(arte)) return 'Todavía no te dedicas a esto';
  if (arte === 'artista' && tipo !== 'mural') return 'Los cuadros se pintan de uno en uno';
  const pared = mundo.datos.escena.pintor.mural;
  if (arte === 'artista' && (!pared || pared.ofrecen)) return 'Nadie te ha dejado una pared';
  if (arte === 'musico' && !tuMusica(mundo)) return 'Antes únete a una banda o empieza en solitario';
  return vetada(mundo, arte) ?? alcance(mundo, arte, t) ?? motivoNoHacer(mundo, requisito(mundo, arte, t));
}

// ---------- Audiciones ----------

/** Los papeles que se buscan este año. Uno de los tres apunta alto. */
export function papelesDe(mundo: Mundo): Papel[] {
  const azar = fijo(mundo, `papeles:${mundo.anio}`), { tipos, generos } = ARTES.actor;
  /** El más grande que te dejarían hacer, sin pasar del que ha salido. Así la lista no baila si tu fama cambia durante el año. */
  const hasta = (n: number) => tipos.slice(0, n + 1).findLast((t) => !alcance(mundo, 'actor', t))!;
  return [0, 1, 2].map((cual) => {
    const t = hasta(cual === 0 ? tipos.length - 1 : azar.entero(0, tipos.length - 1)), i = azar.entero(0, PAPELES.length - 1), anuncio = t.id === 'anuncio';
    return { cual, tipo: t, titulo: anuncio ? azar.elegir(['Yogures Alba', 'Seguros Marea', 'Coches Lince', 'Colonia Bruma', 'Colchones Nube', 'Galletas Tita']) : inventar(azar), genero: azar.elegir(generos), papel: anuncio ? 'Protagonista' : PAPELES[i]!, paga: redondo(renta(mundo, t.paga * (anuncio ? 1 : [1.3, 1.1, 0.6, 0.55, 0.25][i]!))) };
  });
}
export const claveAudicion = (cual: number) => `audicion:${cual}`;
export function motivoNoAudicion(mundo: Mundo, cual: number, ensayo: boolean): string | null {
  if (!tusArtes(mundo).includes('actor')) return 'Todavía no te dedicas a esto';
  const p = papelesDe(mundo)[cual];
  if (!p) return 'Ese papel ya no está';
  return vetada(mundo, 'actor') ?? (vecesHecho(mundo, claveAudicion(cual)) ? 'Ya te has presentado' : motivoNoHacer(mundo, { clave: claveAudicion(cual), energia: ensayo ? 11 : 5, porAnio: 1, edad: [EDAD, 95] }));
}
export function probabilidadAudicion(mundo: Mundo, p: Papel, ensayo: boolean): number {
  const { carisma } = caracterDe(mundo, mundo.protagonistaId).atributos, grande = PAPELES.indexOf(p.papel as (typeof PAPELES)[number]);
  return limitar(0.34 + (nivelArte(mundo, 'actor') - 30 - (p.tipo.pideNivel ?? 10) * 0.6) / 110 + (carisma - 50) / 260 + fama(mundo) / 260 + Math.min(0.12, obrasDe(mundo, 'actor').length * 0.015) + (p.tipo.id === 'anuncio' ? 0.15 : grande * 0.05) + (ensayo ? 0.16 : 0), 0.05, 0.92);
}
function audicion(ctx: Contexto, cual: number, ensayo: boolean) {
  const { mundo, azar } = ctx, motivo = motivoNoAudicion(mundo, cual, ensayo);
  if (motivo) throw new Error(motivo);
  const p = papelesDe(mundo)[cual]!, puede = probabilidadAudicion(mundo, p, ensayo), yo = mundo.protagonistaId;
  hacer(ctx, { clave: claveAudicion(cual), energia: ensayo ? 11 : 5, porAnio: 1 });
  ctx.emitir('persona.aprende', { personaId: yo, habilidad: ['teatro', ensayo ? 2 : 1] });
  if (!azar.ocurre(conSuerte(mundo, puede))) {
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: -2.5 });
    ctx.emitir('diario.anotar', { texto: `${azar.elegir(['Te has presentado a una audición y han dicho que ya te llamarán. Sabes lo que significa.', 'En la audición te han dado las gracias a los once segundos.', 'Han elegido a otra persona para el papel. Dicen que buscaban a alguien más alto. O más bajo.'])} Era para «${p.titulo}».`, menor: true });
    return;
  }
  estrenar(ctx, 'actor', p.tipo, p.titulo, p.genero, { papel: p.papel, paga: p.paga });
}

// ---------- Estrenos ----------

const cien = (n: number) => Math.round(limitar(n, 1, 100));
export function estrenar(ctx: Contexto, arte: Arte, t: TipoObra, titulo: string, genero: string | null, { papel, paga, tema, fama: ruido = t.fama, calidad: ya }: { papel?: string; paga?: number; /** Cuánto da a conocer, si no es lo normal. */ fama?: number; tema?: string; /** Si lo que se enseña ya estaba hecho. */ calidad?: number } = {}): Obra {
  const { mundo, azar } = ctx, d = datos(mundo), yo = mundo.protagonistaId, c = caracterDe(mundo, yo), conocido = fama(mundo), previas = obrasDe(mundo, arte).length;
  const musica = arte === 'musico' ? empujeMusica(mundo) : { publico: 0, dinero: 1, calidad: 0 };
  const calidad = ya ?? 15 + nivelArte(mundo, arte) * 0.55 + ((arte === 'comico' ? c.atributos.humor : c.atributos.creatividad) - 50) * 0.24 + Math.min(10, previas * 0.9) + suerteDe(mundo) * 4 + musica.calidad + azar.normal(12);
  const critica = cien(calidad + azar.normal(7)), publico = cien(calidad * 0.55 + 14 + musica.publico + conocido * 0.28 + (genero && genero === deModa(mundo, arte) ? 9 : 0) + azar.normal(10));
  // En un papel el sueldo está pactado; lo demás depende de cuánta gente lo compre.
  const dinero = paga ?? redondo(renta(mundo, t.paga * limitar((publico / 55) ** 2.4, 0.08, 3.6) * (1 + (t.gira ? 0 : conocido / 50)) * musica.dinero));
  const resena = azar.elegir(CRITICAS.find(([hasta]) => critica < hasta)![1]);
  const obra: Obra = { id: d.siguiente++, arte, tipo: t.id, titulo, genero, ...(tema && { tema }), ...(papel && { papel }), anio: mundo.anio, critica, publico, resena, dinero };
  d.hechas.push(obra);
  if (dinero) ctx.emitir('dinero.mueve', { concepto: arte === 'actor' ? 'Rodajes y funciones' : t.gira ? 'Conciertos' : 'Lo que ha dado tu obra', importe: dinero });
  const sube = ruido * limitar((publico - 34) / 34, -0.25, 1.5) * (papel === 'Papel pequeño' ? 0.35 : 1);
  if (sube) ctx.emitir('popularidad.cambia', { personaId: yo, puntos: sube });
  ctx.emitir('carrera.prestigio', { puntos: (critica - 45) / 11 });
  if (mundo.datos.trabajo.empleo?.oficio === arte) ctx.emitir('trabajo.rinde', { puntos: (critica + publico - 90) / 10 });
  ctx.emitir('persona.aprende', { personaId: yo, habilidad: [ARTES[arte].habilidad, 3.5], atributos: { creatividad: 0.6 } });
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: (critica + publico - 84) / 9 });
  const grande = t.fama >= 7, exito = publico >= 72 ? ' La gente ha respondido.' : publico < 34 ? ' Público, lo que se dice público, no ha habido.' : '';
  ctx.emitir('diario.anotar', {
    texto: `${papel ? (t.id === 'anuncio' ? `Has rodado un anuncio de ${titulo}.` : `Has conseguido un papel en ${t.una}: «${titulo}», ${papel.toLowerCase()}.`) : t.gira ? `Has hecho ${t.una}: «${titulo}».` : `${ARTES[arte].verbo} ${t.una}: «${titulo}».`}${t.id === 'anuncio' ? '' : ` La crítica dice: ${resena}`}${exito} ${dinero ? `Has ganado ${enMoneda(mundo, dinero)}.` : ''}`.trim(),
    ...(grande || previas === 0 ? { importante: true } : { menor: true }),
  });
  ctx.emitir('obra.estrenada', { id: obra.id });
  ctx.emitir('actividad.hecha', { clave: `obra:${arte}`, momentos: [arte === 'actor' || t.gira ? 'cultura' : 'arte'] });
  return obra;
}

/** Lo que el jugador escribe como título, sin nada raro. */
export const limpiarTitulo = (x: string) => x.replace(/[^\p{L}\p{N} ,.;:¿?¡!'’()&-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 48);

// ---------- Premios ----------

function nominar(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo);
  d.opta = null;
  if (protagonista(mundo).fallecimiento) return;
  const mejor = d.hechas.filter((o) => o.anio === mundo.anio - 1 && o.critica >= 72 && o.genero && o.tipo !== 'anuncio').sort((a, b) => b.critica - a.critica)[0];
  if (!mejor || !azar.ocurre(limitar(0.3 + (mejor.critica - 72) / 34, 0, 0.95))) return;
  d.opta = mejor.id;
  ctx.emitir('decision.plantear', {
    origen: 'obras', sucesoId: 'gala', espera: true, texto: `«${mejor.titulo}» opta a ${ARTES[mejor.arte].premio}. La ceremonia de ${ARTES[mejor.arte].gala} es dentro de una semana.`,
    opciones: [{ id: 'discurso', texto: 'Ir con el discurso escrito' }, { id: 'improvisar', texto: 'Ir e improvisar si toca' }, { id: 'casa', texto: 'Verlo desde el sofá' }],
  });
}
function gala(ctx: Contexto, opcionId: string) {
  const { mundo, azar } = ctx, d = datos(mundo), obra = d.hechas.find((o) => o.id === d.opta), yo = mundo.protagonistaId;
  d.opta = null;
  if (!obra) return;
  const { premio } = ARTES[obra.arte], gana = azar.ocurre(conSuerte(mundo, limitar(0.26 + (obra.critica - 72) / 52 + fama(mundo) / 600, 0.1, 0.85))), fue = opcionId !== 'casa';
  if (gana) {
    obra.premio = true;
    ctx.emitir('obra.premiada', { id: obra.id });
    const dinero = redondo(renta(mundo, 9000)), brilla = opcionId === 'improvisar' && azar.ocurre(0.5);
    ctx.emitir('popularidad.cambia', { personaId: yo, puntos: fue ? (brilla ? 13 : 10) : 7 });
    ctx.emitir('carrera.prestigio', { puntos: 12 });
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: 14 });
    ctx.emitir('dinero.mueve', { concepto: 'Premio', importe: dinero });
    return ctx.emitir('diario.anotar', { importante: true, texto: `Has ganado ${premio} por «${obra.titulo}». ${!fue ? 'Lo ha recogido otra persona. Tú has gritado tan fuerte que ha subido el vecino.' : opcionId === 'discurso' ? 'Has leído el discurso entero mientras la orquesta empezaba a tocar para echarte.' : brilla ? 'Has improvisado y ha sido lo mejor de la noche.' : 'Has improvisado. Has dado las gracias a tu dentista y a nadie más.'}` });
  }
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: fue ? -2 : 0 });
  ctx.emitir('diario.anotar', { texto: `«${obra.titulo}» optaba a ${premio} y se lo ha llevado otra persona. ${fue ? 'Has sonreído a la cámara como si te alegraras.' : 'Has apagado la tele con elegancia.'}` });
}

export const obras: Sistema = {
  id: 'obras',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.obras = obrasInicial()),
  anual: nominar,
  escucha: {
    'obra.crear'(ctx, { arte, tipo, titulo, genero: pedido, tema, idea = 0 }) {
      const { mundo } = ctx, motivo = motivoNoObra(mundo, arte, tipo), t = tipoObra(arte, tipo), nombre = limpiarTitulo(titulo);
      if (motivo) throw new Error(motivo);
      if (!nombre) throw new Error('Ponle un título');
      const pared = arte === 'artista' ? mundo.datos.escena.pintor.mural : undefined, elegida = pared?.opciones?.[idea], genero = elegida?.genero ?? pedido;
      if (pared?.opciones && !elegida) throw new Error('Elige qué vas a pintar');
      if (!t.gira && !ARTES[arte].generos.includes(genero)) throw new Error('Elige un género');
      const r = requisito(mundo, arte, t);
      hacer(ctx, r);
      if (r.coste) ctx.emitir('dinero.mueve', { concepto: 'Sacar adelante tu obra', importe: -r.coste });
      // Un mural se cobra lo pactado con quien pone la pared.
      if (pared) delete mundo.datos.escena.pintor.mural;
      estrenar(ctx, arte, t, nombre, t.gira ? null : genero, { ...(pared && { paga: elegida?.paga ?? pared.paga, fama: CLIENTES_MURAL.find((c) => c.id === pared.quien)!.fama }), ...(tema && tipo === 'sencillo' && { tema }) });
    },
    'obra.audicion': (ctx, { cual, ensayo }) => audicion(ctx, cual, ensayo),
    'decision.respondida'(ctx, { origen, opcionId }) { if (origen === 'obras') gala(ctx, opcionId); },
  },
};
