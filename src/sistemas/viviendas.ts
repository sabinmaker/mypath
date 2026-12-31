import { motivoPrision } from './ausencia';
import {
  cabeMejora, CASAS, COSTE_ESTADO, ENTRADAS, fichaMejora, GASTOS_COMPRA, GASTOS_VENTA, MAXIMO_CASAS, ORDEN_MEJORAS, PLAZOS, REFORMAS, VALOR_ESTADO, ZONAS, type Mejora, type Reforma, type TipoCasa, type Zona,
  SUBE_AL_ANIO, SUBE_MAXIMO,
} from '../datos/viviendas';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { ciudadPorId } from '../datos/paises';
import { porLey } from './legislacion';
import { hacer, vecesHecho, type Requisitos } from './energia';
import { limitar } from './salud';
import { conviviente, motivoNoPagarAlquiler, puedePedir, type Linea } from './dinero';
import { aparte } from './aparte';
import { alquilerMetro, aqui, obra, redondo, ventaMetro } from './lugar';
import { enMoneda } from './textos';
import { ingresoPrevisto } from './trabajo';
import { elOtro, parejaActual } from './parentesco';
import { adultoEnCasa } from './hijos';
import { AMIGO, esFamilia, esMiPareja } from './vinculos';

/** Sigue siendo tu pareja, aunque ahora viváis en ciudades distintas. */
const conPareja = (mundo: Mundo, id: string) => { const p = parejaActual(mundo, mundo.protagonistaId); return !!p && p.tipo !== 'noviazgo' && elOtro(p, mundo.protagonistaId) === id; };

export interface Edificio { tipo: TipoCasa; metros: number; zona: Zona; estado: number; ciudadId: string; /** Lo que no se ve en el anuncio: luz, vecinos, ruido. */ encanto: number; /** El año en que se construyó. */ construida: number; /** Desde qué año va subiendo de valor. */ crece?: number; /** Lo que se le ha añadido, y en qué año. */ mejoras?: Partial<Record<Mejora, number>> }
export interface Hipoteca { pendiente: number; cuota: number; interes: number }
export type Uso = 'hogar' | 'alquilada' | 'vacia';
export interface Vivienda extends Edificio {
  id: number;
  /** Desde cuándo es de la familia, si la heredaste. */
  familia?: number;
  /** Lo que costó entera, y lo gastado después en reformas. */
  compra: number;
  reformas: number;
  desde: number;
  /** Con quién la compraste a medias. */
  con: string | null;
  hipoteca: Hipoteca | null;
  uso: Uso;
  /** Años que has vivido en ella. */
  vivida: number;
  /** Lo que pides de alquiler al año. Sin precio propio, va con el mercado. */
  renta?: number;
  /** Quien vive en ella de alquiler, o `null` si aún no ha entrado nadie. */
  inquilino?: { desde: number } | null;
  heredada?: true;
}
export interface OfertaCasa extends Edificio { id: number; precio: number }
export interface Compra {
  /** Has comprado sin preguntar a tu pareja, o sabiendo que no quería: lo que le parecía y por qué. */
  consulta?: { como: 'sin' | 'aPesar'; gusta: number; pegas: string[] };
  ofertaId: number; entrada: number; plazo: number; uso: 'hogar' | 'inversion'; aMedias: boolean;
  /** Es parte de una mudanza a otra ciudad. */
  llegando?: true;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    viviendas: { tuyas: Vivienda[]; ofertas: OfertaCasa[]; siguiente: number; /** La casa concreta en la que vives de alquiler. Sin ella, es un piso corriente. */ alquiler?: OfertaCasa };
  }
  interface Eventos {
    'vivienda.comprar': Compra;
    /** Irte a vivir de alquiler a una de las casas anunciadas. */
    'vivienda.alquilar': { ofertaId: number; llegando?: true; /** La entrada la paga quien te traslada. */ gratis?: true };
    'vivienda.vender': { id: number };
    /** Dársela a alguien: se queda con ella para siempre. */
    'vivienda.regalar': { id: number; personaId: string };
    'vivienda.reformar': { id: number; reforma: Reforma };
    /** Añadirle algo: una cocina, una piscina… Una vez cada cosa. */
    'vivienda.mejorar': { id: number; mejora: Mejora };
    /** `renta`: lo que pides al año si la alquilas. */
    'vivienda.usar': { id: number; uso: Uso; renta?: number };
    /** Cambiar lo que pides de alquiler, una vez al año. */
    'vivienda.renta': { id: number; renta: number };
    'vivienda.amortizar': { id: number };
  }
}

