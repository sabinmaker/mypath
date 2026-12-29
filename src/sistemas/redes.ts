/** Redes sociales: tus cuentas, lo que publicas, lo que ganas y los demás que también lo hacen. */
import { enPrision } from './ausencia';
import { teAfecta } from './normas';
import { APODOS, BOTS, COLORES_PERFIL, CUENTA_EN, EDAD_REDES, EDAD_REDES_PERMISO, EMPUJE_MODA, ESTRENO, FICHAS_RED, FOTOS_PERFIL, formatoDe, MARCAS_PROMO, REDES, RITMO_REDES, TIRON, TEMAS, TEMAS_IDS, VER_MODA, type FormatoId, type FotoPerfil, type Red, type Tema } from '../datos/redes';
import type { Azar } from '../motor/azar';
import { edadDe, nombreCompleto, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { tuProfesion, soloRatos } from './autonomo';
import { aparienciaDe } from './apariencia';
import { caracterDe, humorDe, soltura } from './caracter';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { aqui } from './lugar';
import { nivelAficion } from './ocio';
import { popularidadDe } from './popularidad';
import { reputacionDe } from './reputacion';
import { lejosDeTi } from './residencia';
import { limitar } from './salud';
import { conSuerte } from './suerte';
import { enMoneda } from './textos';
import { presentar, vinculoCon } from './vinculos';

export interface Publicacion {
  anio: number; formato: FormatoId; tema: Tema; titulo: string;
  /** Visualizaciones; en un directo, el máximo de espectadores a la vez. */
  vistas: number;
  gusta: number; comenta: number;
  /** Seguidores que llegan y que se van. */
  llegan: number; sevan: number;
  /** Lo cobrado al publicarla; 0 si la cuenta no gana dinero. */
  ingresos: number;
  comparte?: number; media?: number;
  /** Suscriptores de pago nuevos. */
  pago?: number;
  viral?: true; polemica?: true;
  /** La marca que ha pagado por ella, y cuánto. */
  marca?: string; promo?: number;
  /** Con quién la has hecho. */
  con?: string;
}
interface Anio { publicaciones: number; vistas: number; ingresos: number }
export interface Cuenta {
  red: Red; usuario: string; nombre: string; foto: FotoPerfil; desde: number;
  seguidores: number;
  /** Suscriptores de pago (solo Twitch). */
  pago: number;
  /** Año en que la verificaron. */
  verificada: number | null;
  /** Ya se notó en tu fama la primera vez que la verificaron. */
  insignia?: true;
  /** Si la red reparte contigo lo que gana: hay que pedirlo. Sin esto, es una cuenta de antes, que ya cobraba. */
  monetiza?: boolean;
  /** Último año en que publicaste. */
  ultima: number;
  renombrada: number | null;
  /** Cuánto engancha esta cuenta: no se ve, y explica por qué unas despegan y otras no. */
  gancho: number;
  /** La has abandonado: sigue ahí, pero nadie publica. */
  cerrada?: true;
  /** Año en que la red te la cerró por seguidores falsos. */
  baneada?: number;
  /** Cuántos de tus seguidores son falsos: hacen bulto, pero no ven nada. */
  falsos?: number;
  /** Los que has comprado este año, que la red aún no ha revisado. */
  comprados?: number;
  /** El mayor número redondo de seguidores que ya has celebrado. */
  hito: number;
  total: Anio;
  /** Los seguidores que ganó o perdió sola al pasar el último año. */
  vaiven?: number;
  /** Este año, y con cuántos seguidores empezó. */
  anio: Anio & { empezo: number; /** Las promociones que ya has hecho. */ promos?: number[] };
  historial: (Anio & { anio: number; seguidores: number })[];
  publicaciones: Publicacion[];
}
/** Alguien más que publica. No se simula cada cosa que sube: solo cómo le va cada año. */
export interface Creador { red: Red; usuario: string; tema: Tema; seguidores: number; antes: number; desde: number; gancho: number; verificada?: true }
/** Un creador al que no conoces y que este año podría colaborar. */
export interface Disponible { red: Red; usuario: string; tema: Tema; seguidores: number }

declare module '../motor/tipos' {
  interface DatosSistemas {
    redes: { cuentas: Cuenta[]; creadores: Record<string, Creador>; tendencias: Tema[]; /** El año en que miraste qué se lleva, y en qué orden te lo contaron. */ moda?: { anio: number; temas: Tema[] }; disponibles: Disponible[]; /** Lo que dijeron en casa la última vez que lo pediste, antes de los 14. */ permiso?: { anio: number; dado: boolean } };
  }
  interface Eventos {
    /** Pedir en casa que te dejen tener redes antes de tiempo. */
    'redes.permiso': Record<string, never>;
    'redes.abrir': { red: Red; usuario: string; nombre: string; foto: FotoPerfil };
    'redes.editar': { red: Red; usuario?: string; nombre?: string; foto?: FotoPerfil };
    'redes.abandonar': { red: Red };
    'redes.volver': { red: Red };
    /** Comprar seguidores falsos. */
    'redes.bots': { red: Red; cantidad: number };
    /** Mirar qué se lleva este año. */
    'redes.moda': Record<string, never>;
    'redes.publicar': { red: Red; formato: FormatoId; tema: Tema; titulo?: string };
    /** Una marca te paga por salir en lo que publicas: el número de su oferta. */
    'redes.promo': { red: Red; oferta: number };
    'redes.verificar': { red: Red };
    /** Pedir que la red te pague por lo que publicas. */
    'redes.monetizar': { red: Red };
    /** `con`: alguien a quien conoces o el número de un creador disponible. */
    'redes.colaborar': { red: Red; con: string | number; tema: Tema; titulo?: string };
    /** Publicáis juntos por iniciativa de la otra persona. */
    'redes.junta': { personaId: string };
    /** Un acontecimiento mueve tu audiencia, en tanto por uno, o te llega el dinero de una campaña. */
    'redes.sacudida': { seguidores?: number; campana?: number };
  }
}

const mil = (n: number) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' } as Intl.NumberFormatOptions);
const lognormal = (azar: Azar, s: number) => Math.exp(azar.normal(s));
export const limpiar = (texto: string, max: number) => texto.replace(/[{}[\]|<>\p{Cc}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max).trim();
export const USUARIO = /^[a-z0-9._]{3,24}$/;
const sinTildes = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, '');
/** Nombres de usuario que se proponen con tu nombre. */
export function usuariosPropuestos(mundo: Mundo): string[] {
  const yo = protagonista(mundo), n = sinTildes(yo.nombre), a = sinTildes(yo.apellidos[0] ?? ''), corto = String(yo.nacimiento.anio).slice(2);
  return [...new Set([`${n}.${a}`, `soy${n}`, `${n}${corto}`, `el.canal.de.${n}`, `${a}${n}`].map((x) => x.slice(0, 24).replace(/\.$/, '')).filter((x) => USUARIO.test(x)))].slice(0, 4);
}
export const motivoUsuario = (usuario: string): string | null => (USUARIO.test(usuario) ? null : 'Entre 3 y 24 letras minúsculas, números, puntos o guiones bajos');

export const cuentaDe = (mundo: Mundo, red: Red) => mundo.datos.redes.cuentas.find((c) => c.red === red);
export const cuentasActivas = (mundo: Mundo) => mundo.datos.redes.cuentas.filter((c) => !c.cerrada);
/** La cuenta con más gente. */
export const principal = (mundo: Mundo) => cuentasActivas(mundo).reduce<Cuenta | undefined>((a, b) => (a && a.seguidores >= b.seguidores ? a : b), undefined);
/** Las personas de verdad que siguen una cuenta. */
export const reales = (c: Cuenta) => Math.max(0, c.seguidores - (c.falsos ?? 0));
/** Cuánta gente sigue a alguien: en varias redes se repite mucho público. */
export function audienciaDe(mundo: Mundo, id = mundo.protagonistaId): { total: number; anios: number } {
  if (id !== mundo.protagonistaId) { const c = mundo.datos.redes.creadores[id]; return { total: c?.seguidores ?? 0, anios: c ? mundo.anio - c.desde : 0 }; }
  const c = cuentasActivas(mundo), mayor = Math.max(0, ...c.map(reales)), todos = c.reduce((n, x) => n + reales(x), 0);
  return { total: Math.round(mayor + (todos - mayor) * 0.4), anios: c.length ? mundo.anio - Math.min(...c.map((x) => x.desde)) : 0 };
}
/** Lo que sube tu fama el día que verifican una cuenta, y lo que la sostiene cada año: la primera insignia y las demás. */
export const INSIGNIA = { alMomento: 6, primera: 4, otra: 2, tope: 10 };
export const famaInsignias = (mundo: Mundo, id: string): number => { const n = id === mundo.protagonistaId ? cuentasActivas(mundo).filter((c) => c.verificada).length : Number(verificadaEn(mundo, id)); return n ? Math.min(INSIGNIA.tope, INSIGNIA.primera + INSIGNIA.otra * (n - 1)) : 0; };
export const verificadaEn = (mundo: Mundo, id: string) => (id === mundo.protagonistaId ? cuentasActivas(mundo).some((c) => c.verificada) : !!mundo.datos.redes.creadores[id]?.verificada);

/** Con permiso de casa se empieza antes. */
export const edadParaRedes = (mundo: Mundo) => (mundo.datos.redes.permiso?.dado ? EDAD_REDES_PERMISO : EDAD_REDES);
/** Quién decide en casa. */
const enCasaDeciden = (mundo: Mundo) => protagonista(mundo).progenitores.filter((id) => !persona(mundo, id).fallecimiento);
export function motivoNoPedirRedes(mundo: Mundo): string | null {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), { permiso } = mundo.datos.redes;
  return yo.fallecimiento ? 'Esta vida ha terminado' : edad < EDAD_REDES_PERMISO ? `Podrás pedirlo a los ${EDAD_REDES_PERMISO} años` : edad >= EDAD_REDES || permiso?.dado ? 'Ya no te hace falta permiso'
    : teAfecta(mundo, 'internet') ? 'Aquí no hay acceso a internet' : enPrision(mundo) ? 'En el centro no puedes' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : permiso?.anio === mundo.anio ? 'Este año ya has preguntado en casa' : null;
}
/** Cuenta que se fíen de ti, que cumplas y lo unidos que estéis. */
export function probabilidadPermisoRedes(mundo: Mundo): number {
  const v = enCasaDeciden(mundo).map((id) => vinculoCon(mundo, id)).filter((x) => x !== undefined), fian = v.length ? v.reduce((n, x) => n + x.trato.confianza * 0.6 + x.cercania * 0.4 - x.trato.roce * 0.5, 0) / v.length : 55;
  return limitar(0.5 + (fian - 60) / 90 + (caracterDe(mundo, mundo.protagonistaId).atributos.disciplina - 45) / 160 + (edadDe(mundo, protagonista(mundo)) - EDAD_REDES_PERMISO) * 0.12, 0.08, 0.92);
}

