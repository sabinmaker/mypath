/** Subastas y colección: lotes nuevos cada año, pujas contra la sala, copias que parecen buenas y piezas que suben y bajan. */
import { EPOCAS_PIEZA, PIEZAS, SUBASTAS, SUSTOS, type TipoPieza } from '../datos/coleccion';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { enPrision, motivoAusente } from './ausencia';
import { caracterDe } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { mundial, redondo, renta } from './lugar';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';

export interface Pieza {
  id: number;
  tipo: TipoPieza;
  nombre: string;
  epoca: string;
  /** Lo que vale si es auténtica. */
  valor: number;
  falsa: boolean;
  /** Ya se sabe si es auténtica o una copia. */
  sabido: boolean;
  compra: number;
  desde: number;
  /** Desde cuándo es de la familia, si la heredaste. */
  familia?: number;
}
export interface Lote extends Omit<Pieza, 'compra' | 'desde' | 'sabido' | 'familia'> {
  salida: number;
  /** Lo que calcula la casa: no siempre acierta. */
  entre: [number, number];
  /** Hasta dónde llegará la sala. No se enseña. */
  tope: number;
  informe: 'buena' | 'copia' | null;
}
export interface Puja { lote: number; precio: number; rondas: number }
export type ViaVenta = 'subasta' | 'marchante';

declare module '../motor/tipos' {
  interface DatosSistemas {
    coleccion: { lotes: Lote[]; piezas: Pieza[]; puja: Puja | null; /** Cómo acabó la última puja. */ ultima: string | null; siguiente: number };
  }
  interface Eventos {
    'coleccion.empezar': { lote: number };
    'coleccion.pujar': { fuerte?: boolean };
    'coleccion.retirarse': Record<string, never>;
    /** Pedir la opinión de una persona experta sobre un lote o una pieza tuya. */
    'coleccion.tasar': { lote?: number; pieza?: number };
    'coleccion.vender': { pieza: number; via: ViaVenta };
    'coleccion.exponer': Record<string, never>;
  }
}

export const coleccionInicial = (): Mundo['datos']['coleccion'] => ({ lotes: [], piezas: [], puja: null, ultima: null, siguiente: 1 });
const datos = (mundo: Mundo) => mundo.datos.coleccion;
/** Lo que vale por lo que se sabe de ella. */
export const valorPieza = (p: Pieza) => (p.falsa && p.sabido ? redondo(p.valor * SUBASTAS.copia) : p.valor);
export const valorColeccion = (mundo: Mundo) => datos(mundo).piezas.reduce((n, p) => n + valorPieza(p), 0);
/** Lo que se saca de verdad al venderla deprisa. */
export const precioReal = (p: Pieza) => redondo((p.falsa ? p.valor * SUBASTAS.copia : p.valor) * SUBASTAS.marchante);

const SUBASTA: Requisitos = { clave: 'subasta', energia: SUBASTAS.energia, porAnio: SUBASTAS.porAnio, edad: [18, 130] };
export const loteDe = (mundo: Mundo, id: number) => datos(mundo).lotes.find((l) => l.id === id);
export const siguientePuja = (mundo: Mundo, fuerte = false): number => {
  const p = datos(mundo).puja;
  return !p ? 0 : p.rondas === 0 && !fuerte ? p.precio : Math.max(p.precio + 1, redondo(p.precio * (1 + (fuerte ? SUBASTAS.fuerte : SUBASTAS.paso))));
};
export function motivoNoEmpezarPuja(mundo: Mundo, id: number): string | null {
  const l = loteDe(mundo, id);
  return !l ? 'Ese lote ya no está' : datos(mundo).puja ? 'Termina primero la puja' : motivoAusente(mundo) ?? motivoNoHacer(mundo, SUBASTA) ?? (l.salida > mundo.datos.dinero.efectivo ? 'No llegas al precio de salida' : null);
}
export const motivoNoPujar = (mundo: Mundo, fuerte = false): string | null => (!datos(mundo).puja ? 'No hay ninguna puja' : siguientePuja(mundo, fuerte) > mundo.datos.dinero.efectivo ? 'No tienes tanto dinero' : null);
export const costeExperto = (mundo: Mundo, valor: number) => redondo(Math.max(renta(mundo, SUBASTAS.experto.minimo), valor * SUBASTAS.experto.parte));
export const valorLote = (l: Lote) => (l.entre[0] + l.entre[1]) / 2;
const general = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás a los 18 años'
    : motivoAusente(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null);