export const mejorasDe = (e: Edificio) => ORDEN_MEJORAS.filter((m) => e.mejoras?.[m] !== undefined);
const obraMejora = (mundo: Mundo, e: Edificio, m: Mejora) => (fichaMejora(m).fijo + fichaMejora(m).metro * e.metros) * obra(e.ciudadId, mundo.anio);
/** Desde cuándo sube de valor. Las casas de partidas antiguas no lo tienen apuntado: desde que son de la familia. */
export const creceDesde = (e: Edificio): number | undefined => e.crece ?? (e as Partial<Vivienda>).familia ?? (e as Partial<Vivienda>).desde;
/** Lo que ha ganado con los años: un 2 % cada año, hasta el triple. Las crisis y el deterioro van aparte. */
export const subida = (mundo: Mundo, e: Edificio) => Math.min(SUBE_MAXIMO, (1 + SUBE_AL_ANIO) ** Math.max(0, mundo.anio - (creceDesde(e) ?? mundo.anio)));
export function valorCasa(mundo: Mundo, e: Edificio): number {
  const bueno = ventaMetro(e.ciudadId, mundo.anio) * ZONAS[e.zona].factor * CASAS[e.tipo].factor * e.encanto * mundo.datos.mercado.vivienda * subida(mundo, e);
  const casa = e.metros * Math.max(bueno * 0.4, bueno - (80 - e.estado) * VALOR_ESTADO * obra(e.ciudadId, mundo.anio));
  // Las mejoras pasan de moda poco a poco, y una casa barata no se convierte en un palacio.
  const extra = mejorasDe(e).reduce((n, m) => n + obraMejora(mundo, e, m) * fichaMejora(m).rinde * Math.max(0.6, 1 - (mundo.anio - e.mejoras![m]!) * 0.015), 0);
  return Math.round((casa + Math.min(extra, casa * 0.6)) / 500) * 500;
}
export const tuParte = (v: Vivienda) => (v.con ? 0.5 : 1);
/** Lo que vale tu parte y lo que debes por ella. */
export const valorViviendas = (mundo: Mundo) => mundo.datos.viviendas.tuyas.reduce((n, v) => n + valorCasa(mundo, v) * tuParte(v), 0);
export const deudaHipotecas = (mundo: Mundo) => Math.round(mundo.datos.viviendas.tuyas.reduce((n, v) => n + (v.hipoteca?.pendiente ?? 0) * tuParte(v), 0));
export const hogar = (mundo: Mundo): Vivienda | null => mundo.datos.viviendas.tuyas.find((v) => v.uso === 'hogar') ?? null;
/** Año en que se construyó una casa que se ve por primera vez en `anio`. Sale de la propia casa, sin gastar azar: cuanto peor está, más vieja suele ser. */
export function anioConstruccion(e: Omit<Edificio, 'construida'>, anio: number): number {
  const [min, max] = CASAS[e.tipo].anios, u = Math.abs(Math.sin(e.metros * 12.9898 + e.encanto * 7823.3 + e.estado * 3.77) * 43758.5453) % 1;
  return anio - Math.round(min + (max - min) * u ** (0.45 + e.estado / 60));
}
/** «Se construyó hace 34 años». */
export function antiguedad(mundo: Mundo, e: Edificio): string {
  const n = Math.max(0, mundo.anio - e.construida);
  return n === 0 ? 'Se acaba de construir' : `Se construyó hace ${n} ${n === 1 ? 'año' : 'años'}`;
}
export const describirCasa = (e: Edificio) => `${CASAS[e.tipo].nombre} de ${e.metros} m² ${ZONAS[e.zona].nombre}`;

/** Comunidad, seguro y arreglos del año. */
export const costeCasa = (mundo: Mundo, e: Edificio) => Math.round(((250 + e.metros * 9) * obra(e.ciudadId, mundo.anio) + valorCasa(mundo, e) * 0.0016) * mejorasDe(e).reduce((n, m) => n + (fichaMejora(m).gasto ?? 0), 1));
export function alquilerCasa(mundo: Mundo, e: Edificio): number {
  const grande = e.metros > 90 ? (90 / e.metros) ** 0.35 : 1;
  return Math.round(alquilerMetro(e.ciudadId, mundo.anio) * (1 + porLey(mundo, ciudadPorId(e.ciudadId).paisId, 'alquiler')) * e.metros * 12 * ZONAS[e.zona].factor * CASAS[e.tipo].factor * (0.78 + e.estado * 0.0028) * (1 + mejorasDe(e).length * 0.02) * grande * (0.6 + 0.4 * mundo.datos.mercado.vivienda) / 60) * 60;
}
/** Entre qué precios puedes ponerla, al año. Si una ley limita los alquileres, el máximo baja. */
export function rangoAlquiler(mundo: Mundo, e: Edificio): { minimo: number; habitual: number; maximo: number; ley: boolean } {
  const habitual = alquilerCasa(mundo, e), limite = porLey(mundo, ciudadPorId(e.ciudadId).paisId, 'alquiler'), mes = (n: number) => Math.round(n / 60) * 60;
  return { minimo: mes(habitual * 0.6), habitual, maximo: mes(habitual * Math.max(1.1, 1.6 + Math.min(0, limite) * 3)), ley: limite < 0 };
}
/** Lo que pides por una casa tuya, al año. */
export const rentaDe = (mundo: Mundo, v: Vivienda) => { const { minimo, maximo } = rangoAlquiler(mundo, v); return v.renta === undefined ? alquilerCasa(mundo, v) : limitar(v.renta, minimo, maximo); };
const caro = (mundo: Mundo, v: Edificio, renta: number) => renta / Math.max(1, alquilerCasa(mundo, v));
export type Facilidad = 'Muy fácil' | 'Normal' | 'Difícil';
export const facilidadAlquiler = (mundo: Mundo, v: Edificio, renta: number): Facilidad => { const r = caro(mundo, v, renta); return r <= 0.9 ? 'Muy fácil' : r <= 1.12 ? 'Normal' : 'Difícil'; };
/** La parte del año que suele estar ocupada: cuanto más cara, más meses vacía. */
const ocupacion = (r: number) => limitar(r <= 0.9 ? 0.96 : r <= 1.12 ? 0.96 - (r - 0.9) * 0.4 : 0.87 - (r - 1.12) * 1.05, 0.3, 0.96);
/** Lo que cobrarías en un año normal a ese precio. */
export const cobroPrevisto = (mundo: Mundo, v: Edificio, renta: number) => Math.round(renta * ocupacion(caro(mundo, v, renta)));

export const cuotaHipoteca = (importe: number, plazo: number, interes: number) => Math.round((importe * interes) / (1 - (1 + interes) ** -plazo));