export const eresCreador = (mundo: Mundo) => tuProfesion(mundo)?.id === 'creador';
const ritmo = (mundo: Mundo) => { const p = tuProfesion(mundo); return RITMO_REDES[p?.id !== 'creador' ? 'aficion' : soloRatos(mundo) ? 'ratos' : p.dedicacion]; };
export const requisitosPublicar = (mundo: Mundo, red: Red, formato: FormatoId): Requisitos => ({
  clave: `redes:${red}${formato === 'story' ? ':story' : ''}`, porAnio: ritmo(mundo), edad: [edadParaRedes(mundo), 130],
});
/** Si la propia red te paga por lo que publicas. */
export const cobra = (mundo: Mundo, c: Cuenta) => !!FICHAS_RED[c.red].cobra && c.monetiza !== false && faltaCobrar(mundo, c).length === 0;
/** Desde cuántos seguidores de verdad se interesan las marcas. */
export const SEGUIDORES_PROMO = 2000;
/** Si esta cuenta deja dinero, porque paga la red o porque pagan las marcas. */
export const daDinero = (mundo: Mundo, c: Cuenta) => cobra(mundo, c) || (edadDe(mundo, protagonista(mundo)) >= 18 && reales(c) >= SEGUIDORES_PROMO);
/** Lo que falta para que esta cuenta gane dinero. */
export function faltaCobrar(mundo: Mundo, c: Cuenta): string[] {
  const { cobra: x, publico } = FICHAS_RED[c.red], lista: string[] = [];
  if (!x) return lista;
  if (edadDe(mundo, protagonista(mundo)) < 18) lista.push('Tener 18 años');
  if (c.seguidores < x.seguidores) lista.push(`${mil(x.seguidores)} ${publico}`);
  if (c.total.publicaciones < x.publicaciones) lista.push(`${x.publicaciones} publicaciones`);
  if (x.vistas && c.total.vistas < x.vistas) lista.push(`${mil(x.vistas)} visualizaciones en total`);
  return lista;
}
/** Lo que falta para que estudien tu verificación. */
export function faltaVerificar(mundo: Mundo, c: Cuenta): string[] {
  const x = FICHAS_RED[c.red].verifica, lista: string[] = [];
  if (popularidadDe(mundo) < x.popularidad) lista.push('Que te conozca más gente');
  if (c.seguidores < x.seguidores) lista.push(`${mil(x.seguidores)} ${FICHAS_RED[c.red].publico}`);
  if (mundo.anio - c.desde < x.anios) lista.push(x.anios === 1 ? 'Un año de trayectoria' : `${x.anios} años de trayectoria`);
  if (c.total.publicaciones < x.publicaciones) lista.push(`${x.publicaciones} publicaciones`);
  if (reputacionDe(mundo) < 30) lista.push('Mejor reputación');
  if (c.renombrada === mundo.anio) lista.push('No haber cambiado de nombre este año');
  if (c.foto.que !== 'retrato') lista.push('Salir tú en la foto de perfil');
  return lista;
}
const VERIFICAR = (red: Red): Requisitos => ({ clave: `redes:verificar:${red}`, porAnio: 1 });
const MONETIZAR = (red: Red): Requisitos => ({ clave: `redes:monetizar:${red}`, porAnio: 1 });
export function motivoNoMonetizar(mundo: Mundo, red: Red): string | null {
  const c = cuentaDe(mundo, red);
  return !c || c.cerrada ? 'No tienes esta cuenta activa' : !FICHAS_RED[red].cobra ? 'Esta red no paga por publicar' : c.monetiza !== false ? 'Ya te la han aprobado' : faltaCobrar(mundo, c).length ? 'Todavía no cumples lo que piden' : motivoNoHacer(mundo, MONETIZAR(red));
}
/** Miran que la gente sea de verdad y que no haya líos. */
export const probabilidadMonetizar = (mundo: Mundo, c: Cuenta) => limitar(0.78 + (reputacionDe(mundo) - 50) / 200 - (c.falsos ? 0.2 + (c.falsos / Math.max(1, c.seguidores)) * 0.6 : 0) - c.publicaciones.slice(0, 8).filter((x) => x.polemica).length * 0.18, 0.05, 0.95);
export function motivoNoVerificar(mundo: Mundo, red: Red): string | null {
  const c = cuentaDe(mundo, red);
  return !c || c.cerrada ? 'No tienes esta cuenta activa' : c.verificada ? 'Ya está verificada' : motivoNoHacer(mundo, VERIFICAR(red));
}
export function motivoNoAbrir(mundo: Mundo, red: Red): string | null {
  const yo = protagonista(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) < edadParaRedes(mundo) ? `Podrás a los ${EDAD_REDES} años, o antes si te dan permiso en casa` : teAfecta(mundo, 'internet') ? 'Aquí no hay acceso a internet' : enPrision(mundo) ? 'En prisión no puedes' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : cuentaDe(mundo, red)?.baneada === mundo.anio ? 'Podrás abrir otra el año que viene' : cuentaDe(mundo, red) && !cuentaDe(mundo, red)!.baneada ? 'Ya tienes cuenta' : null;
}
const motivoCuenta = (mundo: Mundo, red: Red) => { const c = cuentaDe(mundo, red); return !c ? 'No tienes cuenta en esta red' : c.baneada ? 'Te han cerrado esta cuenta' : c.cerrada ? 'Has abandonado esta cuenta' : teAfecta(mundo, 'internet') ? 'Aquí no hay acceso a internet' : null; };
export const motivoNoPublicar = (mundo: Mundo, red: Red, formato: FormatoId) => motivoCuenta(mundo, red) ?? motivoNoHacer(mundo, requisitosPublicar(mundo, red, formato));

