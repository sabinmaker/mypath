import { NOTICIAS_BOLSA, SECTORES_BOLSA, TAMANOS, type SectorBolsa } from '../datos/bolsa';
import { ACTIVOS, activoPorId, type FichaActivo } from '../datos/inversiones';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { limitar } from './salud';

export type Coyuntura = 'crecimiento' | 'estabilidad' | 'recesion' | 'crisis';
/** Una empresa que cotiza. Las que quiebran o son absorbidas dejan su sitio a otra nueva del mismo sector. */
export interface Cotizada {
  nombre: string;
  precio: number;
  /** Lo que vale entera, en millones. */
  valor: number;
  /** Lo que ganó el último año, en millones. */
  beneficio: number;
  /** Precio al cerrar cada año, del más antiguo al último. */
  serie: number[];
  /** Desde qué año cotiza. */
  desde: number;
  noticia?: string;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Cómo va la economía. Todo se mide ya descontada la subida de los precios. */
    mercado: {
      estado: Coyuntura;
      /** Años que le quedan a esta situación. */
      quedan: number;
      /** Precio de la vivienda respecto a 2026, y la inercia que lleva. */
      vivienda: number;
      inercia: number;
      /** Interés de las hipotecas nuevas. */
      interes: number;
      crisis: boolean;
      /** Cuánto cambió cada inversión el último año, y los últimos diez en tanto por uno. */
      cambio: Record<string, number>;
      pasado: Record<string, number[]>;
      bolsa: Record<string, Cotizada>;
      /** Lo que ha pasado este año en la bolsa. */
      titulares: string[];
      /** Empujón a un sector que ha dado algo de lo que pasa en el mundo, para el próximo año. */
      viene?: Golpe;
    };
  }
  interface Eventos {
    'economia.crisis': Record<string, never>;
    'economia.cambia': { ahora: Coyuntura; antes: Coyuntura };
    /** Una empresa deja de cotizar. Con `por`, la ha comprado otra y sus acciones se cambian. */
    'bolsa.desaparece': { id: string; nombre: string; por?: string; prima?: number };
  }
}

export const COYUNTURAS: Record<Coyuntura, { nombre: string; detalle: string; dura: [number, number]; sigue: Partial<Record<Coyuntura, number>>; bolsa: number; demanda: number; vivienda: number }> = {
  crecimiento: { nombre: 'Crecimiento', detalle: 'Se vende más, hay trabajo y las casas suben.', dura: [3, 7], sigue: { estabilidad: 60, recesion: 30, crisis: 10 }, bolsa: 0.3, demanda: 1.05, vivienda: 0.012 },
  estabilidad: { nombre: 'Estabilidad', detalle: 'Ni euforia ni sustos.', dura: [3, 8], sigue: { crecimiento: 45, recesion: 40, crisis: 15 }, bolsa: 0.12, demanda: 1, vivienda: 0.004 },
  recesion: { nombre: 'Recesión', detalle: 'Se vende menos y cuesta más encontrar trabajo.', dura: [1, 3], sigue: { estabilidad: 50, crecimiento: 40, crisis: 10 }, bolsa: -0.45, demanda: 0.93, vivienda: -0.018 },
  crisis: { nombre: 'Crisis', detalle: 'Cierran empresas, se pierden empleos y casi todo baja de precio.', dura: [1, 2], sigue: { estabilidad: 55, recesion: 45 }, bolsa: -1.9, demanda: 0.84, vivienda: -0.05 },
};
export const vacasFlacas = (mundo: Mundo) => mundo.datos.mercado.estado === 'recesion' || mundo.datos.mercado.estado === 'crisis';
export const demandaGeneral = (mundo: Mundo) => COYUNTURAS[mundo.datos.mercado.estado].demanda;

const ANIOS_PASADO = 10, ANIOS_SERIE = 30;
/** Sumar cero evita el «menos cero», que no sobrevive al guardado. */
const redondear = (n: number) => Math.round(n * 1000) / 1000 + 0;
const centimos = (n: number) => Math.max(0.01, Math.round(n * 100) / 100);
const EMPRESAS = ACTIVOS.filter((a) => a.tipo === 'accion');