/** Lo que tus casas cobran y pagan en un año normal. Los gastos de tu hogar van en las cuentas de casa, porque se comparten. */
export function lineasViviendas(mundo: Mundo): Linea[] {
  let hipoteca = 0, gastos = 0, rentas = 0;
  for (const v of mundo.datos.viviendas.tuyas) {
    const mia = tuParte(v);
    if (v.hipoteca) hipoteca += Math.min(v.hipoteca.cuota, v.hipoteca.pendiente * (1 + v.hipoteca.interes)) * mia;
    if (v.uso !== 'hogar') gastos += costeCasa(mundo, v) * mia;
    if (v.uso === 'alquilada') rentas += cobroPrevisto(mundo, v, rentaDe(mundo, v)) * mia;
  }
  return [{ concepto: 'Alquileres cobrados', importe: Math.round(rentas) }, { concepto: 'Hipoteca', importe: -Math.round(hipoteca) }, { concepto: 'Gastos de otras casas', importe: -Math.round(gastos) }].filter((l) => l.importe);
}

const general = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás decidirlo a los 18 años'
    : motivoPrision(mundo) ?? (mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null);

/** Lo que costaría comprar así una casa. */
export function presupuesto(mundo: Mundo, precio: number, entrada: number, plazo: number, aMedias: boolean) {
  const mia = aMedias ? 0.5 : 1, hipoteca = Math.round(precio * (1 - entrada));
  const alFirmar = Math.round((precio * (entrada + GASTOS_COMPRA)) * mia), cuota = hipoteca ? cuotaHipoteca(hipoteca, plazo, mundo.datos.mercado.interes) * mia : 0;
  // Lo que habrás pagado cuando la casa sea tuya del todo.
  const total = Math.round(alFirmar + cuota * plazo);
  return { alFirmar, entrada: Math.round(precio * entrada * mia), gastos: Math.round(precio * GASTOS_COMPRA * mia), hipoteca, cuota, intereses: hipoteca ? Math.max(0, Math.round(cuota * plazo - hipoteca * mia)) : 0, total };
}

/** La casa anunciada en la que vives de alquiler, si es una de ellas. */
export function pisoAlquilado(mundo: Mundo): OfertaCasa | null {
  const { alquiler } = mundo.datos.viviendas;
  return alquiler && mundo.datos.dinero.vivienda === 'alquiler' && alquiler.ciudadId === protagonista(mundo).ciudadId ? alquiler : null;
}
/** Al entrar se paga un mes por adelantado y la mudanza. */
export const costeEntrarDeAlquiler = (mundo: Mundo, e: Edificio) => Math.round(alquilerCasa(mundo, e) / 12) + aqui(mundo, 300);
export const ESTADO_ALQUILABLE = 35;
export function motivoNoAlquilar(mundo: Mundo, ofertaId: number, gratis = false): string | null {
  const comun = general(mundo), oferta = mundo.datos.viviendas.ofertas.find((o) => o.id === ofertaId);
  if (comun) return comun;
  if (!oferta) return 'Esa casa ya no se alquila';
  if (oferta.estado < ESTADO_ALQUILABLE) return 'Está demasiado estropeada: solo se vende';
  const entrar = costeEntrarDeAlquiler(mundo, oferta);
  return !gratis && mundo.datos.dinero.efectivo < entrar ? `Para entrar necesitas ${enMoneda(mundo, entrar)}` : motivoNoPagarAlquiler(mundo, alquilerCasa(mundo, oferta));
}

export function motivoNoAMedias(mundo: Mundo, precio: number, entrada: number): string | null {
  const pareja = conviviente(mundo);
  if (!pareja) return 'Para comprar a medias tienes que vivir en pareja';
  const { alFirmar } = presupuesto(mundo, precio, entrada, 25, true), { nombre } = persona(mundo, pareja);
  return (mundo.datos.riqueza[pareja]?.ahorros ?? 0) < alFirmar ? `${nombre} no tiene ahorrada su mitad` : null;
}

export function motivoNoComprar(mundo: Mundo, { ofertaId, entrada, plazo, aMedias }: Omit<Compra, 'uso'>): string | null {
  const comun = general(mundo);
  if (comun) return comun;
  const { tuyas, ofertas } = mundo.datos.viviendas, oferta = ofertas.find((o) => o.id === ofertaId);
  if (!oferta || !ENTRADAS.includes(entrada) || !PLAZOS.includes(plazo)) return 'Esa casa ya no está a la venta';
  if (tuyas.length >= MAXIMO_CASAS) return `No puedes llevar más de ${MAXIMO_CASAS} casas a la vez`;
  const p = presupuesto(mundo, oferta.precio, entrada, plazo, aMedias);
  if (aMedias) { const no = motivoNoAMedias(mundo, oferta.precio, entrada); if (no) return no; }
  if (p.alFirmar > mundo.datos.dinero.efectivo) return `Al firmar necesitas ${enMoneda(mundo, p.alFirmar)}`;
  if (!p.hipoteca) return null;
  const edad = edadDe(mundo, protagonista(mundo));
  if (edad + plazo > 75) return 'El banco exige acabar de pagar antes de los 75 años';
  const banco = puedePedir(mundo);
  if (banco) return banco;
  // Además de lo que ya pagas, la cuota no puede pasar de un tercio de lo que ganas. El alquiler de otras casas cuenta a medias.
  const { cuotas, ingresos } = cargas(mundo);
  return cuotas + p.cuota > ingresos * 0.36 ? `La cuota de ${enMoneda(mundo, p.cuota / 12)} al mes es demasiado alta para tus ingresos` : null;
}
/** Lo que cobras al año y lo que ya se va en cuotas, a ojos del banco. */
export function cargas(mundo: Mundo): { cuotas: number; ingresos: number } {
  const lineas = lineasViviendas(mundo), de = (c: string) => Math.abs(lineas.find((l) => l.concepto === c)?.importe ?? 0);
  return { cuotas: mundo.datos.dinero.prestamos.reduce((n, p) => n + p.cuota, 0) + de('Hipoteca'), ingresos: (ingresoPrevisto(mundo)?.neto ?? 0) + mundo.datos.empresas.tuyas.reduce((n, e) => n + (e.historial.length >= 2 ? Math.max(0, e.cobrado) : 0), 0) + de('Alquileres cobrados') * 0.5 };
}