export interface Oferta { id: number; marca: string; tema: Tema; pago: number; /** Lo que haces tú y lo que vende no tienen nada que ver. */ choca: boolean }
/** Un número de 0 a 1 que siempre sale igual para la misma oferta. */
const fijo = (...n: number[]) => { const x = Math.sin(n.reduce((s, y) => (s * 31 + y) % 100_003, 17)) * 43_758.5453; return x - Math.floor(x); };
/** Las marcas que este año pagarían por salir en tu cuenta. Cuentan los seguidores de verdad, tu fama y lo que se dice de ti. */
export function ofertasDe(mundo: Mundo, c: Cuenta): Oferta[] {
  const gente = reales(c), f = FICHAS_RED[c.red], r = REDES.indexOf(c.red), tuyo = c.publicaciones.find((x) => !x.marca)?.tema;
  if (c.cerrada || gente < SEGUIDORES_PROMO || reputacionDe(mundo) < 15) return [];
  const cuantas = gente < 10_000 ? 1 : gente < 100_000 ? 2 : gente < 1_000_000 ? 3 : 4;
  return Array.from({ length: cuantas }, (_, id) => {
    const a = fijo(mundo.anio, r, id, c.desde), tema = id === 0 && tuyo ? tuyo : f.temas[Math.floor(fijo(mundo.anio, r, id, 7) * f.temas.length)]!, marcas = MARCAS_PROMO[tema];
    // Cuanta más gente, algo menos por cada persona.
    const base = f.promo * (gente / 1000) ** 0.93 * (0.75 + a * 0.6) * (1 + popularidadDe(mundo) / 150) * (0.8 + reputacionDe(mundo) / 250) * TEMAS[tema].valor;
    return { id, marca: marcas[Math.floor(fijo(mundo.anio, r, id, 3) * marcas.length)]!, tema, pago: Math.max(10, Math.round(aqui(mundo, Math.min(300_000, base)) / 5) * 5), choca: !!tuyo && tema !== tuyo && a > 0.35 };
  });
}
const reqPromo = (red: Red): Requisitos => ({ clave: `redes:promo:${red}`, porAnio: 4, edad: [18, 130] });
export const motivoNoPromo = (mundo: Mundo, red: Red, oferta: number) => motivoCuenta(mundo, red) ?? (cuentaDe(mundo, red)!.anio.promos?.includes(oferta) ? 'Ya la has hecho este año' : motivoNoHacer(mundo, reqPromo(red)));

const REQ_MODA: Requisitos = { clave: 'moda', energia: VER_MODA.energia, porAnio: 1 };
/** Lo que has averiguado este año de lo que se lleva. */
export const modaVista = (mundo: Mundo): Tema[] | null => { const { moda } = mundo.datos.redes; return moda?.anio === mundo.anio ? moda.temas : null; };
export function motivoNoModa(mundo: Mundo): string | null {
  return modaVista(mundo) ? 'Ya lo has mirado este año' : !mundo.datos.redes.tendencias.length ? 'Este año todavía no se sabe' : motivoNoHacer(mundo, REQ_MODA);
}

/** Cuánto gustas en una red por tu forma de ser: 1 es lo corriente. */
export function tiron(mundo: Mundo, red: Red): number {
  const { atributos: a, rasgos } = caracterDe(mundo, mundo.protagonistaId), { encaja } = FICHAS_RED[red];
  const n = rasgos.reduce((s, x) => s + (TIRON[x] ?? 0) + (encaja.includes(x) ? 0.14 : 0), 0) + (a.carisma - 50) * 0.018;
  return limitar(Math.exp(n), 0.35, 2.8);
}
export const describirTiron = (n: number) => (n >= 1.7 ? 'Encaja muchísimo' : n >= 1.2 ? 'Encaja bien' : n >= 0.85 ? 'Ni ayuda ni estorba' : n >= 0.6 ? 'Encaja poco' : 'Te cuesta mucho');
/** Los seguidores que tendría esta cuenta solo por lo famoso que ya eres, publiques o no. */
export function porFama(mundo: Mundo, c: Cuenta): number {
  const fama = popularidadDe(mundo);
  return c.cerrada || fama < 20 ? 0 : Math.round(10 ** (3 + fama * 0.043) * FICHAS_RED[c.red].famosos * tiron(mundo, c.red) ** 0.6);
}

export const costeBots = (mundo: Mundo, cantidad: number) => Math.max(1, Math.round(aqui(mundo, BOTS.find(([n]) => n === cantidad)![1])));
const reqBots = (mundo: Mundo, red: Red, cantidad: number): Requisitos => ({ clave: `redes:bots:${red}`, coste: costeBots(mundo, cantidad), porAnio: 3 });
export const motivoNoBots = (mundo: Mundo, red: Red, cantidad: number) => motivoCuenta(mundo, red) ?? motivoNoHacer(mundo, reqBots(mundo, red, cantidad));
/** Lo que se arriesga la cuenta al acabar el año si además compras `mas`. Canta más cuanto menos público de verdad tengas. */
export function riesgoBots(c: Cuenta, mas = 0): number {
  const n = (c.comprados ?? 0) + mas;
  return n ? limitar(0.04 + Math.log10(1 + n / (reales(c) + 200)) * 0.15, 0.04, 0.8) : 0;
}

