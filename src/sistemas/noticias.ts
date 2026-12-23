/**
 * El mundo sigue su curso: qué pasa, dónde, cuánto dura y en qué se nota. Aquí se deciden los acontecimientos y se guarda el
 * archivo de lo publicado; `cronica.ts` cuenta lo que ya ha ocurrido en los demás sistemas.
 */
import { gobiernoDe } from '../datos/lugares/laboral';
import { AMBITOS, FASES, NOTICIAS, PAISES_INVENTADOS, SIGUE_IGUAL, type Ambito, type CategoriaNoticia, type EfectoMundo, type Fase, type FichaNoticia, type Nivel, type Zona } from '../datos/noticias';
import type { SectorBolsa } from '../datos/bolsa';
import { existe } from '../datos/epocas';
import { ciudadPorId, PAISES, paisPorId } from '../datos/paises';
import type { Sector } from '../datos/oficios';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { ciudadDe, paisDe } from './lugar';
import { porLey, type LeyVigente } from './legislacion';
import { oficioPorId } from '../datos/oficios';

/** Una noticia ya publicada, con su texto definitivo. No se modifica nunca. */
export interface Noticia {
  anio: number; ambito: Ambito; categoria: CategoriaNoticia; nivel: Nivel; titulo: string; texto: string;
  /** Ciudad o país donde ocurre. Las del mundo entero no lo llevan. */
  donde?: string;
  /** Tiene que ver contigo o con los tuyos. */
  tuya?: true;
}
/** Algo cuyos efectos siguen. Sin lugar, se nota en todas partes. */
export interface Activa { id: string; desde: number; paisId?: string; ciudadId?: string }
export interface Conflicto { a: string; b: string; zona: Zona; fase: Fase; desde: number; cambia: number }
export type Marcha = 'bien' | 'mal';

declare module '../motor/tipos' {
  interface DatosSistemas {
    noticias: {
      activas: Activa[];
      /** Último año en que se contó cada cosa, para no repetirse. */
      vistas: Record<string, number>;
      historial: Noticia[];
      conflictos: Conflicto[];
      /** Leyes en vigor de cada país donde has vivido. */
      leyes: Record<string, LeyVigente[]>;
      /** Cómo seguirán las historias que han empezado. */
      viene: (Omit<Activa, 'desde'> & { anio: number })[];
      /** Países a los que les va mejor o peor de lo normal. */
      paises: Record<string, { va: Marcha; hasta: number }>;
      /** Última cifra publicada de algo que se mide: tipos de interés, vivienda, paro… */
      marcas: Record<string, number>;
    };
  }
  interface Eventos {
    /** Ha ocurrido algo que afecta a todos. Cualquier sistema puede reaccionar. */
    'mundo.noticia': { id: string };
    /** Entra en vigor una ley en tu país. */
    'ley.aprobada': { id: string };
    /** Otro sistema tiene algo que contar. */
    'noticia.publicar': Omit<Noticia, 'anio'>;
    /** Lo que pasa en el mundo empuja a la economía. */
    'economia.golpe': { interes?: number; sector?: SectorBolsa; fuerza?: number; recesion?: number };
  }
}

export const noticiasVacias = (): Mundo['datos']['noticias'] => ({ activas: [], vistas: {}, historial: [], conflictos: [], leyes: {}, viene: [], paises: {}, marcas: {} });
/** Cuántas caben en un año, sin contar las tuyas, y cuánto se guarda lo que no fue importante. */
export const TOPE = 6;
const MEMORIA = 12, MAXIMO = 420;

const porId = new Map(NOTICIAS.map((x) => [x.id, x]));
export const noticiaPorId = (id: string): FichaNoticia => porId.get(id)!;
const datos = (mundo: Mundo) => mundo.datos.noticias;
const ORDEN: Ambito[] = ['local', 'nacional', 'internacional', 'mundial'];
/** Las de un año, con lo más importante delante. */
export const noticiasDe = (mundo: Mundo, anio = mundo.anio): Noticia[] =>
  datos(mundo).historial.filter((x) => x.anio === anio).sort((a, b) => Number(!!b.tuya) - Number(!!a.tuya) || b.nivel - a.nivel || ORDEN.indexOf(a.ambito) - ORDEN.indexOf(b.ambito));
export const enMarcha = (mundo: Mundo, id: string) => datos(mundo).activas.some((x) => x.id === id);

// ───────── En qué se nota ─────────