/** Cuentas de una venta: lo tuyo ya sin gastos ni hipoteca. */
export function alVenderCasa(mundo: Mundo, v: Vivienda, factor = 1): { precio: number; tuyo: number; suyo: number } {
  const precio = Math.round(valorCasa(mundo, v) * factor), mia = tuParte(v), limpio = precio * (1 - GASTOS_VENTA);
  const queda = limpio - (v.hipoteca?.pendiente ?? 0);
  return { precio, tuyo: Math.round(queda * mia), suyo: v.con ? Math.round(queda * 0.5) : 0 };
}
/** Quita la casa de tus manos y da su parte al otro dueño. Quien llama ingresa la tuya. */
export function entregarCasa(mundo: Mundo, v: Vivienda, factor = 1): { precio: number; tuyo: number } {
  const venta = alVenderCasa(mundo, v, factor), otro = v.con && mundo.datos.riqueza[v.con];
  if (otro) otro.ahorros = Math.max(0, otro.ahorros + venta.suyo);
  mundo.datos.viviendas.tuyas = mundo.datos.viviendas.tuyas.filter((x) => x !== v);
  if (v.uso === 'hogar') mundo.datos.dinero.vivienda = 'alquiler';
  return venta;
}

export function motivoNoVenderCasa(mundo: Mundo, v: Vivienda): string | null {
  const comun = general(mundo);
  if (comun) return comun;
  const { tuyo } = alVenderCasa(mundo, v);
  return tuyo < 0 && mundo.datos.dinero.efectivo < -tuyo ? `La venta no cubre la hipoteca: te faltarían ${enMoneda(mundo, -tuyo)}` : null;
}
/** Se regala lo que es del todo tuyo y no tiene a nadie dentro. */
export const motivoNoRegalarCasa = (mundo: Mundo, v: Vivienda): string | null => general(mundo) ?? (v.uso === 'hogar' ? 'No puedes regalar la casa en la que vives' : v.hipoteca ? 'Antes tienes que terminar de pagar la hipoteca' : v.con ? `La mitad es de ${persona(mundo, v.con).nombre}` : v.uso === 'alquilada' && v.inquilino !== null ? 'Ahora vive en ella tu inquilino' : aQuienCasa(mundo).length ? null : 'No tienes a nadie a quien regalársela');
/** Tu pareja, tu familia adulta y tus amistades. */
export const aQuienCasa = (mundo: Mundo): string[] => {
  const { con } = mundo.datos.vinculos;
  return Object.keys(con).filter((id) => { const p = persona(mundo, id); return !p.fallecimiento && !con[id]!.distante && edadDe(mundo, p) >= 18 && !!mundo.datos.riqueza[id] && (esMiPareja(mundo, id) || (esFamilia(mundo, id) ? con[id]!.cercania >= 15 : con[id]!.cercania >= AMIGO)); }).sort((a, b) => con[b]!.cercania - con[a]!.cercania);
};
/** Cómo quedaría después del arreglo. */
export const estadoTras = (v: Vivienda, r: Reforma) => Math.max(v.estado, Math.min(REFORMAS[r].hasta, v.estado + REFORMAS[r].sube));
export const costeReforma = (mundo: Mundo, v: Vivienda, r: Reforma) => redondo((estadoTras(v, r) - v.estado) * v.metros * COSTE_ESTADO * obra(v.ciudadId, mundo.anio) * tuParte(v));
export function motivoNoReformar(mundo: Mundo, v: Vivienda, r: Reforma): string | null {
  if (estadoTras(v, r) - v.estado < 1) return 'No le hace falta';
  const comun = general(mundo), coste = costeReforma(mundo, v, r);
  return comun ?? (mundo.datos.dinero.efectivo < coste ? `Cuesta ${enMoneda(mundo, coste)}` : null);
}
export const costeMejora = (mundo: Mundo, v: Vivienda, m: Mejora) => redondo(obraMejora(mundo, v, m) * tuParte(v));
/** Lo que valdría de más con ella. */
export const subeConMejora = (mundo: Mundo, v: Vivienda, m: Mejora) => valorCasa(mundo, { ...v, mejoras: { ...v.mejoras, [m]: mundo.anio } }) - valorCasa(mundo, v);
export function motivoNoMejorar(mundo: Mundo, v: Vivienda, m: Mejora): string | null {
  if (!cabeMejora(m, v.tipo)) return 'En esta casa no cabe';
  if (v.mejoras?.[m] !== undefined) return 'Ya la tiene';
  const comun = general(mundo), coste = costeMejora(mundo, v, m);
  return comun ?? (v.estado < 40 ? 'Primero hay que arreglar la casa' : mundo.datos.dinero.efectivo < coste ? `Cuesta ${enMoneda(mundo, coste)}` : null);
}
const RENTA = (id: number): Requisitos => ({ clave: `renta:${id}`, porAnio: 1 });
export const motivoNoRenta = (mundo: Mundo, v: Vivienda): string | null => general(mundo) ?? (v.uso !== 'alquilada' ? 'No la tienes alquilada' : vecesHecho(mundo, `renta:${v.id}`) ? 'Este año ya has cambiado el precio' : null);
export function motivoNoUsar(mundo: Mundo, v: Vivienda, uso: Uso): string | null {
  if (v.uso === uso) return 'Ya está así';
  const comun = general(mundo);
  if (comun) return comun;
  if (uso === 'hogar' && v.ciudadId !== protagonista(mundo).ciudadId) return 'Está en otra ciudad: primero tendrías que mudarte allí';
  if (v.uso === 'hogar') return 'Antes tienes que mudarte a otro sitio';
  return uso === 'alquilada' && v.estado < 40 ? 'Está demasiado estropeada para alquilarla' : null;
}