/** Lo que sabes del tema, de 0 a 100. */
export function dominio(mundo: Mundo, tema: Tema): number {
  const t = TEMAS[tema];
  return limitar(Math.max(soltura(caracterDe(mundo, mundo.protagonistaId), t.habilidad), ...(t.aficiones ?? []).map((a) => nivelAficion(mundo, a) * 0.9)));
}
/** Lo bien que sale lo que haces, sin contar cómo tengas el día. */
export function calidad(mundo: Mundo, c: Cuenta, tema: Tema): number {
  const { atributos: a } = caracterDe(mundo, mundo.protagonistaId), p = tuProfesion(mundo), yo = mundo.protagonistaId;
  // Cada tema pide lo suyo: hacer reír, saber explicarse, estar en forma…
  const encaja = CUENTA_EN[tema].reduce((n, [q, peso]) => n + (q === 'humor' ? humorDe(mundo, yo) : q === 'apariencia' ? aparienciaDe(mundo, yo) : a[q]) * peso, 0);
  const suyas = c.publicaciones.filter((x) => x.tema === tema).length / Math.max(1, c.publicaciones.length);
  return limitar(dominio(mundo, tema) * 0.36 + encaja * 0.4 + a.creatividad * 0.05 + a.carisma * 0.12 + Math.min(12, Math.log2(1 + c.total.publicaciones) * 1.8)
    + (p?.id === 'creador' ? (soloRatos(mundo) || p.dedicacion === 'ratos' ? 2 : 6) : 0) + (c.publicaciones.length > 3 ? (suyas - 0.4) * 5 : 0));
}

/** Publica en una cuenta y devuelve cómo ha ido. Aquí está todo el cálculo de crecimiento e ingresos. */
function publicar(ctx: Contexto, c: Cuenta, formato: FormatoId, tema: Tema, titulo: string, junto?: { nombre: string; seguidores: number }, promo?: Oferta): Publicacion {
  const { mundo, azar } = ctx, red = FICHAS_RED[c.red], f = formatoDe(c.red, formato), yo = mundo.protagonistaId, cobraba = cobra(mundo, c), faltaba = !faltaCobrar(mundo, c).length, fama = popularidadDe(mundo);
  const q = limitar(calidad(mundo, c, tema) + azar.normal(9));
  // Publicar sobre lo que se lleva ayuda, y en TikTok más. Se puede preguntar qué temas son, pero no cuál tira más.
  const moda = (EMPUJE_MODA[mundo.datos.redes.tendencias.indexOf(tema)] ?? 1) * (c.red === 'tiktok' && mundo.datos.redes.tendencias.includes(tema) ? 1.15 : 1);
  const viral = f.viral > 0 && azar.ocurre(conSuerte(mundo, 0.013 * f.viral * (0.5 + q / 100) * Math.sqrt(moda), 0.004));
  const rodaje = 0.12 + 0.88 * Math.min(1, c.total.publicaciones / 24);
  let nuevas = (105 * Math.exp(q / 15) * rodaje * c.gancho * tiron(mundo, c.red) * (1 + fama / 35) * (c.verificada ? 1.1 : 1) + 0.5 * c.seguidores ** 0.86) * f.descubre * moda * lognormal(azar, c.red === 'tiktok' ? 0.95 : 0.65);
  if (viral) nuevas *= azar.entero(9, 45);
  // La publicidad se comparte menos.
  if (promo) nuevas *= 0.5;
  if (junto) nuevas += junto.seguidores * 0.16 * Math.min(1, f.descubre) * lognormal(azar, 0.4);
  const polemica = c.red === 'x' && tema === 'opinion' && azar.ocurre(0.09);
  if (polemica) nuevas = nuevas * 4 + 2000;
  const fieles = reales(c) * f.alcance * (0.6 + q / 125) * lognormal(azar, 0.35);
  const vistas = Math.max(3, Math.round(fieles + nuevas));
  // Cuanta más gente tienes, menos queda por llegar.
  const llegan = Math.round((nuevas * f.convence * (0.4 + q / 85)) / (1 + c.seguidores / 25_000_000));
  // Solo se va gente si algo sale mal, te metes en un jardín o cansas con la publicidad. Lo normal, como mucho, te deja como estabas.
  const seenfada = q < 28 || polemica || !!promo, irian = Math.round(c.seguidores * (azar.decimal() * 0.002 + (q < 28 ? 0.008 : 0) + (promo ? 0.002 + (promo.choca ? 0.01 : 0) + (c.anio.promos?.length ?? 0) * 0.003 : 0) + (polemica ? 0.03 : 0)));
  const sevan = seenfada ? irian : Math.min(irian, Math.floor(llegan * 0.6));
  const x: Publicacion = { anio: mundo.anio, formato, tema, titulo, vistas, gusta: Math.round(vistas * f.gusta * (0.5 + q / 100) * lognormal(azar, 0.2)), comenta: Math.round(vistas * f.comenta * (polemica ? 5 : 1) * lognormal(azar, 0.35)), llegan, sevan, ingresos: 0 };
  if (f.comparte) x.comparte = Math.round(vistas * f.comparte * lognormal(azar, 0.4));
  if (formato === 'directo') {
    x.media = Math.max(1, Math.round(vistas * (0.42 + azar.decimal() * 0.2)));
    if (cobraba) { x.pago = Math.round(vistas * 0.018 * lognormal(azar, 0.4)); c.pago += x.pago; }
  }
  if (cobraba) {
    // En los directos cuentan los espectadores de media y, sobre todo, la mitad de cada suscripción.
    const gana = ((x.media ?? vistas) / 1000) * f.pago * TEMAS[tema].valor * lognormal(azar, 0.15) + (formato === 'directo' ? c.pago * 2 : 0);
    x.ingresos = Math.round(aqui(mundo, gana));
  }
  if (promo) { x.marca = promo.marca; x.promo = promo.pago; x.ingresos += promo.pago; }
  if (viral) x.viral = true;
  if (polemica) x.polemica = true;
  if (junto) x.con = junto.nombre;
  c.seguidores = Math.max(0, c.seguidores + llegan - sevan);
  for (const y of [c.total, c.anio]) { y.publicaciones += 1; y.vistas += vistas; y.ingresos += x.ingresos; }
  c.ultima = mundo.anio;
  c.publicaciones = [x, ...c.publicaciones].slice(0, 8);
  if (x.ingresos) ctx.emitir('dinero.mueve', { concepto: 'Redes sociales', importe: x.ingresos });
  ctx.emitir('persona.aprende', { personaId: yo, atributos: { carisma: 0.12, creatividad: 0.12 }, habilidad: [TEMAS[tema].habilidad, 0.5]});
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: viral ? 5 : polemica ? -3 : q > 55 ? 0.6 : q < 28 ? -0.8 : 0.2 });
  if (viral) ctx.emitir('popularidad.cambia', { personaId: yo, puntos: limitar(Math.log10(vistas) - 4.5, 0, 3) * 2.5 });
  if (polemica) ctx.emitir('reputacion.cambia', { puntos: -3 });
  if (viral) ctx.emitir('diario.anotar', { texto: `Algo que has publicado en ${red.nombre} se ha hecho viral: ${mil(vistas)} ${formato === 'directo' ? 'personas a la vez' : 'visualizaciones'}. Has mirado el teléfono hasta que se ha apagado.`, importante: vistas > 100_000 });
  else if (polemica) ctx.emitir('diario.anotar', { texto: 'Una opinión tuya en X ha hecho enfadar a mucha gente a la vez. Dos bandos opuestos están de acuerdo en que te equivocas.' });
  else if (c.total.publicaciones === 1) ctx.emitir('diario.anotar', { texto: `Has publicado por primera vez en ${red.nombre}. ${vistas < 40 ? 'Lo ha visto tu familia, varias veces.' : `Lo han visto ${mil(vistas)} personas.`}`, menor: true });
  if (red.cobra && c.monetiza === false && !faltaba && !faltaCobrar(mundo, c).length) ctx.emitir('diario.anotar', { texto: `Tu cuenta de ${red.nombre} ya puede pedir la monetización.`, menor: true, tipo: 'dinero' });
  celebrar(ctx, c);
  return x;
}