/** Nombre de una inversión: el de las empresas cambia cuando otra ocupa su sitio. */
export const nombreActivo = (mundo: Mundo, id: string) => mundo.datos.mercado.bolsa[id]?.nombre ?? activoPorId(id).nombre;
const estrenar = (nombre: string, precio: number, valor: number, desde: number): Cotizada => ({ nombre, precio: centimos(precio), valor: Math.round(valor), beneficio: Math.round(valor * 0.05), serie: [centimos(precio)], desde });
/** La bolsa del primer día. Los precios salen del tamaño, así que no gastan azar. */
export const bolsaInicial = (anio: number): Record<string, Cotizada> => Object.fromEntries(EMPRESAS.map((a, i) => [a.id, estrenar(a.nombre, 6 + ((i * 37) % 90), TAMANOS[a.id]!, anio)]));
export const mercadoInicial = (anio: number): Mundo['datos']['mercado'] => ({ estado: 'estabilidad', quedan: 3, vivienda: 1, inercia: 0, interes: 0.03, crisis: false, cambio: {}, pasado: {}, bolsa: bolsaInicial(anio), titulares: [] });

type Golpe = { sector: SectorBolsa; fuerza: number };

function sustituir({ mundo, azar }: Contexto, a: FichaActivo) {
  const { bolsa } = mundo.datos.mercado, usados = new Set(Object.values(bolsa).map((x) => x.nombre)), { nuevas } = SECTORES_BOLSA[a.sector!];
  const libres = nuevas.filter((n) => !usados.has(n)), base = azar.elegir(libres.length ? libres : nuevas);
  bolsa[a.id] = estrenar(libres.length ? base : `${base} ${mundo.anio}`, azar.entero(8, 60), azar.entero(80, 1500), mundo.anio);
  mundo.datos.mercado.pasado[a.id] = [];
  return bolsa[a.id]!.nombre;
}

function coyuntura(ctx: Contexto) {
  const { azar, mundo: { datos: { mercado: m } } } = ctx;
  if (--m.quedan <= 0) {
    const antes = m.estado, ahora = azar.elegirPorPeso(Object.entries(COYUNTURAS[antes].sigue).map(([id, peso]) => ({ id: id as Coyuntura, peso: peso! }))).id;
    m.estado = ahora;
    m.quedan = azar.entero(...COYUNTURAS[ahora].dura);
    if (ahora === 'crisis') ctx.emitir('economia.crisis', {});
    ctx.emitir('economia.cambia', { ahora, antes });
  }
  m.crisis = m.estado === 'crisis';
}

function empresasDeBolsa(ctx: Contexto, bolsa: number, golpe: Golpe | null) {
  const { azar, mundo } = ctx, m = mundo.datos.mercado, malos = vacasFlacas(mundo);
  const contadas: { texto: string; peso: number }[] = [];
  for (const a of EMPRESAS) {
    const x = m.bolsa[a.id]!, suyo = azar.normal(a.propio), sacudida = golpe && golpe.sector === a.sector ? golpe.fuerza : 0;
    if (azar.ocurre(a.quiebra * (malos ? 2 : 0.8))) {
      m.cambio[a.id] = -1;
      ctx.emitir('bolsa.desaparece', { id: a.id, nombre: x.nombre });
      contadas.push({ texto: `${x.nombre} ha quebrado. En su lugar empieza a cotizar ${sustituir(ctx, a)}.`, peso: 9 });
      continue;
    }
    // Lo que se reparte en dividendos deja de estar en el precio.
    const cambio = redondear(Math.exp(a.media + bolsa * a.bolsa + suyo + sacudida - (a.dividendo ?? 0)) - 1);
    m.cambio[a.id] = cambio;
    m.pasado[a.id] = [...(m.pasado[a.id] ?? []), cambio].slice(-ANIOS_PASADO);
    x.precio = centimos(x.precio * (1 + cambio));
    x.valor = Math.max(1, Math.round(x.valor * (1 + cambio)));
    x.beneficio = Math.round(x.valor * (0.05 + (suyo / a.propio) * 0.035 + (malos ? -0.02 : 0.005))) + 0;
    x.serie = [...x.serie, x.precio].slice(-ANIOS_SERIE);
    delete x.noticia;
    const veces = suyo / a.propio, s = SECTORES_BOLSA[a.sector!];
    if (Math.abs(veces) < 1.1) continue;
    const que = azar.ocurre(0.5) ? (veces > 0 ? s.bueno : s.malo) : azar.elegir(veces > 0 ? NOTICIAS_BOLSA.bien : NOTICIAS_BOLSA.mal);
    x.noticia = `${que.charAt(0).toUpperCase()}${que.slice(1)}.`;
    contadas.push({ texto: `${x.nombre} ${que}.`, peso: Math.abs(veces) });
  }
  // De vez en cuando una compra a otra de su sector: a quien tenía acciones le dan de la compradora.
  if (azar.ocurre(0.07)) {
    const sector = azar.elegir(Object.keys(SECTORES_BOLSA) as SectorBolsa[]), [grande, , chica] = EMPRESAS.filter((a) => a.sector === sector && m.cambio[a.id] !== -1).sort((a, b) => m.bolsa[b.id]!.valor - m.bolsa[a.id]!.valor);
    if (grande && chica) {
      const de = m.bolsa[grande.id]!, comprada = m.bolsa[chica.id]!;
      de.valor += comprada.valor;
      ctx.emitir('bolsa.desaparece', { id: chica.id, nombre: comprada.nombre, por: grande.id, prima: 0.15 });
      contadas.push({ texto: `${de.nombre} ha comprado ${comprada.nombre}. Entra en bolsa ${sustituir(ctx, chica)}.`, peso: 8 });
      m.cambio[chica.id] = 0;
    }
  }
  if (golpe) contadas.push({ texto: golpe.fuerza > 0 ? `Gran año para el sector: ${SECTORES_BOLSA[golpe.sector].nombre.toLowerCase()}.` : `Crisis en todo un sector: ${SECTORES_BOLSA[golpe.sector].nombre.toLowerCase()}.`, peso: 7 });
  m.titulares = contadas.sort((a, b) => b.peso - a.peso).slice(0, 5).map((c) => c.texto);
}