/** Lo de otra ciudad o de otro país solo lo nota quien vive allí. */
const teLlega = (mundo: Mundo, x: Pick<Activa, 'paisId' | 'ciudadId'>) => { const yo = protagonista(mundo); return x.ciudadId ? x.ciudadId === yo.ciudadId : !x.paisId || x.paisId === yo.paisId; };
export const activasAqui = (mundo: Mundo) => datos(mundo).activas.filter((x) => teLlega(mundo, x));
const ZONA: Record<string, Zona> = { Europa: 'Europa', 'América del Norte': 'América', 'América Central y Caribe': 'América', 'América del Sur': 'América', Asia: 'Asia', Oceanía: 'Asia', África: 'África' };
const cerca = (mundo: Mundo, c: Conflicto) => ZONA[paisPorId(protagonista(mundo).paisId).continente] === c.zona;
export const guerraAbierta = (mundo: Mundo) => datos(mundo).conflictos.some((c) => c.fase === 'guerra');

/** Suma de lo que cambia ahora mismo todo lo que está en marcha: noticias, conflictos y leyes. */
export function efectoMundo(mundo: Mundo, que: keyof EfectoMundo): number {
  let n = activasAqui(mundo).reduce((x, a) => x + (noticiaPorId(a.id)[que] ?? 0), 0);
  for (const c of datos(mundo).conflictos) n += (FASES[c.fase].efecto[que] ?? 0) * (cerca(mundo, c) ? 3 : 1);
  if (que === 'energia' || que === 'felicidad') n += porLey(mundo, protagonista(mundo).paisId, que);
  return Math.round(n * 1000) / 1000 + 0;
}
/** Más trabajo, o menos, en una profesión. */
export const empleoEnSector = (mundo: Mundo, sector: Sector) => activasAqui(mundo).reduce((n, x) => { const s = noticiaPorId(x.id).sector; return n + (s?.[0] === sector ? s[1] : 0); }, 0);
/** Por qué no se puede viajar a un país, si pasa algo. */
export const destinoCerrado = (mundo: Mundo, paisId: string): string | null => (paisId !== protagonista(mundo).paisId && datos(mundo).activas.some((x) => x.paisId === paisId && noticiaPorId(x.id).cerrado) ? 'Este año no se puede viajar allí: lo han contado las noticias' : null);
export const sinFiestas = (mundo: Mundo) => activasAqui(mundo).some((x) => noticiaPorId(x.id).sinFiestas);
/** 1 si a un país le va como siempre; más si le va bien. Lo notan quienes piensan en emigrar. */
export const marchaDe = (mundo: Mundo, paisId: string): number => { const x = datos(mundo).paises[paisId]; return !x ? 1 : x.va === 'bien' ? 1.4 : 0.6; };

// ───────── Publicar ─────────

function archivar(mundo: Mundo, n: Omit<Noticia, 'anio'>) {
  const d = datos(mundo);
  if (d.historial.some((x) => x.anio === mundo.anio && x.titulo === n.titulo)) return;
  // Lo pequeño se olvida con los años; lo importante y lo tuyo, no.
  d.historial = [...d.historial.filter((x) => x.nivel > 1 || x.tuya || mundo.anio - x.anio < MEMORIA), { anio: mundo.anio, ...n }].slice(-MAXIMO);
}
const otroPais = ({ azar }: Contexto, paisId: string) => azar.elegir(PAISES.filter((p) => p.id !== paisId && p.continente === paisPorId(paisId).continente)).nombre;
const pon = (texto: string, valores: Record<string, string | number>) => texto.replace(/\{(\w+)\}/g, (_, k: string) => String(valores[k]));

