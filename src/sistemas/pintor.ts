/** La carrera de artista: se pinta, se vende o se guarda, se expone y el nombre crece o se olvida. */
import { CLIENTES_MURAL, ESCALONES, PARA_EXPONER, SE_CAE, TEMAS_CUADRO } from '../datos/escena';
import { ARTES, tipoObra } from '../datos/obras';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { caracterDe } from './caracter';
import { hacer, motivoNoHacer, vecesHecho, type Requisitos } from './energia';
import { aqui, redondo, renta } from './lugar';
import { motivoProfesion } from './normas';
import { estrenar, fijo, limpiarTitulo, obrasDe } from './obras';
import { limitar } from './salud';
import { conSuerte, suerteDe } from './suerte';
import { enMoneda, entreMoneda, segunGenero } from './textos';
import { nivelArte, seDedica } from './vocacion';

export interface Cuadro { id: number; titulo: string; tema: string; anio: number; /** De 0 a 100. */ critica: number; /** Guardado no se ofrece a nadie. */ guardado?: true; vendido?: { anio: number; por: number } }
export interface IdeaMural { que: string; genero: string; paga: number }
export interface Pintor {
  /** Lo que suena tu nombre en el arte, de 0 a 100. */
  nombre: number;
  /** Aficionado, emergente, reconocido o consagrado, y en qué año llegó a cada uno. */
  escalon: number; desde: Record<number, number>;
  cuadros: Cuadro[]; siguiente: number;
  exposiciones: number; museos: number; vendidos: number;
  /** El último año en que enseñó o vendió algo. */
  ultimo: number | null;
  /** La pared que te dejan pintar, lo que pagan y hasta qué año. Si te la ofrecen, falta que digas que sí. Entre `opciones` eliges qué pintar, y cada una se paga a su precio. */
  mural?: { quien: string; paga: number; hasta: number; ofrecen?: true; opciones?: IdeaMural[] };
  /** La última vez que pediste una pared. */
  pedido?: { anio: number; quien: string; si: boolean };
}
declare module '../motor/tipos' {
  interface Eventos {
    'pintor.pintar': { titulo: string; tema: string };
    'pintor.vender': { id: number };
    'pintor.guardar': { id: number; si: boolean };
    'pintor.exponer': Record<string, never>;
    'pintor.proponer': { quien: string };
    /** Volver a mirar las ideas del mural que aún no has elegido. */
    'pintor.pensar': Record<string, never>;
  }
}
const datos = (mundo: Mundo) => mundo.datos.escena.pintor;
export const nombreEscalon = (mundo: Mundo, i: number) => segunGenero(ESCALONES[i]!.nombre, protagonista(mundo).sexo);
export const tuyos = (mundo: Mundo) => datos(mundo).cuadros.filter((c) => !c.vendido);
export const aLaVenta = (mundo: Mundo) => tuyos(mundo).filter((c) => !c.guardado);