/** Quien se va de su casa la deja vacía. */
export function desalojar(mundo: Mundo) {
  for (const v of mundo.datos.viviendas.tuyas) if (v.uso === 'hogar') v.uso = 'vacia';
  delete mundo.datos.viviendas.alquiler;
}
/** Te muda a una casa tuya. La anterior, si era tuya, queda vacía. */
export function habitar(mundo: Mundo, v: Vivienda) {
  desalojar(mundo);
  v.uso = 'hogar';
  mundo.datos.dinero.vivienda = 'propia';
}
/** Añade una casa que ya es tuya: heredada, por ejemplo. */
export function recibirCasa(mundo: Mundo, e: Edificio, hipoteca: Hipoteca | null, datos: Partial<Vivienda> = {}): Vivienda {
  const d = mundo.datos.viviendas;
  const { tipo, metros, zona, estado, ciudadId, encanto, construida, mejoras } = e;
  const v: Vivienda = { tipo, metros, zona, estado, ciudadId, encanto, construida, crece: creceDesde(e) ?? mundo.anio, ...(mejoras && { mejoras: { ...mejoras } }), id: d.siguiente++, compra: valorCasa(mundo, e), reformas: 0, desde: mundo.anio, con: null, hipoteca, uso: 'vacia', vivida: 0, ...datos };
  d.tuyas.push(v);
  return v;
}

const MINIMO_DEUDA = 50;
function pasarAnio(ctx: Contexto, v: Vivienda) {
  const { mundo, azar } = ctx, mia = tuParte(v);
  const coste = costeCasa(mundo, v);
  if (v.hipoteca) {
    const { pendiente, interes, cuota } = v.hipoteca, debe = pendiente * (1 + interes), paga = Math.min(cuota, debe);
    ctx.emitir('dinero.mueve', { concepto: 'Hipoteca', importe: -Math.round(paga * mia) });
    v.hipoteca.pendiente = Math.round(debe - paga);
    if (v.hipoteca.pendiente < MINIMO_DEUDA) {
      v.hipoteca = null;
      ctx.emitir('diario.anotar', { texto: 'Has pagado la última cuota de la hipoteca. La casa es tuya, hasta el último ladrillo.', importante: true, tipo: 'dinero' });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 10 });
    }
  }
  // Lo que hereda un menor se lo mantiene su familia.
  if (v.uso !== 'hogar' && edadDe(mundo, protagonista(mundo)) >= 18) ctx.emitir('dinero.mueve', { concepto: 'Gastos de otras casas', importe: -coste * mia });
  if (v.uso === 'alquilada') {
    const renta = rentaDe(mundo, v), r = caro(mundo, v, renta), casa = `${describirCasa(v).replace(/^./, (c) => c.toLowerCase())}`;
    let vacia = 0;
    if (v.inquilino !== null && azar.ocurre(r <= 0.9 ? 0.05 : r <= 1.12 ? 0.13 : Math.min(0.6, 0.3 + (r - 1.12)))) {
      ctx.emitir('diario.anotar', { texto: r > 1.12 ? `Tu inquilino se ha ido: ha encontrado algo parecido y más barato que tu ${casa}.` : `Tu inquilino se ha ido de tu ${casa}. Lo ha dejado todo limpio y una planta.`, tipo: 'dinero', menor: true });
      v.inquilino = null;
    }
    if (v.inquilino === null) {
      // Barata se alquila enseguida; cara, tarda, y hay años en que no la quiere nadie.
      if (azar.ocurre(r <= 1.12 ? 1 : limitar(1.05 - (r - 1.12) * 1.5, 0.3, 1))) {
        vacia = r <= 0.9 ? azar.entero(0, 1) : r <= 1.12 ? azar.entero(1, 3) : azar.entero(3, 7);
        v.inquilino = { desde: mundo.anio };
        if (vacia >= 3) ctx.emitir('diario.anotar', { texto: `Tu ${casa} ha estado ${vacia} meses sin nadie hasta encontrar inquilino.`, tipo: 'dinero', menor: true });
      } else {
        vacia = 12;
        ctx.emitir('diario.anotar', { texto: `Nadie ha alquilado tu ${casa} en todo el año. Piden verla, preguntan el precio y se acuerdan de otra cita.`, tipo: 'dinero' });
      }
    }
    let cobra = renta * (1 - vacia / 12);
    if (vacia < 12 && azar.ocurre(0.03)) {
      v.inquilino = null;
      cobra *= 0.35;
      v.estado = Math.max(10, v.estado - 8);
      ctx.emitir('diario.anotar', { texto: 'Tu inquilino ha dejado de pagar en primavera y se ha ido en invierno, dejándote una lavadora y un sofá roto.', tipo: 'dinero' });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -5 });
    }
    if (cobra) ctx.emitir('dinero.mueve', { concepto: 'Alquileres cobrados', importe: Math.round(cobra * mia) });
  }
  v.estado = Math.max(5, v.estado - (v.uso === 'alquilada' && azar.ocurre(0.4) ? 2 : 1));
  if (v.uso !== 'hogar') return;
  v.vivida += 1;
  const gusto = CASAS[v.tipo].animo + (v.estado < 30 ? -2 : v.estado < 45 ? -0.8 : v.estado > 75 ? 0.5 : 0) + mejorasDe(v).reduce((n, m) => n + fichaMejora(m).animo, 0) * 0.5;
  if (gusto) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: Math.round(gusto * 10) / 10 });
}