function publicar(ctx: Contexto, f: FichaNoticia, sitio: Pick<Activa, 'paisId' | 'ciudadId'> = {}) {
  const { mundo, azar } = ctx, d = datos(mundo), { paisId, ciudadId } = sitio, aqui = teLlega(mundo, sitio);
  if (d.activas.some((x) => x.id === f.id && x.desde === mundo.anio)) return;
  const texto = `${f.titulo}|${f.texto}`, valores = { ciudad: ciudadId ? ciudadPorId(ciudadId).nombre : '', pais: f.inventado ? azar.elegir(Object.values(PAISES_INVENTADOS).flat().filter((x) => !d.conflictos.some((c) => c.a === x || c.b === x))) : paisId ? paisPorId(paisId).nombre : '', vecino: texto.includes('{vecino}') ? otroPais(ctx, paisId!) : '' };
  const [titulo, cuerpo] = pon(texto, valores).split('|') as [string, string];
  archivar(mundo, { ambito: f.ambito, categoria: f.categoria, nivel: f.nivel, titulo, texto: cuerpo, ...(f.ambito !== 'mundial' && { donde: f.ambito === 'local' ? valores.ciudad : valores.pais }) });
  d.activas = [...d.activas.filter((x) => x.id !== f.id), { id: f.id, desde: mundo.anio, ...sitio }];
  d.vistas[f.id] = mundo.anio;
  if (f.golpe) ctx.emitir('economia.golpe', f.golpe);
  if (f.luego) {
    let suerte = azar.decimal();
    const sigue = f.luego.find((x) => (suerte -= x.prob) < 0);
    if (sigue) d.viene.push({ id: sigue.id, anio: mundo.anio + azar.entero(...sigue.tras), ...(noticiaPorId(sigue.id).ambito !== 'mundial' && sitio) });
  }
  if (f.decide && aqui && puedeDecidir(mundo, f.decide[0]) && azar.ocurre(f.decide[1])) ctx.emitir('suceso.encargar', { suceso: f.decide[0] });
  if (f.vecinos) alli(ctx, f, sitio);
  ctx.emitir('mundo.noticia', { id: f.id });
}
/** El programa nuevo de la oficina solo le llega a quien trabaja en una. */
const DE_OFICINA = new Set<Sector>(['oficina', 'finanzas', 'comunicacion', 'derecho', 'tecnologia']);
const puedeDecidir = (mundo: Mundo, suceso: string) => suceso !== 'noticia-ia' || (!!mundo.datos.trabajo.empleo && DE_OFICINA.has(oficioPorId(mundo.datos.trabajo.empleo.oficio).sector));

/** A los tuyos que viven donde ha pasado también les afecta, y si estás lejos te enteras por las noticias. */
function alli(ctx: Contexto, f: FichaNoticia, { paisId, ciudadId }: Pick<Activa, 'paisId' | 'ciudadId'>) {
  const { mundo } = ctx, yo = protagonista(mundo);
  const ellos = Object.entries(mundo.datos.vinculos.con).map(([id, v]) => ({ p: persona(mundo, id), v })).filter(({ p }) => !p.fallecimiento && (ciudadId ? p.ciudadId === ciudadId : p.paisId === paisId));
  for (const { p } of ellos) ctx.emitir('persona.efecto', { personaId: p.id, felicidad: f.vecinos! });
  if (yo.paisId === paisId) return;
  const alguien = ellos.filter(({ v }) => v.cercania >= 35 && !v.enemistad).sort((a, b) => b.v.cercania - a.v.cercania)[0];
  if (!alguien) return;
  archivar(mundo, { ambito: 'internacional', categoria: 'ambiente', nivel: 2, tuya: true, donde: paisPorId(paisId!).nombre, titulo: `${alguien.p.nombre} vive donde ha ocurrido`, texto: `En ${paisPorId(paisId!).nombre} hay miles de personas sin teléfono. Una de ellas es de las tuyas.` });
  ctx.emitir('suceso.encargar', { suceso: 'noticia-lejos', personaId: alguien.p.id });
}

// ───────── Lo que pasa cada año ─────────

const LUGARES: [Ambito, number][] = [['nacional', 0.72], ['internacional', 0.5], ['local', 0.5], ['mundial', 0.42]];
const reciente = (mundo: Mundo, tema: string) => NOTICIAS.some((x) => x.tema === tema && mundo.anio - (datos(mundo).vistas[x.id] ?? -Infinity) < Math.max(3, x.dura + 1));

function sortear(ctx: Contexto, ambito: Ambito) {
  const { mundo, azar } = ctx, d = datos(mundo), yo = protagonista(mundo), { estado } = mundo.datos.mercado, mala = estado === 'crisis' || estado === 'recesion', ciudad = ciudadDe(mundo);
  const posibles = NOTICIAS.filter((x) => x.ambito === ambito && !x.aviso && (x.id !== 'manifestacion' || gobiernoDe(yo.paisId) !== 'designada') && mundo.anio - (d.vistas[x.id] ?? -Infinity) >= x.repetirTras
    && !d.viene.some((v) => noticiaPorId(x.id).luego?.some((l) => l.id === v.id)) && (!x.tema || !reciente(mundo, x.tema)) && (!x.si || (x.si === 'mala') === mala)
    && existe(x, mundo.anio, ambito === 'local' || ambito === 'nacional' ? yo.paisId : undefined) && (ambito !== 'local' || !x.entorno || x.entorno === ciudad.entorno));
  if (!posibles.length) return;
  const f = azar.elegirPorPeso(posibles);
  if (ambito === 'mundial' || f.inventado) return publicar(ctx, f);
  if (ambito === 'nacional') return publicar(ctx, f, { paisId: yo.paisId });
  if (ambito === 'local') return publicar(ctx, f, { paisId: yo.paisId, ciudadId: ciudad.id });
  // De otros países se cuenta más lo cercano y lo grande, y un poco más donde vive alguien tuyo. Nunca dos cosas a la vez del mismo.
  const conocidos = new Set(Object.keys(mundo.datos.vinculos.con).map((id) => persona(mundo, id).paisId)), suyo = paisPorId(yo.paisId);
  const paises = PAISES.filter((p) => p.id !== yo.paisId && !d.activas.some((x) => x.paisId === p.id) && (!f.entorno || p.ciudades.some((c) => c.entorno === f.entorno)))
    .map((p) => ({ id: p.id, peso: p.ciudades.reduce((n, c) => n + c.poblacion, 1) ** 0.4 * (p.continente === suyo.continente ? 2 : 1) * (conocidos.has(p.id) ? 2 : 1) }));
  publicar(ctx, f, { paisId: azar.elegirPorPeso(paises).id });
}