export function motivoNoTasar(mundo: Mundo, { lote, pieza }: { lote?: number; pieza?: number }): string | null {
  const l = lote !== undefined ? loteDe(mundo, lote) : undefined, p = pieza !== undefined ? datos(mundo).piezas.find((x) => x.id === pieza) : undefined;
  if (!l && !p) return 'Esa pieza ya no está';
  if (l?.informe || p?.sabido) return 'Ya tienes su opinión';
  return general(mundo) ?? (datos(mundo).puja ? 'Termina primero la puja' : costeExperto(mundo, l ? valorLote(l) : p!.valor) > mundo.datos.dinero.efectivo ? 'No puedes pagarlo' : null);
}
export function motivoNoVenderPieza(mundo: Mundo, id: number): string | null {
  const p = datos(mundo).piezas.find((x) => x.id === id);
  return !p ? 'Ya no la tienes' : general(mundo) ?? (p.desde === mundo.anio ? 'Acabas de comprarla: espera al año que viene' : null);
}
export const costeExponer = (mundo: Mundo) => redondo(renta(mundo, SUBASTAS.exposicion.coste));
const EXPONER = (mundo: Mundo): Requisitos => ({ clave: 'coleccion:exponer', energia: SUBASTAS.exposicion.energia, porAnio: 1, edad: [18, 130], coste: costeExponer(mundo) });
export const motivoNoExponer = (mundo: Mundo): string | null =>
  datos(mundo).piezas.length < SUBASTAS.exposicion.piezas ? `Hacen falta ${SUBASTAS.exposicion.piezas} piezas` : motivoAusente(mundo) ?? motivoNoHacer(mundo, EXPONER(mundo));

function sacarLotes(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), tipos = Object.keys(PIEZAS) as TipoPieza[], vistos = new Set<string>(d.piezas.map((p) => p.nombre));
  d.lotes = []; d.ultima = null;
  for (let i = 0; i < SUBASTAS.lotes; i++) {
    const tipo = azar.elegir(tipos), f = PIEZAS[tipo], libres = f.piezas.filter((n) => !vistos.has(n)), ultimo = i === SUBASTAS.lotes - 1;
    if (!libres.length) continue;
    const nombre = azar.elegir(libres), [min, max] = f.precio;
    vistos.add(nombre);
    // Los dos primeros lotes están al alcance de casi cualquiera; el último es la joya de la sesión.
    const nivel = (i < 2 ? azar.entero(0, 22) : ultimo ? azar.entero(55, 100) : azar.entero(5, 75)) / 100;
    const valor = mundial(mundo, min * (max / min) ** nivel * (ultimo && mundo.datos.dinero.efectivo > mundial(mundo, 400_000) ? azar.entero(2, 6) : 1));
    const centro = valor * (azar.entero(82, 122) / 100);
    d.lotes.push({
      id: d.siguiente++, tipo, nombre, epoca: azar.elegir(EPOCAS_PIEZA), valor, falsa: azar.ocurre(f.falsa), salida: Math.max(1, redondo(centro * SUBASTAS.salida)),
      entre: [redondo(centro * 0.8), redondo(centro * 1.2)], tope: Math.round(valor * (azar.entero(62, 128) / 100)), informe: null,
    });
  }
}
/** La sala contesta si todavía le compensa; si no, es tuyo. */
function contestar(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo), p = d.puja!, l = loteDe(mundo, p.lote)!, { precio } = p;
  const suya = Math.max(precio + 1, redondo(precio * (1 + SUBASTAS.paso * (azar.entero(6, 14) / 10))));
  if (suya <= l.tope) return void (p.precio = suya);
  d.puja = null;
  d.lotes = d.lotes.filter((x) => x !== l);
  d.piezas.push({ id: l.id, tipo: l.tipo, nombre: l.nombre, epoca: l.epoca, valor: l.valor, falsa: l.falsa, sabido: false, compra: precio, desde: mundo.anio });
  d.ultima = `Adjudicado: «${l.nombre}» es tuya por ${enMoneda(mundo, precio)}.`;
  ctx.emitir('dinero.mueve', { concepto: 'Subastas', importe: -precio });
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 });
  ctx.emitir('diario.anotar', { texto: `Has ganado una subasta: «${l.nombre}» por ${enMoneda(mundo, precio)}. ${precio > l.entre[1] ? 'Has pagado más de lo que decía el catálogo, y la sala ha hecho «uh».' : precio < l.entre[0] ? 'Ha salido barata. Nadie más levantaba la mano, y eso también da que pensar.' : 'El martillo ha sonado como un corazón.'}` });
}
function descubrir(ctx: Contexto, p: Pieza, texto: string) {
  p.sabido = true;
  ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: -6 });
  ctx.emitir('diario.anotar', { texto, importante: p.compra > renta(ctx.mundo, 8000) });
}
const quitar = (mundo: Mundo, id: number) => { const d = datos(mundo); d.piezas = d.piezas.filter((x) => x.id !== id); };