/** Lo que ya trae puesto una casa a la venta. Sale de la propia casa, sin gastar azar. */
function traida(e: Edificio, anio: number): Edificio['mejoras'] {
  const suerte = (i: number) => Math.abs(Math.sin(e.metros * 7.13 + e.encanto * 991 + i * 57.3) * 9973.7) % 1;
  const lleva = e.estado < 45 ? [] : ORDEN_MEJORAS.filter((m, i) => cabeMejora(m, e.tipo) && suerte(i) < (fichaMejora(m).en ? (e.tipo === 'mansion' ? 0.6 : 0.28) : e.estado > 80 ? 0.18 : 0.06));
  return lleva.length ? Object.fromEntries(lleva.map((m, i) => [m, anio - Math.floor(suerte(i + 20) * 12)])) : undefined;
}

function anunciar(ctx: Contexto) {
  const { mundo, azar } = ctx, d = mundo.datos.viviendas, { ciudadId } = protagonista(mundo);
  const tipos = (Object.keys(CASAS) as TipoCasa[]).map((tipo) => ({ tipo, peso: CASAS[tipo].peso }));
  d.ofertas = Array.from({ length: 12 }, (_, i) => {
    // Siempre hay algo pequeño y algo por reformar.
    const tipo = i === 0 ? 'estudio' as const : i < 4 ? 'piso' as const : i === 4 ? azar.elegir(['chalet', 'mansion'] as const) : azar.elegirPorPeso(tipos).tipo, [min, max] = CASAS[tipo].metros;
    const base = {
      tipo, metros: i === 1 ? azar.entero(45, 65) : azar.entero(min, max), zona: i === 1 ? 'afueras' : azar.elegir(CASAS[tipo].zonas), ciudadId,
      estado: i === 1 ? azar.entero(20, 45) : azar.entero(30, 92), encanto: Math.round((0.86 + azar.decimal() * 0.28) * 100) / 100,
    }, e: Edificio = { ...base, construida: anioConstruccion(base, mundo.anio) }, trae = traida(e, mundo.anio);
    if (trae) e.mejoras = trae;
    return { ...e, id: d.siguiente++, precio: Math.round((valorCasa(mundo, e) * (0.97 + azar.decimal() * 0.1)) / 1000) * 1000 };
  }).sort((a, b) => a.precio - b.precio);
}

const suya = (mundo: Mundo, id: number) => {
  const v = mundo.datos.viviendas.tuyas.find((x) => x.id === id);
  if (!v) throw new Error('Esa casa no es tuya');
  return v;
};