/** A otros países también les va mejor o peor durante unos años. */
function otrasEconomias({ mundo, azar }: Contexto) {
  const d = datos(mundo), suyo = protagonista(mundo).paisId;
  for (const [id, x] of Object.entries(d.paises)) if (x.hasta <= mundo.anio || id === suyo) delete d.paises[id];
  if (Object.keys(d.paises).length >= 6 || !azar.ocurre(0.3)) return;
  const id = azar.elegirPorPeso(PAISES.filter((p) => p.id !== suyo && !d.paises[p.id] && mundo.anio - (d.vistas[`marcha:${p.id}`] ?? -Infinity) > 15).map((p) => ({ id: p.id, peso: p.ciudades.reduce((n, c) => n + c.poblacion, 1) ** 0.4 }))).id;
  const va: Marcha = azar.ocurre(0.5) ? 'bien' : 'mal', donde = paisPorId(id).nombre;
  d.paises[id] = { va, hasta: mundo.anio + azar.entero(3, 7) };
  d.vistas[`marcha:${id}`] = mundo.anio;
  archivar(mundo, { ambito: 'internacional', categoria: 'economia', nivel: 1, donde, ...(va === 'bien'
    ? { titulo: `La economía de ${donde} despega`, texto: 'Hay más trabajo que manos, y mucha gente está haciendo la maleta para ir.' }
    : { titulo: `${donde} atraviesa años difíciles`, texto: 'Cierran negocios y quien puede busca suerte en otro país.' }) });
}

function fase(ctx: Contexto, c: Conflicto, nueva: Fase) {
  const { mundo, azar } = ctx, f = FASES[nueva], [titulo, texto] = azar.elegir(f.textos), v = { a: c.a, b: c.b };
  Object.assign(c, { fase: nueva, cambia: mundo.anio });
  archivar(mundo, { ambito: 'internacional', categoria: 'conflictos', nivel: f.nivel, titulo: pon(titulo, v), texto: pon(texto, v), donde: `${c.a} y ${c.b}` });
  if (nueva === 'paz') ctx.emitir('economia.golpe', { interes: -0.002, sector: 'transporte', fuerza: 0.08 });
  if (nueva !== 'guerra') return;
  ctx.emitir('economia.golpe', { interes: 0.005, sector: 'energia', fuerza: 0.14, recesion: cerca(mundo, c) ? 0.3 : 0.08 });
  if (!azar.ocurre(cerca(mundo, c) ? 0.75 : 0.25)) return;
  const ciudad = ciudadDe(mundo).nombre;
  archivar(mundo, { ambito: 'local', categoria: 'sociedad', nivel: 1, titulo: `${ciudad} acoge a familias que huyen de ${c.a}`, texto: 'Los colegios han hecho sitio y las abuelas del barrio, bizcochos.', donde: ciudad });
  ctx.emitir('suceso.encargar', { suceso: 'noticia-refugiados' });
}