function algoPasa(ctx: Contexto) {
  const { mundo, azar } = ctx, { piezas } = datos(mundo), yo = mundo.protagonistaId;
  if (!piezas.length || !azar.ocurre(Math.min(0.32, 0.1 + piezas.length * 0.025))) return;
  const p = azar.elegir(piezas), copia = p.falsa && p.sabido;
  const cual = azar.elegirPorPeso([{ id: 'susto', peso: 3 }, { id: 'robo', peso: copia ? 0 : 0.7 }, { id: 'museo', peso: copia ? 0 : 3 }, { id: 'oferta', peso: copia ? 0 : 3 }]).id;
  if (cual === 'susto') {
    p.valor = redondo(p.valor * 0.78);
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: -2 });
    return ctx.emitir('diario.anotar', { texto: SUSTOS[p.tipo].replace('{pieza}', p.nombre), menor: true });
  }
  if (cual === 'robo') {
    const seguro = redondo(p.compra * 0.6);
    quitar(mundo, p.id);
    ctx.emitir('persona.efecto', { personaId: yo, felicidad: -8 });
    if (seguro) ctx.emitir('dinero.mueve', { concepto: 'Indemnizaciones', importe: seguro });
    return ctx.emitir('diario.anotar', { texto: `Han entrado en casa y solo se han llevado «${p.nombre}». Sabían a qué venían.${seguro ? ` El seguro te ha dado ${enMoneda(mundo, seguro)}.` : ''}`, importante: true });
  }
  if (cual === 'museo') return ctx.emitir('decision.plantear', { origen: 'coleccion', sucesoId: `museo:${p.id}`, espera: true, texto: `Un museo pequeño te pide prestada una pieza: «${p.nombre}». Prometen cuidarla mucho.`, opciones: [{ id: 'si', texto: 'Prestarla', detalle: 'La verá mucha gente, también quien entiende' }, { id: 'no', texto: 'Mejor que no salga de casa' }] });
  const paga = redondo(p.valor * (azar.entero(115, 160) / 100));
  ctx.emitir('decision.plantear', { origen: 'coleccion', sucesoId: `oferta:${p.id}:${paga}`, espera: true, texto: `Alguien ha oído que tienes «${p.nombre}» y la quiere ya. No le importa pagar de más.`, opciones: [{ id: 'si', texto: 'Vendérsela', detalle: enMoneda(mundo, paga) }, { id: 'no', texto: 'Quedártela' }] });
}