/** Lo que vale hoy un cuadro tuyo: según lo bueno que sea y lo que suene tu nombre. */
export function valorCuadro(mundo: Mundo, critica: number): number {
  const d = datos(mundo), [desde, hasta] = ESCALONES[d.escalon]!.paga, sube = ESCALONES[d.escalon + 1]?.pide.nombre ?? 100, base = ESCALONES[d.escalon]!.pide.nombre;
  return redondo(aqui(mundo, desde + (hasta - desde) * limitar((critica / 100) ** 1.6 * 0.75 + limitar((d.nombre - base) / (sube - base), 0, 1) * 0.25, 0, 1)));
}
export const valorMedio = (mundo: Mundo) => { const c = datos(mundo).cuadros.slice(-5); return valorCuadro(mundo, c.length ? c.reduce((n, x) => n + x.critica, 0) / c.length : 30 + nivelArte(mundo, 'artista') * 0.5); };
/** Lo que te ofrecen este año. No cambia por mucho que se mire. */
export const ofertaDe = (mundo: Mundo, c: Cuadro) => redondo(valorCuadro(mundo, c.critica) * (0.82 + fijo(mundo, `cuadro:${c.id}:${mundo.anio}`).decimal() * 0.36));
/** La media de las últimas exposiciones o, si aún no hay, de los últimos cuadros. */
export function criticasPintor(mundo: Mundo): number {
  const o = obrasDe(mundo, 'artista').slice(-3).map((x) => x.critica), x = o.length ? o : datos(mundo).cuadros.slice(-3).map((c) => c.critica);
  return x.length ? Math.round(x.reduce((n, y) => n + y, 0) / x.length) : 0;
}
export interface Requisito { que: string; va: number; pide: number }
/** Lo que falta para el siguiente escalón, sin contar el nombre, que tiene su propia barra. */
export function requisitosDe(mundo: Mundo, escalon = datos(mundo).escalon + 1): Requisito[] {
  const p = ESCALONES[escalon]?.pide, d = datos(mundo);
  if (!p) return [];
  return [
    ...(p.critica ? [{ que: 'Buenas críticas', va: criticasPintor(mundo), pide: p.critica }] : []),
    { que: 'Nivel de arte', va: Math.round(nivelArte(mundo, 'artista')), pide: p.nivel },
    ...(p.vendidos ? [{ que: 'Cuadros vendidos', va: d.vendidos, pide: p.vendidos }] : []),
    ...(p.exposiciones ? [{ que: 'Exposiciones en galería', va: d.exposiciones, pide: p.exposiciones }] : []),
    ...(p.museos ? [{ que: 'Exposición en un gran museo', va: d.museos, pide: p.museos }] : []),
  ];
}

export const REQ_PINTAR: Requisitos = { clave: 'pintor:pintar', energia: 8, porAnio: 6, edad: [6, 100] };
export const REQ_EXPONER: Requisitos = { clave: 'pintor:exponer', energia: 13, porAnio: 1, edad: [16, 100] };
const vetado = (mundo: Mundo) => motivoProfesion(mundo, 'artista');
export const motivoNoPintar = (mundo: Mundo) => (nivelArte(mundo, 'artista') < 10 ? 'Practica un poco más el dibujo en Aficiones' : tuyos(mundo).length >= 24 ? 'No te caben más cuadros. Vende alguno' : null) ?? motivoNoHacer(mundo, REQ_PINTAR);
export function motivoNoVender(mundo: Mundo, id: number): string | null {
  const c = tuyos(mundo).find((x) => x.id === id), yo = protagonista(mundo);
  return !c ? 'Ese cuadro ya no es tuyo' : yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) < 12 ? 'Podrás venderlos a los 12 años' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : c.guardado ? 'Lo tienes guardado' : vetado(mundo) ?? motivoNoHacer(mundo, { clave: `pintor:vender:${id}` });
}
export function motivoNoExponer(mundo: Mundo): string | null {
  const n = aLaVenta(mundo).length;
  return (datos(mundo).escalon < 1 ? 'Primero tiene que fijarse en ti una galería' : n < PARA_EXPONER ? `Necesitas ${PARA_EXPONER} cuadros a la venta y tienes ${n || 'ninguno'}` : null) ?? vetado(mundo) ?? motivoNoHacer(mundo, REQ_EXPONER);
}

// ---------- Murales: te los encargan o los pides ----------