const HITOS: [number, string][] = [[1_000, 'Te siguen mil personas'], [10_000, 'Te siguen diez mil personas'], [100_000, 'Te siguen cien mil personas'], [1_000_000, 'Te sigue un millón de personas'], [10_000_000, 'Te siguen diez millones de personas']];
function celebrar(ctx: Contexto, c: Cuenta) {
  const h = HITOS.findLast(([n]) => c.seguidores >= n);
  if (!h || h[0] <= c.hito) return;
  c.hito = h[0];
  ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad: h[0] >= 100_000 ? 6 : 2 });
  ctx.emitir('diario.anotar', { texto: `${h[1]} en ${FICHAS_RED[c.red].nombre}. ${h[0] >= 100_000 ? 'Has intentado imaginarlas todas juntas y has tenido que sentarte.' : 'Tu madre asegura que ella fue la primera.'}`, importante: h[0] >= 100_000 });
}

/**
 * Lo que cambia una cuenta al pasar el año, en proporción a la gente que tiene. Va en auge si publicas a menudo, gusta y venía creciendo;
 * decae si la descuidas, si aburre o si lleva muchos años.
 */
export function rumbo(mundo: Mundo, c: Cuenta): number {
  if (c.cerrada) return -0.18;
  // Al hacer la cuenta ya ha cambiado el año: quien publicó el año que termina está en 1.
  const parada = mundo.anio - c.ultima;
  if (parada > 1) return -Math.min(0.17, 0.05 + parada * 0.03);
  const venia = (c.seguidores - c.anio.empezo) / Math.max(50, c.anio.empezo), tema = c.publicaciones[0]?.tema ?? FICHAS_RED[c.red].temas[0]!;
  const gusta = (calidad(mundo, c, tema) - 42) / 260, constancia = Math.min(1, c.anio.publicaciones / 8) * 0.12 - 0.05;
  const tope = Math.max(0, Math.log10(c.seguidores + 1) - 5) * 0.03, vieja = Math.max(0, mundo.anio - c.desde - 8) * 0.008;
  const n = gusta + constancia + limitar(venia * 0.2, -0.1, 0.12) + limitar(Math.log(c.gancho) * 0.05, -0.05, 0.05) + limitar(Math.log(tiron(mundo, c.red)) * 0.1, -0.08, 0.08) - tope - vieja;
  // Una cuenta pequeña la va encontrando la gente que te conoce.
  return c.seguidores < 500 ? limitar(n, 0.15, 0.3) : limitar(n, -0.15, 0.3);
}

/** Alguien empieza a publicar. */
function estrenar({ mundo, azar }: Contexto, id: string, datos?: Disponible) {
  const tema = datos?.tema ?? azar.elegir(TEMAS_IDS), red = datos?.red ?? azar.elegir(REDES.filter((r) => r !== 'facebook' && FICHAS_RED[r].temas.includes(tema))), seguidores = datos?.seguidores ?? Math.round(300 * lognormal(azar, 1));
  mundo.datos.redes.creadores[id] = { red, tema, usuario: datos?.usuario ?? `${sinTildes(persona(mundo, id).nombre)}.${azar.entero(10, 99)}`, seguidores, antes: seguidores, desde: mundo.anio - (datos ? azar.entero(1, 6) : 0), gancho: azar.normal(0.32) };
}
function sortearDisponibles({ mundo, azar }: Contexto) {
  const mia = Math.max(1000, principal(mundo)?.seguidores ?? 0);
  mundo.datos.redes.disponibles = [0.4, 1.5, 7].map((escala) => {
    const tema = azar.elegir(TEMAS_IDS), red = azar.elegir(REDES.filter((r) => r !== 'facebook' && FICHAS_RED[r].temas.includes(tema)));
    return { red, tema, usuario: `${azar.elegir(APODOS[tema])}${azar.ocurre(0.4) ? azar.entero(2, 99) : ''}`, seguidores: Math.min(30_000_000, Math.round(mia * escala * lognormal(azar, 0.5))) };
  });
}

/** Creadores a los que conoces en persona. */
export const creadoresConocidos = (mundo: Mundo) => Object.keys(mundo.datos.redes.creadores).filter((id) => id !== mundo.protagonistaId && !!vinculoCon(mundo, id) && !persona(mundo, id).fallecimiento && !lejosDeTi(mundo, id));
const COLABORAR: Requisitos = { clave: 'redes:colaborar', porAnio: 3, edad: [EDAD_REDES_PERMISO, 130] };
const suFicha = (mundo: Mundo, con: string | number): Disponible | undefined => (typeof con === 'number' ? mundo.datos.redes.disponibles[con] : mundo.datos.redes.creadores[con]);
export const motivoNoColaborar = (mundo: Mundo, red: Red) => motivoCuenta(mundo, red) ?? (cuentaDe(mundo, red)!.total.publicaciones < 3 ? 'Antes publica algo tú: tres publicaciones como mínimo' : motivoNoHacer(mundo, COLABORAR));
/** Las opciones de que te digan que sí. */
export function probabilidadColaborar(mundo: Mundo, red: Red, con: string | number, tema: Tema): number {
  const c = cuentaDe(mundo, red), x = suFicha(mundo, con);
  if (!c || !x) return 0;
  const trato = typeof con === 'string' ? (vinculoCon(mundo, con)?.cercania ?? 0) / 170 : 0, suya = typeof con === 'string' ? popularidadDe(mundo, con) : 0;
  return limitar(0.42 + Math.log10((c.seguidores + 50) / (x.seguidores + 50)) * 0.3 + trato + (x.tema === tema ? 0.12 : 0) + (x.red === red ? 0.05 : 0) + (popularidadDe(mundo) - suya) / 220 + (reputacionDe(mundo) - 50) / 300, 0.03, 0.96);
}
/** Lo que pagaría hoy una marca por una campaña contigo. */
export const valorCampana = (mundo: Mundo) => { const { total } = audienciaDe(mundo); return aqui(mundo, Math.round(Math.min(400_000, 250 + total * 0.012 + popularidadDe(mundo) ** 2 * 4) / 10) * 10); };