/** Los conflictos son historias largas: cada año pueden calmarse, empeorar o seguir igual. */
function conflictos(ctx: Contexto) {
  const { mundo, azar } = ctx, d = datos(mundo);
  d.conflictos = d.conflictos.filter((c) => Object.keys(FASES[c.fase].sigue).length);
  for (const c of d.conflictos) {
    const nueva = azar.elegirPorPeso(Object.entries(FASES[c.fase].sigue).map(([id, peso]) => ({ id: id as Fase, peso: peso! }))).id, anios = mundo.anio - c.cambia, igual = SIGUE_IGUAL[c.fase];
    if (nueva !== c.fase) fase(ctx, c, nueva);
    // Nada dura para siempre.
    else if (anios >= 6) fase(ctx, c, 'negociacion');
    else if (igual && anios >= 2 && anios % 2 === 0) archivar(mundo, { ambito: 'internacional', categoria: 'conflictos', nivel: 1, titulo: pon(igual[0], { a: c.a, b: c.b, n: anios }), texto: igual[1], donde: `${c.a} y ${c.b}` });
  }
  if (d.conflictos.length >= 2 || !azar.ocurre(d.conflictos.length ? 0.06 : 0.17)) return;
  const zona = azar.elegir(Object.keys(PAISES_INVENTADOS) as Zona[]), libres = PAISES_INVENTADOS[zona].filter((x) => !d.conflictos.some((c) => c.a === x || c.b === x));
  const parejas = libres.flatMap((a, i) => libres.slice(i + 1).map((b) => ({ a, b }))).filter((x) => mundo.anio - (d.vistas[`conflicto:${x.a}:${x.b}`] ?? -Infinity) > 18);
  if (!parejas.length) return;
  const { a, b } = azar.elegir(parejas), c: Conflicto = { a, b, zona, fase: 'tension', desde: mundo.anio, cambia: mundo.anio };
  d.vistas[`conflicto:${a}:${b}`] = mundo.anio;
  d.conflictos.push(c);
  fase(ctx, c, 'tension');
}

export const noticias: Sistema = {
  id: 'noticias',
  iniciar: ({ mundo }) => void (mundo.datos.noticias = noticiasVacias()),
  /** Lo publicado no se toca: se comparte en lugar de copiarse. */
  copia: (d: Mundo['datos']['noticias']) => ({ ...structuredClone({ ...d, historial: [] }), historial: d.historial }),

  anual(ctx) {
    const { mundo, azar } = ctx, d = datos(mundo);
    if (protagonista(mundo).fallecimiento) return;
    d.activas = d.activas.filter((x) => mundo.anio - x.desde < (noticiaPorId(x.id)?.dura ?? 0));
    conflictos(ctx);
    // Primero, cómo siguen las historias que ya habían empezado.
    const ahora = d.viene.filter((x) => x.anio <= mundo.anio);
    d.viene = d.viene.filter((x) => x.anio > mundo.anio);
    // Lo que quedaba por saber de un sitio en el que ya no vives sigue su curso sin ti.
    for (const { id, anio: _, ...sitio } of ahora) if (noticiaPorId(id).ambito === 'internacional' || teLlega(mundo, sitio)) publicar(ctx, noticiaPorId(id), sitio);
    otrasEconomias(ctx);
    const caben = () => d.historial.filter((x) => x.anio === mundo.anio && !x.tuya).length < TOPE - 2;
    for (const [ambito, p] of [...LUGARES].sort(() => azar.decimal() - 0.5)) if (caben() && azar.ocurre(p)) sortear(ctx, ambito);
    // Ningún año pasa en blanco.
    if (!d.historial.some((x) => x.anio === mundo.anio)) sortear(ctx, azar.elegir(['nacional', 'local', 'internacional']));
    const felicidad = efectoMundo(mundo, 'felicidad'), salud = efectoMundo(mundo, 'salud');
    if (edadDe(mundo, protagonista(mundo)) >= 5 && (felicidad || salud)) ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad, salud });
  },

  escucha: {
    'noticia.publicar': ({ mundo }, n) => archivar(mundo, n),
    'economia.cambia'(ctx, { ahora, antes }) {
      const id = ahora === 'crisis' ? 'crisis' : ahora === 'recesion' && antes !== 'crisis' ? 'recesion' : ahora === 'crecimiento' ? 'auge' : ahora === 'estabilidad' && antes !== 'crecimiento' ? 'recuperacion' : null;
      if (id) publicar(ctx, noticiaPorId(id), { paisId: protagonista(ctx.mundo).paisId });
    },
    /** Antes de que tus acciones cambien de manos o desaparezcan. */
    'bolsa.desaparece'({ mundo }, { id, nombre, por }) {
      const tienes = !!mundo.datos.inversiones.cartera[id], otra = por && mundo.datos.mercado.bolsa[por]?.nombre;
      if (!tienes) return;
      archivar(mundo, { ambito: 'nacional', categoria: 'economia', nivel: 2, tuya: true, titulo: otra ? `${otra} compra ${nombre}` : `Quiebra ${nombre}`, texto: otra ? 'Tenías acciones: ahora son de la empresa que la ha comprado.' : 'Tenías acciones. Ya no valen nada.', donde: paisDe(mundo).nombre });
    },
  },
};
export { AMBITOS };