/** Una vez al año a cada uno. */
export const reqProponer = (id: string): Requisitos => ({ clave: `pintor:proponer:${id}`, porAnio: 1, edad: [16, 100] });
export const clienteMural = (id: string) => { const c = CLIENTES_MURAL.find((x) => x.id === id); if (!c) throw new Error('No sabemos quién es'); return c; };
/** La pared que ya es tuya para pintar. */
export const paredDe = (mundo: Mundo) => { const p = datos(mundo).mural; return p && !p.ofrecen ? p : null; };
/** Lo que se paga por una idea normal: cuenta tu nombre y un poco la suerte, de 0 a 1. */
function pagaNormal(mundo: Mundo, id: string, suerte: number): number {
  const { paga: [desde, hasta] } = clienteMural(id), d = datos(mundo);
  return renta(mundo, (desde + (hasta - desde) * limitar(d.nombre / 100 * 0.6 + suerte * 0.4, 0, 1)) * (id === 'ayuntamiento' && d.escalon === 3 ? 2 : 1));
}
/** Entre qué cifras se mueve lo que paga: depende de lo que elijas pintar. */
export function pagaMural(mundo: Mundo, id: string): [number, number] {
  const p = clienteMural(id).ideas.map((x) => x[2]);
  return [redondo(pagaNormal(mundo, id, 0) * Math.min(...p)), redondo(pagaNormal(mundo, id, 1) * Math.max(...p))];
}
/** Tres ideas al azar: una sencilla, una normal y una grande, revueltas para que el orden no diga cuál se paga más. */
function proponen(ctx: Contexto, id: string): IdeaMural[] {
  const { ideas } = clienteMural(id), n = ideas.length / 3;
  const tres = [0, 1, 2].map((i) => { const [que, genero, paga] = ctx.azar.elegir(ideas.slice(i * n, (i + 1) * n)); return { que, genero, paga: redondo(pagaNormal(ctx.mundo, id, ctx.azar.decimal()) * paga) }; });
  return tres.map((x) => ({ x, n: ctx.azar.decimal() })).sort((a, b) => a.n - b.n).map(({ x }) => x);
}
/** Se elige sin saber cuánto paga cada una. */
function plantearIdeas(ctx: Contexto) {
  const p = datos(ctx.mundo).mural;
  if (!p?.opciones || p.opciones.length < 2) return;
  ctx.emitir('decision.plantear', { origen: 'pintor', sucesoId: 'idea', espera: true, texto: `${clienteMural(p.quien).nombre} te da a elegir entre tres ideas para la pared. Lo que cobres dependerá de la que pintes, y no te lo dicen hasta el final.`, opciones: p.opciones.map((x, i) => ({ id: String(i), texto: x.que, detalle: x.genero })) });
}
const pared = (ctx: Contexto, quien: string) => { const opciones = proponen(ctx, quien); return { quien, paga: [...opciones].sort((a, b) => a.paga - b.paga)[1]!.paga, hasta: ctx.mundo.anio + 1, opciones }; };
/** Lo menos y lo más que puedes cobrar por la pared que tienes. */
export const pagaPared = ({ paga, opciones }: { paga: number; opciones?: IdeaMural[] }): [number, number] => { const l = opciones?.map((x) => x.paga) ?? [paga]; return [Math.min(...l), Math.max(...l)]; };
export function motivoNoProponer(mundo: Mundo, id: string): string | null {
  const c = clienteMural(id), d = datos(mundo);
  return (!seDedica(mundo, 'artista') ? 'Todavía no te dedicas a esto' : d.mural ? 'Ya tienes una pared por pintar' : d.escalon < c.escalon ? `Solo si ya eres artista ${nombreEscalon(mundo, c.escalon).toLowerCase()}` : vecesHecho(mundo, `pintor:proponer:${id}`) ? 'Este año ya se lo has pedido' : null) ?? vetado(mundo) ?? motivoNoHacer(mundo, reqProponer(id));
}
/** Lo que ayuda cada escalón de más: a quien ya es alguien le abren la puerta antes. */
const POR_ESCALON = 0.17;
/** Pesan lo bien que dibujas, lo creativo que eres, tu escalón, el nombre y lo que haya dicho la crítica. */
export function probabilidadMural(mundo: Mundo, id: string): number {
  const c = clienteMural(id), d = datos(mundo), base = ESCALONES[c.escalon]!.pide.nombre;
  const mano = nivelArte(mundo, 'artista') * 0.6 + caracterDe(mundo, mundo.protagonistaId).atributos.creatividad * 0.4, critica = criticasPintor(mundo);
  return limitar(c.facil + (d.escalon - c.escalon) * POR_ESCALON + (mano - 50 - c.escalon * 8) / 250 + limitar((d.nombre - base) / 100, 0, 1) * 0.15 + (critica ? (critica - 50) / 500 : 0), 0.05, 0.95);
}
/** De vez en cuando son ellos quienes te lo piden: casi nunca si empiezas, más a menudo si te conocen. */
const LO_PIDEN = [0.03, 0.09, 0.16, 0.24];