function juntos(ctx: Contexto, c: Cuenta, id: string, tema: Tema, titulo: string) {
  const { mundo } = ctx, x = mundo.datos.redes.creadores[id]!, formato = FICHAS_RED[c.red].formatos.at(-1)!.id;
  const hecha = publicar(ctx, c, formato, tema, titulo, { nombre: persona(mundo, id).nombre, seguidores: x.seguidores });
  x.seguidores = Math.round(x.seguidores + c.seguidores * 0.01);
  ctx.emitir('vinculo.cambia', { personaId: id, cercania: 7 });
  ctx.emitir('popularidad.cambia', { personaId: mundo.protagonistaId, puntos: popularidadDe(mundo, id) > popularidadDe(mundo) + 10 ? 2 : 0.3 });
  ctx.emitir('diario.anotar', { texto: `Has publicado algo con {persona} en ${FICHAS_RED[c.red].nombre}: ${mil(hecha.vistas)} ${formato === 'directo' ? 'espectadores' : 'visualizaciones'} y ${mil(hecha.llegan)} seguidores nuevos${hecha.ingresos ? `. Has cobrado ${enMoneda(mundo, hecha.ingresos)}` : ''}.`, personas: [id], tipo: 'amistad' });
}
const tituloDe = (azar: Azar, tema: Tema, titulo?: string) => limpiar(titulo ?? '', 80) || azar.elegir(TEMAS[tema].titulos);
const nueva = (mundo: Mundo, azar: Azar, d: Pick<Cuenta, 'red' | 'usuario' | 'nombre' | 'foto'>): Cuenta => ({
  ...d, desde: mundo.anio, seguidores: 0, pago: 0, verificada: null, monetiza: false, ultima: mundo.anio, renombrada: null, gancho: Math.round(lognormal(azar, 0.55) * 100) / 100, hito: 0,
  total: { publicaciones: 0, vistas: 0, ingresos: 0 }, anio: { publicaciones: 0, vistas: 0, ingresos: 0, empezo: 0 }, historial: [], publicaciones: [],
});
const fotoValida = (f: FotoPerfil): FotoPerfil => ({ que: FOTOS_PERFIL.includes(f.que) ? f.que : 'retrato', color: COLORES_PERFIL[f.color] ? f.color : 0 });
const quitarVerificacion = (ctx: Contexto, c: Cuenta, porque: string) => {
  c.verificada = null;
  ctx.emitir('diario.anotar', { texto: `Has perdido la verificación de ${FICHAS_RED[c.red].nombre}: ${porque}.` });
};