export const mercado: Sistema = {
  id: 'mercado',

  iniciar: ({ mundo }) => void (mundo.datos.mercado = mercadoInicial(mundo.anio)),

  anual(ctx) {
    const { azar, mundo: { datos: { mercado: m } } } = ctx;
    coyuntura(ctx);
    const estado = COYUNTURAS[m.estado], bolsa = azar.normal(0.92) + estado.bolsa;
    for (const a of ACTIVOS) {
      if (a.tipo === 'accion') continue;
      const cambio = azar.ocurre(a.quiebra) ? -1 : redondear(Math.exp(a.media + bolsa * a.bolsa + azar.normal(a.propio)) - 1);
      m.cambio[a.id] = cambio;
      m.pasado[a.id] = [...(m.pasado[a.id] ?? []), cambio].slice(-ANIOS_PASADO);
    }
    const { viene } = m;
    delete m.viene;
    empresasDeBolsa(ctx, bolsa, viene ?? (azar.ocurre(0.14) ? { sector: azar.elegir(Object.keys(SECTORES_BOLSA) as SectorBolsa[]), fuerza: azar.ocurre(0.5) ? 0.18 : -0.24 } : null));
    // La vivienda se mueve despacio: encadena varios años buenos o malos y luego corrige.
    m.inercia = redondear(m.inercia * 0.62 + (1 - m.vivienda) * 0.05 + azar.normal(0.02) + estado.vivienda);
    m.vivienda = redondear(limitar(m.vivienda * (1 + m.inercia), 0.55, 1.9));
    m.interes = redondear(limitar(m.interes + (0.031 - m.interes) * 0.2 + azar.normal(0.004), 0.015, 0.06));
  },

  escucha: {
    /** Una guerra, una epidemia o la quiebra de un banco pueden torcer un buen momento. */
    'economia.golpe'(ctx, { interes = 0, sector, fuerza, recesion = 0 }) {
      const { azar, mundo: { datos: { mercado: m } } } = ctx;
      if (interes) m.interes = redondear(limitar(m.interes + interes, 0.015, 0.06));
      if (sector && fuerza) m.viene = { sector, fuerza };
      if (!recesion || m.estado === 'recesion' || m.estado === 'crisis' || !azar.ocurre(recesion)) return;
      const antes = m.estado;
      m.estado = 'recesion';
      m.quedan = azar.entero(...COYUNTURAS.recesion.dura);
      ctx.emitir('economia.cambia', { ahora: 'recesion', antes });
    },
  },
};