export const viviendas: Sistema = {
  id: 'viviendas',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.viviendas = { tuyas: [], ofertas: [], siguiente: 1 }),

  anual(ctx) {
    const { mundo } = ctx, yo = protagonista(mundo);
    if (yo.fallecimiento) return;
    for (const v of [...mundo.datos.viviendas.tuyas]) {
      // Una casa compartida con quien ya no está contigo no puede seguir así.
      if (v.con && v.con !== conviviente(mundo) && mundo.datos.romance.separados?.con !== v.con && !conPareja(mundo, v.con)) {
        const { tuyo } = entregarCasa(mundo, v);
        ctx.emitir('dinero.mueve', { concepto: 'Venta de una casa', importe: tuyo });
        ctx.emitir('diario.anotar', { texto: `Habéis vendido la casa que teníais a medias. Te han quedado ${enMoneda(mundo, tuyo)}.`, importante: true, tipo: 'dinero' });
      } else pasarAnio(ctx, v);
    }
    const piso = pisoAlquilado(mundo);
    if (!piso) delete mundo.datos.viviendas.alquiler;
    else if (CASAS[piso.tipo].animo) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: CASAS[piso.tipo].animo * 0.5 });
    if (edadDe(mundo, yo) >= 18) anunciar(ctx);
  },

  escucha: {
    'residencia.cambia': (ctx) => { if (!pisoAlquilado(ctx.mundo)) delete ctx.mundo.datos.viviendas.alquiler; anunciar(aparte(ctx, `casas:${protagonista(ctx.mundo).ciudadId}`)); },

    'vivienda.alquilar'(ctx, { ofertaId, gratis }) {
      const { mundo } = ctx, d = mundo.datos.viviendas, motivo = motivoNoAlquilar(mundo, ofertaId, gratis);
      if (motivo) throw new Error(motivo);
      const oferta = d.ofertas.find((o) => o.id === ofertaId)!, primera = mundo.datos.dinero.vivienda === 'familia';
      if (!gratis) ctx.emitir('dinero.mueve', { concepto: 'Entrada y mudanza', importe: -costeEntrarDeAlquiler(mundo, oferta) });
      desalojar(mundo);
      mundo.datos.dinero.vivienda = 'alquiler';
      d.alquiler = oferta;
      d.ofertas = d.ofertas.filter((o) => o !== oferta);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: primera ? 10 : 4 });
      ctx.emitir('diario.anotar', { texto: `Te has mudado de alquiler: ${describirCasa(oferta).replace(/^./, (c) => c.toLowerCase())}, por ${enMoneda(mundo, alquilerCasa(mundo, oferta) / 12)} al mes. La primera noche has cenado en el suelo, y te ha encantado.`, importante: true, tipo: 'dinero' });
    },

    'vivienda.comprar'(ctx, compra) {
      const { mundo } = ctx, d = mundo.datos.viviendas;
      const motivo = motivoNoComprar(mundo, compra);
      if (motivo) throw new Error(motivo);
      const oferta = d.ofertas.find((o) => o.id === compra.ofertaId)!, pareja = compra.aMedias ? conviviente(mundo) : null;
      const p = presupuesto(mundo, oferta.precio, compra.entrada, compra.plazo, compra.aMedias);
      const interes = mundo.datos.mercado.interes;
      const primera = !d.tuyas.length;
      const v = recibirCasa(mundo, oferta, p.hipoteca ? { pendiente: p.hipoteca, interes, cuota: cuotaHipoteca(p.hipoteca, compra.plazo, interes) } : null, { compra: oferta.precio, con: pareja });
      d.ofertas = d.ofertas.filter((o) => o !== oferta);
      if (pareja) mundo.datos.riqueza[pareja]!.ahorros -= p.alFirmar;
      ctx.emitir('dinero.mueve', { concepto: 'Compra de una casa', importe: -p.alFirmar });
      if (compra.uso === 'hogar') habitar(mundo, v);
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: compra.uso === 'hogar' ? 14 : 4 });
      const que = `${describirCasa(oferta).replace(/^./, (c) => c.toLowerCase())} por ${enMoneda(mundo, oferta.precio)}`;
      ctx.emitir('diario.anotar', {
        texto: pareja ? `{persona} y tú habéis comprado a medias: ${que}. Os han dado un manojo de llaves y ninguna abre a la primera.` : `Has comprado ${['adosado', 'rural', 'mansion'].includes(oferta.tipo) ? 'una' : 'un'} ${que}. ${compra.uso !== 'hogar' ? 'No es para ti: es para sacarle partido.' : primera ? 'La primera noche has dormido en un colchón en el suelo, y ha sido la mejor en años.' : 'Tocan cajas, otra vez.'}`,
        importante: true, tipo: 'dinero', ...(pareja && { personas: [pareja] }),
      });
    },

    'vivienda.vender'(ctx, { id }) {
      const { mundo } = ctx, v = suya(mundo, id);
      const motivo = motivoNoVenderCasa(mundo, v);
      if (motivo) throw new Error(motivo);
      const era = v.uso === 'hogar', { precio, tuyo } = entregarCasa(mundo, v);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de una casa', importe: tuyo });
      if (era) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -3 });
      ctx.emitir('diario.anotar', { texto: `Has vendido ${v.vivida >= 3 ? `la casa en la que has vivido ${v.vivida} años` : 'una casa'} por ${enMoneda(mundo, precio)}. ${tuyo >= 0 ? `Tras pagar todo, te quedan ${enMoneda(mundo, tuyo)}.` : `Has tenido que poner ${enMoneda(mundo, -tuyo)} para cerrar la hipoteca.`}${era ? ' De momento, vives de alquiler.' : ''}`, importante: true, tipo: 'dinero' });
    },

    'vivienda.regalar'(ctx, { id, personaId }) {
      const { mundo } = ctx, v = suya(mundo, id), motivo = motivoNoRegalarCasa(mundo, v), p = persona(mundo, personaId), r = mundo.datos.riqueza[personaId];
      if (motivo) throw new Error(motivo);
      if (!r || !aQuienCasa(mundo).includes(personaId)) throw new Error('No puedes regalársela');
      const vale = valorCasa(mundo, v), { tipo, metros, zona, estado, ciudadId, encanto, construida, mejoras } = v, casa = { tipo, metros, zona, estado, ciudadId, encanto, construida, crece: creceDesde(v), ...(mejoras && { mejoras }), debe: 0 };
      const enCasa = adultoEnCasa(mundo, personaId), mejor = p.ciudadId === ciudadId && (!r.casa || vale > valorCasa(mundo, r.casa) - r.casa.debe), nombre = describirCasa(v).replace(/^./, (c) => c.toLowerCase());
      mundo.datos.viviendas.tuyas = mundo.datos.viviendas.tuyas.filter((x) => x !== v);
      // Se muda si le mejora la vida y está en su ciudad; si no, le queda como un buen pellizco.
      if (mejor) { if (r.casa) r.ahorros += Math.max(0, Math.round(valorCasa(mundo, r.casa) * 0.94 - r.casa.debe)); r.casa = casa; if (enCasa) mundo.datos.hijos!.fuera[personaId] = mundo.anio; }
      else r.ahorros += Math.round(vale * 0.94);
      mundo.datos.energia.veces['casa:regalar'] = vecesHecho(mundo, 'casa:regalar') + 1;
      ctx.emitir('vinculo.cambia', { personaId, cercania: 34, suceso: true });
      ctx.emitir('persona.efecto', { personaId, felicidad: 14 });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 6 });
      ctx.emitir('diario.anotar', { texto: `Le has regalado a {persona} tu ${nombre}, en ${ciudadPorId(ciudadId).nombre}. ${mejor ? 'Ha abierto y cerrado la puerta cuatro veces, solo por usar la llave. Ya se está mudando.' : p.ciudadId === ciudadId ? 'Ya tiene donde vivir, así que la venderá, pero no podía ni hablar.' : 'Vive en otra ciudad y la venderá, pero no podía ni hablar.'}`, personas: [personaId], tipo: 'familia', importante: true });
    },

    'vivienda.reformar'(ctx, { id, reforma }) {
      const { mundo } = ctx, v = suya(mundo, id);
      const motivo = motivoNoReformar(mundo, v, reforma);
      if (motivo) throw new Error(motivo);
      const coste = costeReforma(mundo, v, reforma), queda = estadoTras(v, reforma), casa = describirCasa(v).replace(/^./, (c) => c.toLowerCase());
      ctx.emitir('dinero.mueve', { concepto: 'Reformas', importe: -coste });
      v.reformas += Math.round(coste / tuParte(v));
      v.estado = queda;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: v.uso === 'hogar' ? { pintar: 1, repaso: 2, parcial: 4, integral: 6 }[reforma] : 0 });
      ctx.emitir('diario.anotar', {
        texto: {
          pintar: `Has pintado tu ${casa}. Huele a nuevo y te ha sobrado un bote que guardarás para siempre.`, repaso: `Has arreglado las averías de tu ${casa}. Ya no gotea nada, y la luz del pasillo ha dejado de parpadear.`,
          parcial: `Has reformado por dentro tu ${casa}. Han sido dos meses de polvo, pero ha merecido la pena.`, integral: `Has renovado por completo tu ${casa}. Iba a durar dos meses y ha durado seis, pero parece otra casa.`,
        }[reforma], menor: reforma === 'pintar' || reforma === 'repaso', tipo: 'dinero',
      });
    },

    'vivienda.mejorar'(ctx, { id, mejora }) {
      const { mundo } = ctx, v = suya(mundo, id), motivo = motivoNoMejorar(mundo, v, mejora);
      if (motivo) throw new Error(motivo);
      const coste = costeMejora(mundo, v, mejora), f = fichaMejora(mejora);
      ctx.emitir('dinero.mueve', { concepto: 'Reformas', importe: -coste });
      v.reformas += Math.round(coste / tuParte(v));
      v.mejoras = { ...v.mejoras, [mejora]: mundo.anio };
      if (v.uso === 'hogar') ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 + Math.round(f.animo * 5) });
      ctx.emitir('diario.anotar', { texto: `Tu ${describirCasa(v).replace(/^./, (c) => c.toLowerCase())} estrena ${f.nombre.toLowerCase()}. ${f.que}.`, tipo: 'dinero' });
    },

    'vivienda.renta'(ctx, { id, renta }) {
      const { mundo, azar } = ctx, v = suya(mundo, id), motivo = motivoNoRenta(mundo, v), antes = rentaDe(mundo, v), { minimo, maximo } = rangoAlquiler(mundo, v);
      if (motivo) throw new Error(motivo);
      hacer(ctx, RENTA(id));
      v.renta = limitar(renta, minimo, maximo);
      const sube = v.renta / Math.max(1, antes) - 1, seVa = v.inquilino !== null && sube > 0.06 && azar.ocurre(limitar((sube - 0.04) * 2.4, 0, 0.9));
      if (seVa) v.inquilino = null;
      ctx.emitir('diario.anotar', { texto: `Has ${sube >= 0 ? 'subido' : 'bajado'} el alquiler de tu ${describirCasa(v).replace(/^./, (c) => c.toLowerCase())} a ${enMoneda(mundo, v.renta / 12)} al mes.${seVa ? ' Tu inquilino ha hecho cuentas y se va.' : sube > 0.06 ? ' Tu inquilino ha protestado, pero se queda.' : sube < -0.06 ? ' Tu inquilino te ha mandado un mensaje con muchas exclamaciones.' : ''}`, tipo: 'dinero', menor: !seVa });
    },
    'vivienda.usar'(ctx, { id, uso, renta }) {
      const { mundo } = ctx, v = suya(mundo, id);
      const motivo = motivoNoUsar(mundo, v, uso);
      if (motivo) throw new Error(motivo);
      if (uso === 'hogar') {
        habitar(mundo, v);
        ctx.emitir('dinero.mueve', { concepto: 'Entrada y mudanza', importe: -aqui(mundo, 300) });
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 4 });
      } else v.uso = uso;
      if (uso === 'alquilada') {
        const { minimo, maximo } = rangoAlquiler(mundo, v);
        v.inquilino = null;
        if (renta === undefined) delete v.renta; else v.renta = limitar(renta, minimo, maximo);
      }
      ctx.emitir('diario.anotar', { texto: uso === 'hogar' ? `Te has mudado a una casa tuya: ${describirCasa(v).replace(/^./, (c) => c.toLowerCase())}.` : uso === 'alquilada' ? 'Has puesto una casa en alquiler. Has hecho las fotos en el único día de sol del mes.' : 'Has retirado una casa del alquiler.', menor: uso !== 'hogar', tipo: 'dinero' });
    },

    'vivienda.amortizar'(ctx, { id }) {
      const { mundo } = ctx, v = suya(mundo, id), falta = Math.round((v.hipoteca?.pendiente ?? 0) * tuParte(v));
      if (general(mundo) || !v.hipoteca || v.con || mundo.datos.dinero.efectivo < falta) throw new Error('Ahora no puedes cancelar la hipoteca');
      ctx.emitir('dinero.mueve', { concepto: 'Cancelar la hipoteca', importe: -falta });
      v.hipoteca = null;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 8 });
      ctx.emitir('diario.anotar', { texto: 'Has cancelado la hipoteca de golpe. En el banco te han ofrecido un café con cierta tristeza.', importante: true, tipo: 'dinero' });
    },
  },
};