export const redes: Sistema = {
  id: 'redes',

  iniciar: (ctx) => {
    ctx.mundo.datos.redes = { cuentas: [], creadores: {}, tendencias: [], disponibles: [] };
  },
  olvida: ({ mundo }, id) => void delete mundo.datos.redes.creadores[id],
  /** Si sigue con su vida, sigue también publicando. */
  despide({ mundo, azar }) {
    const yo = protagonista(mundo), c = principal(mundo);
    if (c && !yo.fallecimiento) mundo.datos.redes.creadores[yo.id] = { red: c.red, usuario: c.usuario, tema: azar.elegir(TEMAS_IDS), seguidores: c.seguidores, antes: c.seguidores, desde: c.desde, gancho: Math.log(Math.max(0.05, c.gancho)), ...(c.verificada && { verificada: true as const }) };
  },

  anual(ctx) {
    const { mundo, azar } = ctx, d = mundo.datos.redes, yo = protagonista(mundo);
    d.tendencias = [];
    while (d.tendencias.length < 3) { const t = azar.elegir(TEMAS_IDS); if (!d.tendencias.includes(t)) d.tendencias.push(t); }
    // Los demás: unos crecen, otros se estancan y otros lo dejan.
    for (const [id, c] of Object.entries(d.creadores)) {
      const p = mundo.personas[id];
      if (!p || p.fallecimiento) { delete d.creadores[id]; continue; }
      const anios = mundo.anio - c.desde;
      c.antes = c.seguidores;
      c.seguidores = Math.min(40_000_000, Math.max(20, Math.round(c.seguidores * Math.exp(c.gancho + 0.34 - anios * 0.045 - Math.max(0, Math.log10(c.seguidores + 1) - 4.5) * 0.14 + azar.normal(0.4)))));
      if (!c.verificada && popularidadDe(mundo, id) >= 48 && azar.ocurre(0.3)) c.verificada = true;
      if (edadDe(mundo, p) > 75 || (c.seguidores < 1500 && anios > 3 && azar.ocurre(0.25))) delete d.creadores[id];
    }
    if (yo.fallecimiento) return;
    for (const id of Object.keys(mundo.datos.vinculos.con)) {
      const p = persona(mundo, id), edad = edadDe(mundo, p);
      if (!d.creadores[id] && !p.fallecimiento && edad >= EDAD_REDES && edad <= 45 && azar.ocurre(0.005 * (caracterDe(mundo, id).atributos.carisma / 50))) estrenar(ctx, id);
    }
    if (edadDe(mundo, yo) >= EDAD_REDES - 1) sortearDisponibles(ctx);

    let famosos = 0;
    for (const c of d.cuentas) {
      const parada = mundo.anio - c.ultima, antes = c.seguidores, r = rumbo(mundo, c), gente = reales(c);
      // A quien es famoso lo siguen aunque no publique, y mientras lo sea no se le va la gente.
      const otra = Math.max(0, ...d.cuentas.filter((x) => x !== c && !x.cerrada).map(reales)) * ESTRENO.hasta * limitar(tiron(mundo, c.red), 0.5, 1.4);
      const faltan = Math.max(0, Math.max(porFama(mundo, c), parada > 1 ? 0 : otra) - gente), llegan = Math.round(faltan * ESTRENO.cadaAnio * (parada > 1 ? 0.6 : 1) * lognormal(azar, 0.2));
      if (llegan > 0) famosos += llegan;
      // Nunca se queda clavada: aunque sea por poco, sube o baja. Los falsos no traen a nadie y se van borrando.
      const solo = Math.round(gente * limitar(r + azar.normal(0.03), r < 0 ? -0.25 : 0, r < 0 ? 0 : 0.35)) || Math.sign(r), cambio = llegan > 0 ? Math.max(0, solo) + llegan : solo;
      if (c.falsos) c.falsos = Math.round(c.falsos * 0.9);
      c.seguidores = Math.max(0, gente + cambio) + (c.falsos ?? 0);
      c.vaiven = c.seguidores - antes;
      c.pago = Math.round(c.pago * (parada > 1 ? 0.2 : 0.72));
      const { empezo: _, promos: __, ...suma } = c.anio;
      c.historial = [...c.historial, { anio: mundo.anio - 1, seguidores: c.seguidores, ...suma }].slice(-20);
      c.anio = { publicaciones: 0, vistas: 0, ingresos: 0, empezo: c.seguidores };
      if (!c.cerrada) celebrar(ctx, c);
      if (parada === 2 && !c.cerrada && antes >= 5000 && c.seguidores < antes) ctx.emitir('diario.anotar', { texto: `Llevas más de un año sin publicar en ${FICHAS_RED[c.red].nombre} y se han ido ${mil(antes - c.seguidores)} seguidores. Alguien ha preguntado si estabas bien.`, menor: true });
      const pillan = c.comprados && azar.ocurre(riesgoBots(c));
      delete c.comprados;
      if (pillan) {
        const eran = c.seguidores;
        Object.assign(c, { cerrada: true, baneada: mundo.anio, seguidores: 0, pago: 0, verificada: null });
        delete c.falsos;
        ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: -6 });
        if (eran >= 10_000) ctx.emitir('reputacion.cambia', { puntos: -3 });
        ctx.emitir('diario.anotar', { texto: `${FICHAS_RED[c.red].nombre} ha descubierto que comprabas seguidores y te ha cerrado la cuenta. Has perdido los ${mil(eran)}, los de verdad y los otros.`, importante: true });
        continue;
      }
      if (!c.verificada) continue;
      if (parada > 4) quitarVerificacion(ctx, c, 'llevabas años sin publicar');
      else if (reputacionDe(mundo) < 20 && azar.ocurre(0.5)) quitarVerificacion(ctx, c, 'no querían su insignia cerca de tanto escándalo');
      else if (popularidadDe(mundo) < FICHAS_RED[c.red].verifica.popularidad * 0.45) quitarVerificacion(ctx, c, 'han revisado las cuentas y la tuya ya no les suena');
    }
    if (famosos >= 1000) ctx.emitir('diario.anotar', { texto: `Tu fama ha llegado a las redes: ${mil(famosos)} personas te han empezado a seguir sin que publicaras nada.`, importante: famosos >= 1_000_000 });
  },

  /** Quien hereda la partida conserva su cuenta si ya publicaba; las de quien ha muerto se cierran. */
  continua({ mundo, azar }) {
    const d = mundo.datos.redes, yo = protagonista(mundo), suya = d.creadores[yo.id];
    d.cuentas = [];
    delete d.creadores[yo.id];
    if (!suya) return;
    const c = nueva(mundo, azar, { red: suya.red, usuario: suya.usuario, nombre: yo.nombre, foto: { que: 'retrato', color: 0 } }), publicaciones = Math.min(60, 5 + (mundo.anio - suya.desde) * 6);
    d.cuentas.push(Object.assign(c, { desde: suya.desde, seguidores: suya.seguidores, verificada: suya.verificada ? mundo.anio : null, gancho: Math.exp(suya.gancho), hito: HITOS.findLast(([n]) => suya.seguidores >= n)?.[0] ?? 0, total: { publicaciones, vistas: publicaciones * suya.seguidores, ingresos: 0 }, anio: { ...c.anio, empezo: suya.antes } }));
  },

  escucha: {
    'redes.permiso'(ctx) {
      const { mundo, azar } = ctx, motivo = motivoNoPedirRedes(mundo), yo = mundo.protagonistaId, deciden = enCasaDeciden(mundo);
      if (motivo) throw new Error(motivo);
      const dado = azar.ocurre(probabilidadPermisoRedes(mundo));
      mundo.datos.redes.permiso = { anio: mundo.anio, dado };
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: dado ? 4 : -2 });
      ctx.emitir('diario.anotar', { personas: deciden, tipo: 'familia', texto: dado ? azar.elegir(['Has pedido permiso en casa para tener redes sociales y te han dicho que sí. A cambio, el móvil duerme en la cocina.', 'En casa te dejan tener redes sociales. Tu primer seguidor va a ser de la familia, y va a comentarlo todo.']) : azar.elegir(['Has pedido permiso en casa para tener redes sociales. Te han dicho que no, y que ya lo hablaréis el año que viene.', 'En casa no te dejan tener redes sociales todavía. «Pero si toda la clase tiene» no ha funcionado.']) });
    },
    'redes.abrir'(ctx, { red, usuario, nombre, foto }) {
      const { mundo, azar } = ctx, motivo = motivoNoAbrir(mundo, red) ?? motivoUsuario(usuario);
      if (motivo) throw new Error(motivo);
      const c = nueva(mundo, azar, { red, usuario, nombre: limpiar(nombre, 30) || nombreCompleto(protagonista(mundo)), foto: fotoValida(foto) });
      // Quien ya es famoso no empieza de cero; el resto, con la familia y los amigos.
      // La gente que ya te sigue en otra red se viene en cuanto lo anuncias.
      const mejor = Math.max(0, ...cuentasActivas(mundo).map(reales)), gancho = limitar(tiron(mundo, red), 0.7, 1.4) * (0.75 + azar.decimal() * 0.5);
      c.seguidores = azar.entero(4, 40) + Math.round(Math.max(mejor * ESTRENO.deOtra, porFama(mundo, c) * ESTRENO.porFama) * gancho);
      c.anio.empezo = c.seguidores;
      // La que te cerraron deja sitio a la nueva.
      mundo.datos.redes.cuentas = [...mundo.datos.redes.cuentas.filter((x) => x.red !== red), c];
      if (!mundo.datos.redes.disponibles.length) sortearDisponibles(ctx);
      ctx.emitir('diario.anotar', { texto: `Te has abierto una cuenta en ${FICHAS_RED[red].nombre}: @${usuario}.${c.seguidores >= 1000 ? ` Empiezas con ${mil(c.seguidores)} ${FICHAS_RED[red].publico}: ${mejor * ESTRENO.deOtra > porFama(mundo, c) * ESTRENO.porFama ? 'los primeros de tu público han venido detrás, y el resto se irá enterando' : 'tu nombre ya suena'}.` : ''}`, menor: c.seguidores < 10_000 });
    },
    'redes.editar'(ctx, { red, usuario, nombre, foto }) {
      const { mundo } = ctx, c = cuentaDe(mundo, red);
      if (!c) throw new Error('No tienes cuenta en esta red');
      if (usuario !== undefined && usuario !== c.usuario) {
        const motivo = motivoUsuario(usuario);
        if (motivo) throw new Error(motivo);
        c.usuario = usuario;
        c.renombrada = mundo.anio;
        // La insignia certifica un nombre: con otro, hay que volver a pedirla.
        if (c.verificada) quitarVerificacion(ctx, c, 'al cambiar de nombre hay que volver a pedirla');
      }
      if (nombre !== undefined) c.nombre = limpiar(nombre, 30) || c.nombre;
      if (foto) c.foto = fotoValida(foto);
    },
    'redes.abandonar'(ctx, { red }) {
      const c = cuentaDe(ctx.mundo, red);
      if (!c || c.cerrada) throw new Error('No tienes esta cuenta activa');
      c.cerrada = true;
      ctx.emitir('diario.anotar', { texto: `Has abandonado tu cuenta de ${FICHAS_RED[red].nombre}. Has mirado el teléfono cuatro veces en la primera hora.`, menor: c.seguidores < 10_000 });
    },
    'redes.volver'(ctx, { red }) {
      const c = cuentaDe(ctx.mundo, red);
      if (!c?.cerrada || c.baneada) throw new Error('No has abandonado esta cuenta');
      delete c.cerrada;
      ctx.emitir('diario.anotar', { texto: `Has vuelto a ${FICHAS_RED[red].nombre}. ${c.seguidores > 1000 ? `Quedaban ${mil(c.seguidores)} seguidores esperando.` : 'Casi nadie se había dado cuenta de que faltabas.'}`, menor: true });
    },
    'redes.bots'(ctx, { red, cantidad }) {
      const { mundo } = ctx;
      if (!BOTS.some(([n]) => n === cantidad)) throw new Error('Esa cantidad no se vende');
      const motivo = motivoNoBots(mundo, red, cantidad), c = cuentaDe(mundo, red)!;
      if (motivo) throw new Error(motivo);
      hacer(ctx, reqBots(mundo, red, cantidad));
      ctx.emitir('dinero.mueve', { concepto: 'Redes sociales', importe: -costeBots(mundo, cantidad) });
      c.seguidores += cantidad;
      c.falsos = (c.falsos ?? 0) + cantidad;
      c.comprados = (c.comprados ?? 0) + cantidad;
      // Un número redondo comprado no se celebra.
      c.hito = Math.max(c.hito, HITOS.findLast(([n]) => c.seguidores >= n)?.[0] ?? 0);
      ctx.emitir('diario.anotar', { texto: `Has comprado ${mil(cantidad)} ${FICHAS_RED[red].publico} falsos en ${FICHAS_RED[red].nombre}. Casi todos se llaman como una matrícula.`, menor: cantidad < 50_000 });
    },
    'redes.moda'(ctx) {
      const { mundo, azar } = ctx, d = mundo.datos.redes, motivo = motivoNoModa(mundo);
      if (motivo) throw new Error(motivo);
      hacer(ctx, REQ_MODA);
      // Se cuentan desordenados: así no se sabe cuál es el más fuerte.
      const quedan = [...d.tendencias], temas: Tema[] = [];
      while (quedan.length) temas.push(...quedan.splice(azar.entero(0, quedan.length - 1), 1));
      d.moda = { anio: mundo.anio, temas };
    },
    'redes.publicar'(ctx, { red, formato, tema, titulo }) {
      const { mundo, azar } = ctx, motivo = motivoNoPublicar(mundo, red, formato);
      if (motivo) throw new Error(motivo);
      if (!FICHAS_RED[red].temas.includes(tema)) throw new Error('Ese tema no está en esta red');
      hacer(ctx, requisitosPublicar(mundo, red, formato));
      publicar(ctx, cuentaDe(mundo, red)!, formato, tema, tituloDe(azar, tema, titulo));
      ctx.emitir('actividad.hecha', { clave: `redes:${red}`, momentos: ['redes'] });
    },
    'redes.promo'(ctx, { red, oferta }) {
      const { mundo, azar } = ctx, motivo = motivoNoPromo(mundo, red, oferta), c = cuentaDe(mundo, red)!;
      if (motivo) throw new Error(motivo);
      const x = ofertasDe(mundo, c).find((o) => o.id === oferta);
      if (!x) throw new Error('Esa marca ya no está interesada');
      hacer(ctx, reqPromo(red));
      publicar(ctx, c, FICHAS_RED[red].formatos.at(-1)!.id, x.tema, tituloDe(azar, x.tema), undefined, x);
      c.anio.promos = [...(c.anio.promos ?? []), oferta];
      ctx.emitir('diario.anotar', { texto: `Has hecho una promoción de ${x.marca} en ${FICHAS_RED[red].nombre} y has cobrado ${enMoneda(mundo, x.pago)}.${x.choca ? ' Tu público ha tardado en entender qué tenía que ver contigo.' : ''}`, menor: true });
      ctx.emitir('actividad.hecha', { clave: `redes:${red}`, momentos: ['redes'] });
    },
    'redes.verificar'(ctx, { red }) {
      const { mundo, azar } = ctx, motivo = motivoNoVerificar(mundo, red), c = cuentaDe(mundo, red)!, f = FICHAS_RED[red];
      if (motivo) throw new Error(motivo);
      hacer(ctx, VERIFICAR(red));
      const si = !faltaVerificar(mundo, c).length && azar.ocurre(conSuerte(mundo, limitar(0.4 + (popularidadDe(mundo) - f.verifica.popularidad) / 70 + (reputacionDe(mundo) - 50) / 250, 0.1, 0.9)));
      if (si) {
        c.verificada = mundo.anio;
        if (!c.insignia) { c.insignia = true; ctx.emitir('popularidad.cambia', { personaId: mundo.protagonistaId, puntos: INSIGNIA.alMomento }); }
      }
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: si ? 6 : -2 });
      ctx.emitir('diario.anotar', { texto: si ? `${f.nombre} ha verificado tu cuenta. Es una insignia minúscula y la has mirado con lupa.` : `Ups, no se puede verificar tu cuenta de ${f.nombre}. No dicen por qué.`, importante: si });
    },
    'redes.monetizar'(ctx, { red }) {
      const { mundo, azar } = ctx, motivo = motivoNoMonetizar(mundo, red), c = cuentaDe(mundo, red)!, f = FICHAS_RED[red];
      if (motivo) throw new Error(motivo);
      hacer(ctx, MONETIZAR(red));
      const si = azar.ocurre(probabilidadMonetizar(mundo, c)), lio = c.falsos ? 'Dicen que parte de tu público no es real.' : c.publicaciones.slice(0, 8).some((x) => x.polemica) ? 'Dicen que has publicado cosas que no gustan a los anunciantes.' : 'Dicen que tu contenido todavía no es lo bastante propio.';
      if (si) c.monetiza = true;
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: si ? 6 : -2 });
      ctx.emitir('diario.anotar', { texto: si ? `${f.nombre} ha aceptado tu monetización. A partir de ahora, lo que publiques se paga.` : `${f.nombre} ha rechazado tu monetización. ${lio} Podrás volver a pedirla el año que viene.`, importante: si, tipo: 'dinero' });
    },
    'redes.colaborar'(ctx, { red, con, tema, titulo }) {
      const { mundo, azar } = ctx, motivo = motivoNoColaborar(mundo, red), x = suFicha(mundo, con), c = cuentaDe(mundo, red)!;
      if (motivo) throw new Error(motivo);
      if (!x || (typeof con === 'string' && !creadoresConocidos(mundo).includes(con))) throw new Error('Esa persona no está disponible');
      if (!FICHAS_RED[red].temas.includes(tema)) throw new Error('Ese tema no está en esta red');
      const acepta = azar.ocurre(conSuerte(mundo, probabilidadColaborar(mundo, red, con, tema)));
      hacer(ctx, COLABORAR);
      if (!acepta) {
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -1 });
        return ctx.emitir('diario.anotar', typeof con === 'string' ? { texto: 'Le has propuesto a {persona} hacer algo juntos y ahora no puede. Lo ha dicho con dos emoticonos.', personas: [con], tipo: 'amistad', menor: true } : { texto: `Has propuesto una colaboración a @${x.usuario}. Te ha dejado en visto con mucha educación.`, menor: true });
      }
      let id = con as string;
      if (typeof con === 'number') {
        mundo.datos.redes.disponibles.splice(con, 1);
        id = presentar(ctx, 34).id;
        mundo.datos.redes.creadores[id] ?? estrenar(ctx, id, x);
      }
      juntos(ctx, c, id, tema, tituloDe(azar, tema, titulo));
      ctx.emitir('actividad.hecha', { clave: 'redes:colaborar', momentos: ['redes'], personaId: id });
    },
    'redes.junta'(ctx, { personaId }) {
      const { mundo, azar } = ctx, c = principal(mundo);
      if (!c) return;
      if (!mundo.datos.redes.creadores[personaId]) estrenar(ctx, personaId, { red: c.red, tema: c.publicaciones[0]?.tema ?? 'entretenimiento', usuario: `${sinTildes(persona(mundo, personaId).nombre)}.${azar.entero(10, 99)}`, seguidores: Math.round((c.seguidores + 800) * (0.6 + azar.decimal() * 3)) });
      const suyo = mundo.datos.redes.creadores[personaId]!.tema, tema = FICHAS_RED[c.red].temas.includes(suyo) ? suyo : FICHAS_RED[c.red].temas[0]!;
      juntos(ctx, c, personaId, tema, tituloDe(azar, tema));
    },
    'redes.sacudida'(ctx, { seguidores, campana }) {
      const { mundo } = ctx, c = principal(mundo);
      if (!c) return;
      if (seguidores) { c.seguidores = Math.max(0, Math.round(c.seguidores * (1 + seguidores) + (seguidores > 0 ? 300 * seguidores : 0))); celebrar(ctx, c); }
      if (campana && edadDe(mundo, protagonista(mundo)) >= 18) {
        const importe = Math.round(valorCampana(mundo) * campana);
        c.total.ingresos += importe; c.anio.ingresos += importe;
        ctx.emitir('dinero.mueve', { concepto: 'Redes sociales', importe });
      }
    },
  },
};