const nota = (ctx: Contexto, texto: string, importante = false) => ctx.emitir('diario.anotar', { texto, importante });
function suena(ctx: Contexto, puntos: number) {
  const d = datos(ctx.mundo);
  // Cuanto más arriba, más cuesta.
  d.nombre = Math.round(limitar(d.nombre + (puntos > 0 ? puntos * (1.1 - d.nombre / 135) : puntos)) * 10) / 10;
  if (puntos > 0) d.ultimo = ctx.mundo.anio;
}
/** Sube de escalón en cuanto cumple todo. */
function subir(ctx: Contexto) {
  const { mundo } = ctx, d = datos(mundo), sig = ESCALONES[d.escalon + 1];
  if (!sig || d.nombre < sig.pide.nombre || requisitosDe(mundo).some((r) => r.va < r.pide)) return;
  d.escalon++;
  d.desde[d.escalon] = mundo.anio;
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 10 });
  ctx.emitir('popularidad.cambia', { personaId: mundo.protagonistaId, puntos: [0, 1, 7, 14][d.escalon]! });
  nota(ctx, sig.sube, true);
}
function venta(ctx: Contexto, c: Cuadro, por: number) {
  const d = datos(ctx.mundo);
  c.vendido = { anio: ctx.mundo.anio, por };
  delete c.guardado;
  d.vendidos++;
}