export const coleccion: Sistema = {
  id: 'coleccion',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.coleccion = coleccionInicial()),

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    // Cada año hay cosas que se ponen de moda y otras que se quedan sin comprador.
    const moda = new Map<TipoPieza, number>();
    for (const p of d.piezas) {
      if (!moda.has(p.tipo)) moda.set(p.tipo, azar.normal(PIEZAS[p.tipo].baila));
      p.valor = Math.max(1, redondo(p.valor * limitar(1.015 + moda.get(p.tipo)! + azar.normal(0.03), 0.55, 1.6)));
    }
    d.puja = null;
    if (edadDe(mundo, yo) < 18 || enPrision(mundo)) { d.lotes = []; return; }
    sacarLotes(ctx);
    algoPasa(ctx);
  },

  escucha: {
    'coleccion.empezar'(ctx, { lote }) {
      const { mundo } = ctx, motivo = motivoNoEmpezarPuja(mundo, lote), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, SUBASTA);
      d.ultima = null;
      d.puja = { lote, precio: loteDe(mundo, lote)!.salida, rondas: 0 };
    },
    'coleccion.pujar'(ctx, { fuerte = false }) {
      const { mundo, azar } = ctx, motivo = motivoNoPujar(mundo, fuerte), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      const p = d.puja!, l = loteDe(mundo, p.lote)!, precio = siguientePuja(mundo, fuerte);
      p.precio = precio; p.rondas += 1;
      // Una subida fuerte a veces deja a la sala sin ganas de seguir.
      if (fuerte && azar.ocurre(conSuerte(mundo, 0.35 + (caracterDe(mundo, mundo.protagonistaId).atributos.carisma - 50) / 250))) l.tope = Math.round(l.tope * 0.72);
      contestar(ctx);
    },
    'coleccion.retirarse'({ mundo }) {
      const d = datos(mundo), l = d.puja && loteDe(mundo, d.puja.lote);
      if (!d.puja || !l) throw new Error('No hay ninguna puja');
      d.ultima = `Has bajado la mano. «${l.nombre}» se la lleva otra persona.`;
      d.lotes = d.lotes.filter((x) => x !== l);
      d.puja = null;
    },
    'coleccion.tasar'(ctx, que) {
      const { mundo, azar } = ctx, motivo = motivoNoTasar(mundo, que), d = datos(mundo);
      if (motivo) throw new Error(motivo);
      const l = que.lote !== undefined ? loteDe(mundo, que.lote) : undefined, p = d.piezas.find((x) => x.id === que.pieza);
      ctx.emitir('dinero.mueve', { concepto: 'Expertos en arte', importe: -costeExperto(mundo, l ? valorLote(l) : p!.valor) });
      if (l) { l.informe = azar.ocurre(SUBASTAS.experto.acierta) === l.falsa ? 'copia' : 'buena'; return; }
      if (p!.falsa) return descubrir(ctx, p!, `La experta ha mirado «${p!.nombre}» medio minuto y ha suspirado. Es una copia.`);
      p!.sabido = true;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 });
      ctx.emitir('diario.anotar', { texto: `«${p!.nombre}» es auténtica. Te han dado un papel con un sello, y el papel también es bonito.`, menor: true });
    },
    'coleccion.vender'(ctx, { pieza, via }) {
      const { mundo, azar } = ctx, motivo = motivoNoVenderPieza(mundo, pieza);
      if (motivo) throw new Error(motivo);
      const p = datos(mundo).piezas.find((x) => x.id === pieza)!;
      if (p.falsa && !p.sabido) return descubrir(ctx, p, `Has ido a vender «${p.nombre}» y te la han devuelto con mucho cuidado. Es una copia.`);
      const vale = valorPieza(p), cobra = redondo(via === 'marchante' ? vale * SUBASTAS.marchante : vale * limitar(1 + azar.normal(0.18), 0.6, 1.5) * (1 - SUBASTAS.comision));
      quitar(mundo, pieza);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de piezas', importe: cobra });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: cobra > p.compra ? 3 : -1 });
      ctx.emitir('diario.anotar', { texto: `Has vendido «${p.nombre}» por ${enMoneda(mundo, cobra)}. ${cobra > p.compra * 1.5 ? 'Has vuelto a casa despacio, para disfrutarlo.' : cobra > p.compra ? 'Algo has ganado, y la has tenido unos años.' : 'Pagaste más por ella. Queda un hueco en la pared.'}` });
    },
    'coleccion.exponer'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoExponer(mundo), { piezas } = datos(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, EXPONER(mundo));
      ctx.emitir('dinero.mueve', { concepto: 'Exposición', importe: -costeExponer(mundo) });
      const mala = piezas.find((p) => p.falsa && !p.sabido && azar.ocurre(0.3));
      if (mala) { ctx.emitir('reputacion.cambia', { puntos: -2 }); return descubrir(ctx, mala, `En tu exposición, una señora se ha acercado a «${mala.nombre}», se ha puesto las gafas y ha dicho «ay». Es una copia, y se ha enterado toda la sala.`); }
      for (const p of piezas) if (!p.falsa) p.valor = redondo(p.valor * 1.03);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
      ctx.emitir('reputacion.cambia', { puntos: 2 });
      ctx.emitir('diario.anotar', { texto: azar.elegir(['Has expuesto tu colección en una sala pequeña. Ha venido más gente de la que esperabas, y alguna hasta por las piezas.', 'Tu exposición ha durado dos semanas. En el libro de visitas alguien ha escrito «qué suerte vivir con esto».']) });
    },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'coleccion') return;
      const { mundo, azar } = ctx, [que, id, paga] = sucesoId.split(':'), p = datos(mundo).piezas.find((x) => x.id === Number(id)), yo = mundo.protagonistaId;
      if (!p) return;
      if (opcionId !== 'si') return ctx.emitir('diario.anotar', { texto: `Has preferido que «${p.nombre}» se quede en casa. La has mirado un rato más de lo normal.`, menor: true });
      if (que === 'museo') {
        if (p.falsa) return descubrir(ctx, p, `En el museo han abierto la caja de «${p.nombre}» y han llamado a otra persona para que mirase también. Es una copia.`);
        p.valor = redondo(p.valor * 1.12); p.sabido = true;
        ctx.emitir('persona.efecto', { personaId: yo, felicidad: 4 });
        ctx.emitir('reputacion.cambia', { puntos: 2 });
        return ctx.emitir('diario.anotar', { texto: `«${p.nombre}» ha pasado el verano en un museo, con tu nombre en una tarjeta. Has ido a verla tres veces y has pagado la entrada.` });
      }
      // Quien paga de más a veces mira tarde.
      if (p.falsa && azar.ocurre(0.5)) { ctx.emitir('reputacion.cambia', { puntos: -3 }); return descubrir(ctx, p, `Habías vendido «${p.nombre}», pero era una copia. Has devuelto el dinero, has pedido perdón y vuelve a estar en tu pared.`); }
      quitar(mundo, p.id);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de piezas', importe: Number(paga) });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: 3 });
      ctx.emitir('diario.anotar', { texto: `Has vendido «${p.nombre}» por ${enMoneda(mundo, Number(paga))} a alguien que ya tenía el hueco preparado.` });
    },
  },
};