export const pintor: Sistema = {
  id: 'pintor',
  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.escena?.pintor;
    if (!d || protagonista(mundo).fallecimiento) return;
    if (d.ultimo !== null && mundo.anio - d.ultimo > 2 && d.nombre > 0) suena(ctx, -4);
    if (d.nombre < SE_CAE[d.escalon]!) {
      d.escalon--;
      nota(ctx, `Llevas tiempo sin enseñar nada y tu nombre se va olvidando. Vuelves a ser artista ${nombreEscalon(mundo, d.escalon).toLowerCase()}.`, true);
    }
    if (d.mural && (d.mural.ofrecen || mundo.anio > d.mural.hasta)) {
      if (!d.mural.ofrecen) nota(ctx, 'Se te ha pasado el plazo del mural. La pared sigue blanca y ya no es para ti.');
      delete d.mural;
    }
    subir(ctx);
    // De los vendidos basta con los más recientes.
    const vendidos = d.cuadros.filter((c) => c.vendido);
    if (vendidos.length > 12) { const fuera = new Set(vendidos.slice(0, -12)); d.cuadros = d.cuadros.filter((c) => !fuera.has(c)); }
    if (d.escalon >= 2 && d.nombre >= 60 && d.cuadros.some((c) => mundo.anio - c.anio <= 3) && !mundo.datos.sucesos.pendiente && azar.ocurre(0.38)) ctx.emitir('decision.plantear', {
      origen: 'pintor', sucesoId: 'museo', texto: 'Un gran museo quiere dedicarte una exposición. Han llamado ellos, y han pronunciado bien tu apellido.',
      opciones: [{ id: 'si', texto: 'Aceptar la invitación' }, { id: 'no', texto: 'Este año no' }],
    });
    else if (!d.mural && seDedica(mundo, 'artista') && !vetado(mundo) && !mundo.datos.justicia.condena && !mundo.datos.sucesos.pendiente && azar.ocurre(LO_PIDEN[d.escalon]!)) {
      const c = azar.elegir(CLIENTES_MURAL.filter((x) => x.escalon <= d.escalon && x.escalon >= d.escalon - 1));
      d.mural = { ...pared(ctx, c.id), ofrecen: true };
      ctx.emitir('decision.plantear', { origen: 'pintor', sucesoId: 'mural', texto: `${c.pide} Pagan ${entreMoneda(mundo, pagaPared(d.mural))}, según lo que elijas pintar.`, opciones: [{ id: 'si', texto: 'Aceptar el encargo' }, { id: 'no', texto: 'Decir que no' }] });
    }
  },
  escucha: {
    'pintor.pintar'(ctx, { titulo, tema }) {
      const { mundo, azar } = ctx, motivo = motivoNoPintar(mundo), nombre = limpiarTitulo(titulo), d = datos(mundo), yo = mundo.protagonistaId;
      if (motivo) throw new Error(motivo);
      if (!nombre) throw new Error('Ponle un título');
      if (![...TEMAS_CUADRO, ...ARTES.artista.generos].includes(tema)) throw new Error('Elige un tema');
      const rinde = hacer(ctx, REQ_PINTAR), c = caracterDe(mundo, yo);
      const critica = Math.round(limitar(13 + nivelArte(mundo, 'artista') * 0.68 + (c.atributos.creatividad - 50) * 0.22 + suerteDe(mundo) * 4 + (rinde - 1) * 8 + azar.normal(9), 3, 100));
      d.cuadros.push({ id: d.siguiente++, titulo: nombre, tema, anio: mundo.anio, critica });
      ctx.emitir('persona.aprende', { personaId: yo, habilidad: ['dibujo', 1.4 * rinde], atributos: { creatividad: 0.4 * rinde } });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 2 });
      nota(ctx, `Has pintado «${nombre}». ${critica >= 75 ? 'Te has alejado tres pasos y no has querido tocar nada más.' : critica >= 50 ? 'Ha quedado mejor de lo que tenías en la cabeza.' : critica >= 28 ? 'El cielo ha quedado bien. Lo demás, mirado de lejos, también.' : 'No es lo que querías pintar, pero es algo.'}`);
      ctx.emitir('actividad.hecha', { clave: 'pintor:pintar', momentos: ['arte'] });
    },
    'pintor.vender'(ctx, { id }) {
      const { mundo } = ctx, motivo = motivoNoVender(mundo, id);
      if (motivo) throw new Error(motivo);
      const c = tuyos(mundo).find((x) => x.id === id)!, por = ofertaDe(mundo, c);
      hacer(ctx, { clave: `pintor:vender:${id}` });
      venta(ctx, c, por);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de tus cuadros', importe: por });
      suena(ctx, 1.1 + c.critica / 70);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
      nota(ctx, `Has vendido «${c.titulo}» por ${enMoneda(mundo, por)}. Has envuelto el paquete tres veces.`);
      subir(ctx);
    },
    'pintor.guardar'(ctx, { id, si }) {
      const { mundo } = ctx, c = tuyos(mundo).find((x) => x.id === id);
      if (!c) throw new Error('Ese cuadro ya no es tuyo');
      if (si) c.guardado = true; else delete c.guardado;
      ctx.emitir('diario.anotar', { texto: si ? `Te quedas con «${c.titulo}». Has clavado el clavo dos veces, y la segunda está recto.` : `«${c.titulo}» vuelve a estar a la venta. En la pared queda un rectángulo más blanco.`, menor: true });
    },
    'pintor.exponer'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoExponer(mundo), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, REQ_EXPONER);
      const lleva = aLaVenta(mundo).sort((a, b) => b.critica - a.critica).slice(0, 8), media = lleva.reduce((n, c) => n + c.critica, 0) / lleva.length;
      const o = estrenar(ctx, 'artista', tipoObra('artista', 'exposicion'), lleva[0]!.titulo, lleva[0]!.tema, { paga: 0, calidad: media + 4 });
      const vendidos = lleva.filter(() => azar.ocurre(limitar(0.2 + o.publico / 130, 0.1, 0.92)));
      let total = 0;
      for (const c of vendidos) { const por = redondo(valorCuadro(mundo, c.critica) * 1.25 / 2); venta(ctx, c, por); total += por; }
      o.dinero = total;
      if (total) ctx.emitir('dinero.mueve', { concepto: 'Exposición en una galería', importe: total });
      d.exposiciones++;
      suena(ctx, Math.max(1.5, (o.critica - 30) / 5.5));
      nota(ctx, vendidos.length ? `La galería ha vendido ${vendidos.length === 1 ? 'un cuadro tuyo' : `${vendidos.length} cuadros tuyos`} y, quitando su mitad, te quedan ${enMoneda(mundo, total)}.` : 'La galería no ha vendido ninguno, pero los han visto muchos ojos.');
      subir(ctx);
    },
    'pintor.proponer'(ctx, { quien }) {
      const { mundo, azar } = ctx, motivo = motivoNoProponer(mundo, quien), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      const c = clienteMural(quien), si = azar.ocurre(conSuerte(mundo, probabilidadMural(mundo, quien)));
      hacer(ctx, reqProponer(quien));
      d.pedido = { anio: mundo.anio, quien, si };
      if (si) d.mural = pared(ctx, quien);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: si ? 4 : -2 });
      nota(ctx, si ? c.si : c.no);
      if (si) plantearIdeas(ctx);
    },
    'pintor.pensar'(ctx) {
      if (ctx.mundo.datos.sucesos.pendiente) throw new Error('Antes tienes que tomar la decisión pendiente');
      if (paredDe(ctx.mundo)) plantearIdeas(ctx);
    },
    // Una pared no se muda contigo.
    'residencia.cambia'({ mundo }, { antes }) { if (mundo.datos.escena && protagonista(mundo).ciudadId !== antes.ciudadId) delete datos(mundo).mural; },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'pintor') return;
      const { mundo } = ctx, d = datos(mundo);
      if (sucesoId === 'mural') {
        if (!d.mural) return;
        if (opcionId !== 'si') { delete d.mural; return nota(ctx, 'Has dicho que no al mural. La pared se queda como estaba.'); }
        delete d.mural.ofrecen;
        nota(ctx, 'Has aceptado el encargo del mural. Ya tienes pared, y vértigo.');
        return plantearIdeas(ctx);
      }
      if (sucesoId === 'idea') {
        const x = d.mural?.opciones?.[Number(opcionId)];
        if (!d.mural || !x) return;
        Object.assign(d.mural, { opciones: [x], paga: x.paga });
        return nota(ctx, `Ya sabes qué vas a pintar en la pared: «${x.que}».`);
      }
      if (opcionId !== 'si') return nota(ctx, 'Le has pedido al museo que te esperen un año. Han dicho que lo entienden, con una pausa muy larga.');
      const buenos = d.cuadros.slice(-8), o = estrenar(ctx, 'artista', tipoObra('artista', 'museo'), 'Una vida en cuadros', null, { paga: redondo(renta(mundo, 60_000)), calidad: 14 + (buenos.length ? buenos.reduce((n, c) => n + c.critica, 0) / buenos.length : nivelArte(mundo, 'artista')) });
      d.museos++;
      suena(ctx, 10 + o.critica / 8);
      subir(ctx);
    },
    'obra.estrenada'(ctx, { id }) {
      const o = ctx.mundo.datos.obras.hechas.find((x) => x.id === id);
      if (o?.arte === 'artista' && o.tipo === 'mural') { suena(ctx, Math.max(1, (o.critica - 35) / 9)); subir(ctx); }
    },
    'obra.premiada'(ctx, { id }) { if (ctx.mundo.datos.obras.hechas.find((x) => x.id === id)?.arte === 'artista') { suena(ctx, 14); subir(ctx); } },
  },
};
