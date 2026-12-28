/**
 * El mundo del deporte: clubes, plantillas, ligas, torneos, rankings y premios. Sigue su curso te dediques o no a competir.
 * Usa su propio azar, guardado en sus datos, para no alterar el del resto de la vida.
 * Lo guardado no se copia entero en cada acción: antes de cambiar un club, una liga o una lista hay que sustituirlos (ver `copia`).
 */
import { CLUBES, type FichaClub, type LigaReal } from '../datos/deportes/clubes';
import { CHAMPIONS, CHAMPIONS_2026, COPAS, DESCENSOS, GRAND_SLAMS, INVITADOS, LIGAS, PAIS_INVITADO, PESOS_UFC, PLAZAS_CHAMPIONS, PUNTOS_TENIS } from '../datos/deportes/competiciones';
import { BOXEO_ORGANIZACIONES, DEPORTES, deportePorId, NIVEL_PAIS, NOMBRES_CLUB, PESOS_BOXEO, type DeporteId, type FichaDeporte } from '../datos/deportes/deportes';
import { nombrePremio, type PremioId } from '../datos/deportes/premios';
import { nombresDe } from '../datos/lugares/culturas';
import { paisPorId, PAISES } from '../datos/paises';
import { Azar } from '../motor/azar';
import { nombreCompleto, protagonista } from '../motor/consultas';
import { copiar } from '../motor/motor';
import type { Ganador } from './seleccion';
import type { Mundo, Sexo, Sistema } from '../motor/tipos';
import { culturaPrincipal, sortearApellidos, sortearNombre } from './nombres';
import { limitar } from './salud';

/** Quien juega en un equipo. `n` nombre, `p` posición, `v` nivel, `a` año de nacimiento, `id` si es alguien de tu entorno. */
export interface Jugador { n: string; p: number; v: number; a: number; id?: string }
export interface Club {
  id: string; nombre: string; ciudad: string; ciudadId: string | null; paisId: string; colores: [string, string]; deporte: DeporteId;
  /** Lo que se espera de él, de 0 a 100. */
  rep: number;
  /** Buena o mala racha de fondo, de -5 a 5. */
  forma: number;
  dt: { n: string; v: number; desde: number; id?: string };
  /** Vacía en los clubes de los que solo se siguen los resultados. */
  plantilla: Jugador[];
  historial: { anio: number; liga: string; puesto: number }[];
  titulos: Record<string, number>;
}
export interface Fila { id: string; j: number; g: number; e: number; p: number; gf: number; gc: number; pts: number; u: string }
export type Lider = { n: string; club: string; valor: number; tu?: true };
export interface Liga {
  id: string; deporte: DeporteId; paisId: string; nivel: 1 | 2 | 3; nombre: string; anio: number; equipos: string[];
  tabla: Fila[]; lideres: Lider[][]; campeon: string | null; campeones: { anio: number; id: string }[]; cerrada: boolean;
}
export interface Copa { nombre: string; anio: number; campeon: string | null; final: [string, string] | null; tabla?: Fila[]; fases: Record<string, string> }
/** Un competidor individual. `s`: lo que gana o pierde en dura, tierra y hierba. */
export interface Rival { id: string; n: string; pais: string; a: number; v: number; pts: number; tit: number; s?: [number, number, number]; g?: number; d?: number; e?: number }
export interface Circuito { deporte: DeporteId; lista: Rival[]; torneos: { nombre: string; campeon: string; final?: string; superficie?: string }[] }
export interface Division { id: string; deporte: 'boxeo' | 'mma'; peso: string; kilos: number; lista: Rival[]; campeones: Record<string, string> }
export interface Premio { anio: number; deporte: DeporteId; /** El de su criterio; sin él, uno de una partida antigua. */ id?: PremioId; nombre: string; quien: string; club?: string; tu?: true }

/** Un encuentro tuyo que se queda sin jugar hasta que decides cómo lo afrontas. */
export interface Encuentro {
  tipo: 'liga' | 'final' | 'torneo' | 'prueba' | 'combate';
  comp: string; nombre: string; rival: string; rivalNombre: string; rivalNivel: number; casa: boolean;
  motivo: string; objetivo: string; jornada?: number; puesto?: number; puestoRival?: number; racha?: string; rachaRival?: string;
  ronda?: number; superficie?: number; titulo?: string;
  /** Cómo está la clasificación cerca de ti cuando llega este partido. */
  corte?: { id: string; n: number; pts: number; u: string }[];
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    deportes: {
      azar: number; anio: number; sexo: Sexo;
      clubes: Record<string, Club>; ligas: Record<string, Liga>; copas: Record<string, Copa>;
      circuitos: Record<string, Circuito>; divisiones: Record<string, Division>;
      /** Quiénes juegan la próxima edición de cada torneo europeo. */
      europa: { champions: string[]; europa: string[] };
      premios: Premio[];
      /** Quién ha ganado los últimos torneos de selecciones. */
      selecciones?: Ganador[];
      /** Los traspasos más sonados del último verano. */
      fichajes?: { n: string; de: string; a: string; v: number }[];
      /** Lo que has jugado este año y lo que te queda por decidir. */
      tuyos: { jugados: Resultado[]; pendientes: Encuentro[]; dt?: string };
    };
  }
  interface Eventos {
    /** Ya no queda ningún encuentro por decidir: se cierran clasificaciones y premios. */
    'deportes.cierra': Record<string, never>;
    'deportes.cerrado': Record<string, never>;
    /** Hay un encuentro tuyo por decidir. */
    'deportes.encuentro': Record<string, never>;
  }
}
export interface Resultado { comp: string; rival: string; casa: boolean; gf: number; gc: number; clave?: true }

const datos = (mundo: Mundo) => mundo.datos.deportes;
export const TU = 'tu';
const dado = (mundo: Mundo) => new Azar(datos(mundo));
/** Sumar cero evita el «menos cero», que al guardar se pierde. */
const dec = (n: number) => Math.round(n * 10) / 10 + 0;

// ───────── Nombres ─────────
const CANTERAS: Record<string, string[]> = {
  futbol: ['es', 'gb', 'fr', 'de', 'it', 'br', 'ar', 'pt', 'nl', 'ma', 'sn', 'ng', 'uy', 'be', 'hr'], baloncesto: ['us', 'us', 'us', 'us', 'fr', 'es', 'rs', 'ca', 'au', 'de'],
  tenis: ['es', 'it', 'us', 'fr', 'rs', 'ar', 'de', 'gb', 'au', 'pl', 'cz', 'ca', 'jp', 'gr'], boxeo: ['mx', 'us', 'gb', 'jp', 'ua', 'cu', 'ph', 'es', 'ar'], mma: ['us', 'br', 'ru', 'mx', 'gb', 'es', 'ie', 'ng', 'au', 'cn', 'ge'],
  otros: ['es', 'us', 'fr', 'it', 'de', 'gb', 'nl', 'au', 'jp', 'br', 'be', 'no', 'ch', 'at', 'ca'],
};
const listas = new Map<string, string[]>();
function nombreDe(az: Azar, paisId: string, sexo: Sexo, nacido: number): string {
  const cultura = culturaPrincipal(paisId), tramo = Math.floor(nacido / 15), clave = `${cultura}${sexo}${tramo}`;
  let lista = listas.get(clave);
  if (!lista) listas.set(clave, lista = nombresDe(cultura, sexo, tramo * 15 + 7));
  return `${sortearNombre(az, lista)} ${sortearApellidos(az, cultura, sexo)}`;
}
const origen = (az: Azar, deporte: DeporteId, casa?: string) => (casa && az.ocurre(0.6) ? casa : az.elegir(CANTERAS[deporte] ?? CANTERAS.otros!));

// ───────── Clubes ─────────
const plazas = (f: FichaDeporte) => f.posiciones!;
function crearJugador(az: Azar, f: FichaDeporte, club: Pick<Club, 'paisId' | 'rep'>, p: number, anio: number, sexo: Sexo, joven = false): Jugador {
  const edad = joven ? az.entero(18, 21) : az.entero(19, 33), a = anio - edad;
  return { n: nombreDe(az, origen(az, f.id, club.paisId), sexo, a), p, a, v: Math.round(limitar(club.rep + az.normal(4.5) - (joven ? 6 : 0), 12, 98)) };
}
function llenar(az: Azar, club: Club, anio: number, sexo: Sexo): Club {
  const f = deportePorId(club.deporte);
  return { ...club, plantilla: plazas(f).flatMap((x, p) => Array.from({ length: x.titulares + x.suplentes }, (_, i) => { const j = crearJugador(az, f, club, p, anio, sexo); return i < x.titulares ? j : { ...j, v: Math.max(10, j.v - 6) }; })) };
}
const ciudadEn = (paises: string[], nombre: string) => { for (const p of paises) { const c = PAISES.find((x) => x.id === p)?.ciudades.find((x) => x.nombre === nombre); if (c) return c; } return null; };
const DE_LIGA: Record<LigaReal, string[]> = { laliga: ['es'], premier: ['gb'], seriea: ['it'], bundesliga: ['de'], ligue1: ['fr', 'mc'], saudi: ['sa'], argentina: ['ar'], brasileirao: ['br'], nba: ['us', 'ca'] };
const entrenadorNuevo = (az: Azar, paisId: string, rep: number, anio: number, sexo: Sexo) => ({ n: nombreDe(az, az.ocurre(0.6) ? paisId : az.elegir(CANTERAS.otros!), az.ocurre(0.85) ? 'hombre' : sexo, anio - 50), v: Math.round(limitar(rep + az.normal(8), 10, 97)), desde: anio });
function clubReal(az: Azar, x: FichaClub, liga: LigaReal, anio: number, sexo: Sexo): Club {
  const c = ciudadEn(DE_LIGA[liga], x.ciudad), paisId = c?.paisId ?? DE_LIGA[liga][0]!, deporte = liga === 'nba' ? 'baloncesto' as const : 'futbol' as const;
  return llenar(az, { id: x.id, nombre: x.nombre, ciudad: x.ciudad, ciudadId: c?.id ?? null, paisId, colores: x.colores, deporte, rep: x.nivel, forma: 0, dt: { ...entrenadorNuevo(az, paisId, x.nivel, anio, sexo), desde: anio - az.entero(0, 4) }, plantilla: [], historial: [], titulos: {} }, anio, sexo);
}

export const clubPorId = (mundo: Mundo, id: string): Club => datos(mundo).clubes[id]!;
export const hayClub = (mundo: Mundo, id: string) => !!datos(mundo).clubes[id];
/** Una copia que ya se puede cambiar. */
export const tocarClub = (mundo: Mundo, id: string): Club => (datos(mundo).clubes[id] = copiar(datos(mundo).clubes[id]!));
/** Lo mismo sin copiar jugador a jugador, para cuando se sustituyen enteros. */
const sustituir = (mundo: Mundo, id: string): Club => { const c = datos(mundo).clubes[id]!; return (datos(mundo).clubes[id] = { ...c, dt: { ...c.dt }, plantilla: [...c.plantilla], historial: [...c.historial], titulos: { ...c.titulos } }); };
const tocarLiga = (mundo: Mundo, id: string): Liga => (datos(mundo).ligas[id] = copiar(datos(mundo).ligas[id]!));

/** El país de un club. Los invitados a Europa no tienen liga propia, y su país sale de su ciudad. */
export const paisDeClub = (c: Club): string => c.paisId || PAIS_INVITADO[c.ciudad]!;

/** El mejor equipo posible: por cada puesto, los que más nivel tienen. */
export function alineacion(club: Club): Jugador[] {
  const sitios = plazas(deportePorId(club.deporte)), once: Jugador[][] = sitios.map(() => []);
  for (const j of [...club.plantilla].sort((x, y) => y.v - x.v)) if (once[j.p]!.length < sitios[j.p]!.titulares) once[j.p]!.push(j);
  return once.flat();
}
const media = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0);
/** De 0 a 100: plantilla, banquillo, entrenador y forma. */
export function fuerzaDe(club: Club): number {
  if (!club.plantilla.length) return dec(limitar(club.rep + club.forma, 5, 99));
  const once = alineacion(club), resto = club.plantilla.filter((j) => !once.includes(j));
  return dec(limitar(media(once.map((j) => j.v)) * 0.78 + (media(resto.map((j) => j.v)) + 6) * 0.1 + club.dt.v * 0.12 + club.forma, 5, 99));
}
/** La misma cuenta, recordada mientras el club no cambie: en copas y torneos se pide cientos de veces. */
const recordadas = new WeakMap<Club, number>();
function fuerzaRapida(club: Club): number {
  let v = recordadas.get(club);
  if (v === undefined) recordadas.set(club, v = fuerzaDe(club));
  return v;
}
/** Cuánto juegas: entre los titulares, a ratos o casi nunca. `extra` es lo que confía en ti el entrenador. */
export function minutosDe(club: Club, extra = 0): number {
  const yo = club.plantilla.find((j) => j.id === TU);
  if (!yo) return 0;
  const { titulares } = plazas(deportePorId(club.deporte))[yo.p]!, delante = club.plantilla.filter((j) => j !== yo && j.p === yo.p && j.v > yo.v + extra).length;
  return delante < titulares ? 0.88 : delante === titulares ? 0.45 : 0.14;
}

// ───────── Ligas ─────────
export const ligaReal = (id: string): id is LigaReal => id in LIGAS;
const DE_PAIS: Record<string, LigaReal> = { es: 'laliga', gb: 'premier', it: 'seriea', de: 'bundesliga', fr: 'ligue1', sa: 'saudi', ar: 'argentina', br: 'brasileirao' };
/** El nivel de la segunda división, donde no es el de las cinco grandes. */
const SEGUNDA: Record<string, number> = { sa: 50, ar: 55, br: 58 };
/** La liga de un país en cada nivel: 1 la mejor, 2 la de ascenso y 3 la de aficionados. */
export const idLiga = (deporte: DeporteId, paisId: string, nivel: 1 | 2 | 3): string => (deporte === 'futbol' && nivel === 1 && DE_PAIS[paisId]) || `${deporte}-${paisId}-${nivel}`;
const nivelPais = (deporte: DeporteId, paisId: string) => NIVEL_PAIS[deporte]?.[paisId] ?? Math.round(Math.min(64, 44 + paisPorId(paisId).sueldos * 11));
const filaVacia = (id: string): Fila => ({ id, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, pts: 0, u: '' });
const COLORES = ['#c8202f', '#1d4fa3', '#12805c', '#f6c921', '#5b2d8e', '#ee6c23', '#14284b', '#7a1f3d', '#6cb4e4', '#1b1b1b'];

function crearLiga(mundo: Mundo, az: Azar, id: string, deporte: DeporteId, paisId: string, nivel: 1 | 2 | 3, conPlantilla: boolean) {
  const d = datos(mundo), pais = paisPorId(paisId), cuantos = nivel === 2 ? 20 : nivel === 3 ? 12 : 16;
  const rep = nivel === 3 ? 28 : nivel === 2 ? (DE_PAIS[paisId] ? SEGUNDA[paisId] ?? 55 : nivelPais(deporte, paisId) - 13) : nivelPais(deporte, paisId);
  const suya = nivel === 3 && protagonista(mundo).paisId === paisId ? pais.ciudades.find((c) => c.id === protagonista(mundo).ciudadId) : undefined;
  const equipos: string[] = [], usados = new Set<string>();
  for (let i = 0; i < cuantos; i++) {
    const ciudad = i === 0 && suya ? suya : pais.ciudades[Math.min(pais.ciudades.length - 1, Math.floor(az.decimal() ** 1.6 * Math.min(pais.ciudades.length, 24)))]!;
    let nombre = '';
    for (let k = 0; !nombre || usados.has(nombre); k++) nombre = k < 30 ? `${az.elegir(NOMBRES_CLUB)} ${ciudad.nombre}` : `${az.elegir(NOMBRES_CLUB)} ${ciudad.nombre} ${k}`;
    usados.add(nombre);
    const a = az.elegir(COLORES), suNivel = Math.round(limitar(rep + az.normal(nivel === 3 ? 4 : 5), 12, 90));
    const club: Club = { id: `${id}:${i}`, nombre, ciudad: ciudad.nombre, ciudadId: ciudad.id, paisId, colores: [a, az.elegir(COLORES.filter((x) => x !== a).concat('#ffffff', '#ffffff'))], deporte, rep: suNivel, forma: 0, dt: entrenadorNuevo(az, paisId, suNivel, mundo.anio, d.sexo), plantilla: [], historial: [], titulos: {} };
    d.clubes[club.id] = conPlantilla ? llenar(az, club, mundo.anio, d.sexo) : club;
    equipos.push(club.id);
  }
  const f = deportePorId(deporte), nombre = nivel === 3 ? `Liga regional de ${f.nombre.toLowerCase()}` : nivel === 2 ? `Segunda división de ${pais.nombre}` : `Liga de ${f.nombre.toLowerCase()} de ${pais.nombre}`;
  d.ligas[id] = { id, deporte, paisId, nivel, nombre, anio: mundo.anio, equipos, tabla: [], lideres: [], campeon: null, campeones: [], cerrada: true };
}
/** Las ligas inventadas solo existen cuando hacen falta: las de tu país en el deporte al que te dedicas. */
export function asegurarLigas(mundo: Mundo, deporte: DeporteId, paisId: string) {
  if (deportePorId(deporte).formato !== 'equipo') return;
  for (const nivel of [1, 2, 3] as const) {
    if (nivel === 2 && deporte !== 'futbol') continue;
    const id = idLiga(deporte, paisId, nivel);
    if (!datos(mundo).ligas[id]) crearLiga(mundo, dado(mundo), id, deporte, paisId, nivel, nivel !== 2);
  }
  // Las que ya no pintan nada se olvidan, salvo que juegues en ellas.
  const d = datos(mundo), mia = ligaDeClub(mundo, tuClub(mundo));
  for (const l of Object.values(d.ligas)) if (!ligaReal(l.id) && !(l.deporte === 'futbol' && l.nivel === 2 && DE_PAIS[l.paisId]) && l.id !== mia?.id && (l.paisId !== paisId || l.deporte !== deporte)) {
    for (const c of l.equipos) delete d.clubes[c];
    delete d.ligas[l.id];
  }
  // Una oferta de un club que ya no se sigue no se puede contestar.
  const at = mundo.datos.atleta;
  if (at?.ofertas.some((o) => o.clubId && !d.clubes[o.clubId])) at.ofertas = at.ofertas.filter((o) => !o.clubId || d.clubes[o.clubId]);
}
export const tuClub = (mundo: Mundo): string | null => { const e = mundo.datos.atleta?.equipo; return e && (e.tipo === 'pro' || e.tipo === 'amateur') ? e.clubId : null; };
export const ligaDeClub = (mundo: Mundo, clubId: string | null): Liga | undefined => (clubId ? Object.values(datos(mundo).ligas).find((l) => l.equipos.includes(clubId)) : undefined);

const poisson = (az: Azar, media: number) => { let n = 0, p = Math.exp(-media), s = p; const u = az.decimal(); while (u > s && n < 15) { n++; p *= media / n; s += p; } return n; };
/** Marcador según la diferencia de fuerza. */
export function marcador(az: Azar, f: FichaDeporte, local: number, visita: number, ventajaCasa = 1): [number, number] {
  const x = local - visita, base = f.base!;
  if (f.id === 'futbol') return [poisson(az, base * Math.exp((x + 4 * ventajaCasa) / 38)), poisson(az, base * Math.exp((-x - 2 * ventajaCasa) / 38))];
  if (f.id === 'voleibol') { const gana = az.ocurre(1 / (1 + Math.exp(-(x + 1.5 * ventajaCasa) / 7))), otro = az.elegirPorPeso([{ n: 0, peso: 1.2 }, { n: 1, peso: 1 }, { n: 2, peso: 0.9 }]).n; return gana ? [3, otro] : [otro, 3]; }
  if (f.id === 'beisbol') { const a = poisson(az, base * Math.exp((x + ventajaCasa) / 55)), b = poisson(az, base * Math.exp(-x / 55)); return a === b ? (az.ocurre(0.5) ? [a + 1, b] : [a, b + 1]) : [a, b]; }
  const nba = f.id === 'baloncesto', dif = Math.round(x * (nba ? 0.5 : 0.9) + (nba ? 2.5 : 3) * ventajaCasa + az.normal(nba ? 11 : 11)), total = Math.round(base * 2 + az.normal(nba ? 14 : 9));
  let a = Math.max(0, Math.round((total + dif) / 2)), b = Math.max(0, a - dif);
  if (nba && a === b) { if (az.ocurre(0.5)) a += 3; else b += 3; }
  return [a, b];
}
const PUNTOS: Partial<Record<DeporteId, [number, number]>> = { futbol: [3, 1], rugby: [4, 2], voleibol: [3, 0], baloncesto: [1, 0], beisbol: [1, 0] };
function apuntar(f: Fila, deporte: DeporteId, gf: number, gc: number, signo: 1 | -1 = 1) {
  const [gana, empata] = PUNTOS[deporte]!;
  f.j += signo; f.gf += gf * signo; f.gc += gc * signo;
  if (gf > gc) { f.g += signo; f.pts += gana * signo; } else if (gf === gc) { f.e += signo; f.pts += empata * signo; } else f.p += signo;
  if (signo === 1) f.u = (f.u + (gf > gc ? 'V' : gf === gc ? 'E' : 'D')).slice(-5);
}
const ordenar = (tabla: Fila[]) => tabla.sort((a, b) => b.pts - a.pts || b.gf - b.gc - (a.gf - a.gc) || b.gf - a.gf || (a.id < b.id ? -1 : 1));
export const puestoEn = (l: Liga, id: string) => l.tabla.findIndex((x) => x.id === id) + 1;

/** Todos contra todos: una vuelta de emparejamientos. */
export function vuelta(ids: string[]): [string, string][][] {
  const n = ids.length % 2 ? [...ids, ''] : [...ids], m = n.length;
  return Array.from({ length: m - 1 }, (_, r) => {
    const giro = [n[0]!, ...n.slice(1).map((_, i) => n[1 + ((i + r) % (m - 1))]!)];
    return Array.from({ length: m / 2 }, (_, i) => (r % 2 ? [giro[i]!, giro[m - 1 - i]!] : [giro[m - 1 - i]!, giro[i]!]) as [string, string]).filter(([a, b]) => a && b);
  });
}
/** 38 jornadas con veinte equipos, 34 con dieciocho y 82 partidos en la NBA. */
export function calendario(l: Liga): [string, string][][] {
  const ida = vuelta(l.equipos), otra = ida.map((r) => r.map(([a, b]) => [b, a] as [string, string])), todo = [...ida, ...otra];
  // En Argentina juegan treinta: todos contra todos, una sola vez.
  if (l.id === 'argentina') return ida;
  return l.id === 'nba' ? [...todo, ...ida.slice(0, 24)] : todo;
}
/** Puestos que dan algo. */
export function zonas(l: Liga): { europa: number; europaLeague: number; descenso: number; asciende: number; fase: number } {
  const n = l.equipos.length, reales = PLAZAS_CHAMPIONS[l.id] ?? 0, conSegunda = l.deporte === 'futbol' && l.nivel === 1;
  return { europa: reales, europaLeague: reales ? 3 : 0, descenso: conSegunda ? DESCENSOS[l.id] ?? (n === 18 ? 2 : 3) : 0, asciende: l.nivel === 2 ? DESCENSOS[DE_PAIS[l.paisId] ?? ''] ?? (l.paisId === 'de' || l.paisId === 'fr' ? 2 : 3) : 0, fase: l.deporte === 'baloncesto' && l.nivel < 3 ? 8 : 0 };
}

interface Jugado extends Resultado { corte: NonNullable<Encuentro['corte']>; jornada: number; puesto: number; puestoRival: number; racha: string; rachaRival: string; interes: number; motivo: string; objetivo: string }

/** Cuánto importa un partido, visto desde la clasificación de ese momento: nada de listas fijas ni de puro azar. */
function interes(mundo: Mundo, az: Azar, l: Liga, tabla: Fila[], jornada: number, total: number, yo: string, rival: string): Pick<Jugado, 'interes' | 'motivo' | 'objetivo' | 'puesto' | 'puestoRival' | 'corte'> {
  const orden = ordenar([...tabla]), puesto = orden.findIndex((x) => x.id === yo) + 1, puestoRival = orden.findIndex((x) => x.id === rival) + 1, mios = orden[puesto - 1]!.pts, z = zonas(l), n = orden.length;
  const quedan = total - jornada, tarde = jornada / total, a = datos(mundo).clubes[yo]!, b = datos(mundo).clubes[rival]!, margen = (l.deporte === 'futbol' ? 3 : 1) * (quedan + 1), at = mundo.datos.atleta;
  const cerca = (corte: number) => { const otro = orden[corte - 1], bajo = orden[corte]; if (!otro || !bajo) return false; const ref = puesto <= corte ? bajo : otro; return Math.abs(ref.pts - mios) <= Math.min(margen, 4); };
  const posibles: { v: number; motivo: string; objetivo: string }[] = [{ v: 4 + (fuerzaRapida(b) - fuerzaRapida(a)) * 0.6, motivo: `Jornada ${jornada}`, objetivo: 'Sumar' }];
  const mas = (v: number, motivo: string, objetivo: string) => posibles.push({ v, motivo, objetivo });
  if (jornada === 1 && !at.equipo!.debut) mas(100, 'Tu primer partido con este equipo', 'Demostrar que tienes sitio aquí');
  if (quedan === 0 && l.nivel < 3) {
    if (cerca(1)) mas(95, 'Última jornada, con el título en juego', 'Ganar la liga');
    if (z.descenso && cerca(n - z.descenso)) mas(92, 'Última jornada, y el descenso está ahí', 'Salvar la categoría');
    if (z.europa && cerca(z.europa)) mas(80, 'Última jornada, con la Champions en juego', 'Entrar en Europa');
    if (z.asciende && cerca(z.asciende)) mas(90, 'Última jornada, a un paso del ascenso', 'Subir de categoría');
    if (z.fase && cerca(z.fase)) mas(78, 'Última jornada, con la fase final en juego', 'Meterse entre los ocho primeros');
  }
  if (tarde > 0.35 && Math.abs(puesto - puestoRival) <= 2) {
    if (puesto <= 3) mas(45 + tarde * 25, 'Duelo directo por la cabeza', 'Ponerse por delante');
    else if (z.descenso && puesto > n - z.descenso - 3) mas(42 + tarde * 28, 'Duelo directo por la permanencia', 'Alejarse del descenso');
  }
  if (a.ciudad === b.ciudad && l.nivel < 3) mas(48 + az.decimal() * 12, `Derbi de ${a.ciudad}`, 'Ganar en tu ciudad');
  if (at.historia.some((h) => h.clubId === rival)) mas(50 + az.decimal() * 14, 'Vuelves a jugar contra tu antiguo equipo', 'Que no se note demasiado');
  const racha = tabla.find((x) => x.id === yo)!.u;
  if (/DDD$/.test(racha)) mas(38 + az.decimal() * 14, 'Lleváis tres derrotas seguidas', 'Cortar la mala racha');
  if (tarde > 0.2 && puestoRival === 1 && puesto > 3) mas(36 + az.decimal() * 16, 'Viene el líder', 'Dar la sorpresa');
  const mejor = posibles.reduce((x, y) => (y.v > x.v ? y : x));
  const desde = limitar(puesto - 3, 0, Math.max(0, n - 5)), corte = orden.slice(desde, desde + 5).map((x, i) => ({ id: x.id, n: desde + i + 1, pts: x.pts, u: x.u }));
  return { interes: mejor.v, motivo: mejor.motivo, objetivo: mejor.objetivo, puesto, puestoRival, corte };
}

/** Juega la temporada entera. Los dos partidos que más te importan se quedan pendientes. */
function jugarLiga(mundo: Mundo, az: Azar, id: string) {
  const d = datos(mundo), l = tocarLiga(mundo, id), f = deportePorId(l.deporte), yo = tuClub(mundo);
  l.anio = mundo.anio; l.cerrada = false; l.campeon = null; l.lideres = [];
  l.equipos = [...l.equipos];
  for (let i = l.equipos.length - 1; i > 0; i--) { const j = az.entero(0, i); [l.equipos[i], l.equipos[j]] = [l.equipos[j]!, l.equipos[i]!]; }
  const filas = new Map(l.equipos.map((x) => [x, filaVacia(x)])), fuerza = new Map(l.equipos.map((x) => [x, fuerzaDe(d.clubes[x]!)])), tabla = [...filas.values()];
  const fechas = calendario(l), mia = yo && l.equipos.includes(yo) ? yo : null, mios: Jugado[] = [];
  fechas.forEach((r, i) => {
    let antes: Jugado | null = null;
    if (mia) {
      const mio = r.find((x) => x.includes(mia))!, rival = mio[0] === mia ? mio[1] : mio[0];
      if (mio) antes = { comp: l.id, rival, casa: mio[0] === mia, gf: 0, gc: 0, jornada: i + 1, racha: filas.get(mia)!.u, rachaRival: filas.get(rival)!.u, ...interes(mundo, az, l, tabla, i + 1, fechas.length, mia, rival) };
    }
    for (const [a, b] of r) {
      const [x, y] = marcador(az, f, fuerza.get(a)! + az.normal(2), fuerza.get(b)! + az.normal(2));
      apuntar(filas.get(a)!, l.deporte, x, y);
      apuntar(filas.get(b)!, l.deporte, y, x);
      if (antes && (a === mia || b === mia)) mios.push({ ...antes, gf: a === mia ? x : y, gc: a === mia ? y : x });
    }
  });
  if (mia) {
    // El que más importa de cada momento del año: al empezar, a mitad y en el tramo final. Entre aficionados, solo uno.
    const tramo = (x: Jugado) => Math.min(2, Math.floor(((x.jornada - 1) / fechas.length) * 3)), mejor = (de: Jugado[]) => [...de].sort((a, b) => b.interes - a.interes).slice(0, 1);
    const claves = l.nivel === 3 ? mejor(mios) : [0, 1, 2].flatMap((t) => mejor(mios.filter((x) => tramo(x) === t)));
    for (const x of claves) {
      apuntar(filas.get(mia)!, l.deporte, x.gf, x.gc, -1);
      apuntar(filas.get(x.rival)!, l.deporte, x.gc, x.gf, -1);
      d.tuyos.pendientes.push({ tipo: 'liga', comp: l.id, nombre: l.nombre, rival: x.rival, rivalNombre: d.clubes[x.rival]!.nombre, rivalNivel: fuerza.get(x.rival)!, casa: x.casa, motivo: x.motivo, objetivo: x.objetivo, jornada: x.jornada, puesto: x.puesto, puestoRival: x.puestoRival, racha: x.racha, rachaRival: x.rachaRival, corte: x.corte });
    }
    d.tuyos.jugados = mios.filter((x) => !claves.includes(x)).map(({ comp, rival, casa, gf, gc }) => ({ comp, rival, casa, gf, gc }));
  }
  l.tabla = ordenar(tabla);
}

/** Reparte lo que ha hecho cada uno en la temporada. */
function repartirCifras(mundo: Mundo, az: Azar, l: Liga) {
  const d = datos(mundo), f = deportePorId(l.deporte);
  // Quién ha jugado es lo mismo para los goles que para las asistencias.
  const equipos = l.tabla.map((fila) => {
    const club = d.clubes[fila.id]!, once = alineacion(club), yo = club.plantilla.find((j) => j.id === TU);
    return { fila, club, yo, juegan: yo && !once.includes(yo) ? [...once, yo] : once, nivel: media(once.map((j) => j.v)) };
  });
  l.lideres = (f.cifras ?? []).map((cifra) => {
    const todos: Lider[] = [];
    for (const { fila, club, yo, juegan, nivel } of equipos) {
      if (!juegan.length) continue;
      const peso = juegan.map((j) => (cifra.peso[j.p] ?? 0) * Math.exp((j.v - nivel) / (cifra.total && f.media ? 28 : 14)) * (j === yo ? mundo.datos.atleta.temporada?.minutos ?? 0.5 : 0.88)), suma = peso.reduce((a, b) => a + b, 0) || 1;
      const total = cifra.total ? cifra.total * fila.j : fila.gf;
      juegan.forEach((j, i) => { const bruto = (total * peso[i]! * 0.92) / suma * Math.max(0.3, 1 + az.normal(0.16)); const porPartido = bruto / Math.max(1, fila.j); todos.push({ n: j.n, club: club.id, valor: f.media ? dec(l.deporte === 'baloncesto' && porPartido > 32 ? 32 + (porPartido - 32) * 0.5 : porPartido) : Math.round(bruto), ...(j === yo && { tu: true as const }) }); });
    }
    todos.sort((a, b) => b.valor - a.valor);
    const tuyo = todos.find((x) => x.tu);
    return tuyo && todos.indexOf(tuyo) >= 8 ? [...todos.slice(0, 8), tuyo] : todos.slice(0, 8);
  });
}

/** Eliminatoria a un partido o a una serie. Devuelve quién pasa. */
function cruce(mundo: Mundo, az: Azar, a: string, b: string, serie = false, neutral = false): string {
  const d = datos(mundo), f = deportePorId(d.clubes[a]!.deporte), fa = fuerzaRapida(d.clubes[a]!), fb = fuerzaRapida(d.clubes[b]!);
  if (serie) { let x = 0, y = 0; while (x < 4 && y < 4) { const [p, q] = marcador(az, f, fa, fb, x + y < 2 || x + y === 4 ? 1 : -1); if (p > q) x++; else y++; } return x > y ? a : b; }
  const [p, q] = marcador(az, f, fa, fb, neutral ? 0 : 1);
  return p === q ? (az.ocurre(limitar(0.5 + (fa - fb) / 100, 0.2, 0.8)) ? a : b) : p > q ? a : b;
}
const FASES = ['Final', 'Semifinales', 'Cuartos', 'Octavos', 'Dieciseisavos'];
/** Juega un cuadro hasta el final. Si tú llegas a la final, espera a que la juegues. */
function eliminatoria(mundo: Mundo, az: Azar, comp: string, copa: Copa, equipos: string[], serie = false) {
  const d = datos(mundo), yo = tuClub(mundo);
  let vivos = equipos;
  while (vivos.length > 1) {
    if (vivos.length === 2) {
      copa.final = [vivos[0]!, vivos[1]!];
      if (yo && vivos.includes(yo)) {
        const rival = vivos.find((x) => x !== yo)!, l = ligaDeClub(mundo, rival);
        d.tuyos.pendientes.push({ tipo: 'final', comp, nombre: copa.nombre, rival, rivalNombre: d.clubes[rival]!.nombre, rivalNivel: fuerzaDe(d.clubes[rival]!), casa: vivos[0] === yo, motivo: serie ? `Las finales: ${copa.nombre}` : `Final: ${copa.nombre}`, objetivo: 'Levantar el título', ...(l && l.tabla.length && { puestoRival: puestoEn(l, rival) }) });
        return;
      }
    }
    const fase = FASES[Math.log2(vivos.length) - 1] ?? 'Primera ronda', pasan: string[] = [];
    for (let i = 0; i < vivos.length / 2; i++) { const a = vivos[i]!, b = vivos[vivos.length - 1 - i]!, gana = cruce(mundo, az, a, b, serie, vivos.length === 2), cae = gana === a ? b : a; copa.fases[cae] = fase; pasan.push(gana); }
    vivos = pasan;
  }
  coronar(mundo, copa, vivos[0]!);
}
function coronar(mundo: Mundo, copa: Copa, id: string) {
  copa.campeon = id;
  copa.fases[id] = 'Campeón';
  const c = sustituir(mundo, id);
  c.titulos[copa.nombre] = (c.titulos[copa.nombre] ?? 0) + 1;
}

/** Fase de liga de 36 equipos con ocho partidos cada uno, repesca y cruces. */
function jugarChampions(mundo: Mundo, az: Azar) {
  const d = datos(mundo), f = deportePorId('futbol'), ids = d.europa.champions.filter((x) => d.clubes[x]);
  if (ids.length < CHAMPIONS.equipos) return;
  const copa: Copa = { nombre: 'Champions League', anio: mundo.anio, campeon: null, final: null, fases: {} }, filas = new Map(ids.map((x) => [x, filaVacia(x)]));
  const orden = [...ids].sort(() => az.decimal() - 0.5);
  for (const r of vuelta(orden).slice(0, 8)) for (const [a, b] of r) { const [x, y] = marcador(az, f, fuerzaRapida(d.clubes[a]!), fuerzaRapida(d.clubes[b]!)); apuntar(filas.get(a)!, 'futbol', x, y); apuntar(filas.get(b)!, 'futbol', y, x); }
  copa.tabla = ordenar([...filas.values()]);
  const puestos = copa.tabla.map((x) => x.id);
  for (const x of puestos.slice(CHAMPIONS.repesca)) copa.fases[x] = 'Fase de liga';
  const repesca = puestos.slice(CHAMPIONS.directos, CHAMPIONS.repesca), pasan: string[] = [];
  for (let i = 0; i < 8; i++) { const a = repesca[i]!, b = repesca[15 - i]!, gana = cruce(mundo, az, a, b); copa.fases[gana === a ? b : a] = 'Repesca'; pasan.push(gana); }
  d.copas.champions = copa;
  eliminatoria(mundo, az, 'champions', copa, [...puestos.slice(0, CHAMPIONS.directos), ...pasan]);
}
function jugarCopas(mundo: Mundo, az: Azar) {
  const d = datos(mundo);
  jugarChampions(mundo, az);
  const segundos = d.europa.europa.filter((x) => d.clubes[x]);
  if (segundos.length >= 16) { const copa: Copa = { nombre: 'Europa League', anio: mundo.anio, campeon: null, final: null, fases: {} }; d.copas.europa = copa; eliminatoria(mundo, az, 'europa', copa, segundos.slice(0, 16).sort(() => az.decimal() - 0.5)); }
  for (const [liga, nombre] of Object.entries(COPAS)) {
    const l = d.ligas[liga]!, segunda = d.ligas[idLiga('futbol', l.paisId, 2)]!, copa: Copa = { nombre, anio: mundo.anio, campeon: null, final: null, fases: {} };
    d.copas[liga] = copa;
    eliminatoria(mundo, az, liga, copa, [...l.equipos, ...segunda.equipos].slice(0, 32).sort(() => az.decimal() - 0.5));
  }
}

/** Fija el campeón. En baloncesto lo decide una fase final entre los ocho primeros. */
function resolverLiga(mundo: Mundo, az: Azar, l: Liga) {
  const z = zonas(l);
  if (z.fase) {
    const nombre = l.id === 'nba' ? 'Anillo de la NBA' : `Título de la ${l.nombre.replace(/^L/, 'l')}`, copa: Copa = { nombre, anio: mundo.anio, campeon: null, final: null, fases: {} };
    datos(mundo).copas[`fase-${l.id}`] = copa;
    const ids = l.id === 'nba' ? [0, 1].flatMap((c) => l.tabla.filter((x) => conferencia(x.id) === c).slice(0, 8).map((x) => x.id)) : l.tabla.slice(0, 8).map((x) => x.id);
    if (l.id === 'nba') {
      // Cada conferencia juega sus tres rondas; los dos campeones se ven en las finales.
      const uno = (c: number) => { let v = ids.slice(c * 8, c * 8 + 8); const nombres = ['Primera ronda', 'Semifinales de conferencia', 'Final de conferencia']; for (const n of nombres) { const p: string[] = []; for (let i = 0; i < v.length / 2; i++) { const a = v[i]!, b = v[v.length - 1 - i]!, g = cruce(mundo, az, a, b, true); copa.fases[g === a ? b : a] = n; p.push(g); } v = p; } return v[0]!; };
      eliminatoria(mundo, az, `fase-${l.id}`, copa, [uno(0), uno(1)], true);
    } else eliminatoria(mundo, az, `fase-${l.id}`, copa, ids, true);
  }
}
const ESTE = new Set(CLUBES.nba.slice(0, 15).map((x) => x.id));
/** 0 es la conferencia Este y 1, la Oeste. */
export const conferencia = (id: string) => (ESTE.has(id) ? 0 : 1);

function cerrarLiga(mundo: Mundo, az: Azar, id: string) {
  const d = datos(mundo), l = tocarLiga(mundo, id);
  if (l.cerrada) return;
  ordenar(l.tabla);
  repartirCifras(mundo, az, l);
  l.campeon = zonas(l).fase ? d.copas[`fase-${l.id}`]?.campeon ?? l.tabla[0]!.id : l.tabla[0]!.id;
  l.campeones = [...l.campeones, { anio: l.anio, id: l.campeon }].slice(-12);
  const previstos = [...l.equipos].sort((a, b) => d.clubes[b]!.rep - d.clubes[a]!.rep), antes = media(l.equipos.map((x) => d.clubes[x]!.rep));
  l.tabla.forEach((fila, i) => {
    const c = sustituir(mundo, fila.id), esperado = previstos.indexOf(fila.id);
    c.historial = [...c.historial, { anio: l.anio, liga: l.id, puesto: i + 1 }].slice(-6);
    if (fila.id === l.campeon && !zonas(l).fase) c.titulos[l.nombre] = (c.titulos[l.nombre] ?? 0) + 1;
    // Rendir por encima de lo esperado mejora el nombre del club, poco a poco.
    c.rep = dec(limitar(c.rep + limitar((esperado - i) * 0.22, -2.2, 2.2) + (i === 0 ? 0.4 : 0), 12, 95));
    c.forma = dec(limitar(c.forma * 0.4 + az.normal(1.6), -5, 5));
    if (esperado - i <= -6 && az.ocurre(0.45) || az.ocurre(0.05)) {
      if (c.plantilla.some((j) => j.id === TU)) d.tuyos.dt = c.dt.n;
      c.dt = entrenadorNuevo(az, c.paisId, c.rep, l.anio, d.sexo);
    }
  });
  // Lo que unos ganan de nombre lo pierden otros: la liga entera ni se infla ni se hunde.
  const cambio = media(l.equipos.map((x) => d.clubes[x]!.rep)) - antes;
  for (const x of l.equipos) { const c = d.clubes[x]!; c.rep = dec(limitar(c.rep - cambio, 12, 95)); }
  l.cerrada = true;
}

/** Ascensos, descensos y quién juega en Europa el año que viene. */
function repartirPlazas(mundo: Mundo) {
  const d = datos(mundo), champions: string[] = [], europa: string[] = [];
  for (const l of Object.values(d.ligas).filter((x) => x.nivel === 1 && x.deporte === 'futbol' && x.tabla.length)) {
    const z = zonas(l), puestos = l.tabla.map((x) => x.id), segunda = d.ligas[idLiga('futbol', l.paisId, 2)];
    if (PLAZAS_CHAMPIONS[l.id]) { champions.push(...puestos.slice(0, z.europa)); europa.push(...puestos.slice(z.europa, z.europa + z.europaLeague)); }
    if (!segunda?.tabla.length) continue;
    const n = Math.min(z.descenso, zonas(segunda).asciende), bajan = puestos.slice(-n), suben = segunda.tabla.slice(0, n).map((x) => x.id), arriba = tocarLiga(mundo, l.id), abajo = tocarLiga(mundo, segunda.id);
    arriba.equipos = [...arriba.equipos.filter((x) => !bajan.includes(x)), ...suben];
    abajo.equipos = [...abajo.equipos.filter((x) => !suben.includes(x)), ...bajan];
    // Quien sube se refuerza: llega algo por debajo de los que se han salvado, no a años luz.
    const suelo = Math.min(...puestos.slice(0, -n).map((x) => fuerzaDe(d.clubes[x]!))) - 4;
    for (const x of suben) { const c = tocarClub(mundo, x); c.rep = Math.max(c.rep, Math.round(suelo)); if (!c.plantilla.some((j) => j.id)) d.clubes[x] = llenar(dado(mundo), c, mundo.anio, d.sexo); }
    for (const x of bajan) { const c = tocarClub(mundo, x); c.rep = Math.max(50, c.rep - 7); }
  }
  const campeon = d.copas.champions?.campeon;
  if (champions.length === 22) d.europa.champions = [...champions, ...INVITADOS.map(([n]) => `invitado:${n}`)];
  if (campeon && d.clubes[campeon] && !d.europa.champions.includes(campeon)) d.europa.champions = [...d.europa.champions.slice(0, -1), campeon];
  if (europa.length === 15) d.europa.europa = [...europa, `invitado:${INVITADOS.at(-1)![0]}`].filter((x) => !d.europa.champions.includes(x) || x.startsWith('invitado'));
}

/** El verano: la gente cumple años, mejora, se retira y cambia de equipo. */
function mercadoDeVerano(mundo: Mundo, az: Azar) {
  const d = datos(mundo), llenos = Object.keys(d.clubes).filter((x) => d.clubes[x]!.plantilla.length), fichajes: NonNullable<typeof d.fichajes> = [];
  for (const id of llenos) {
    const c = sustituir(mundo, id), f = deportePorId(c.deporte);
    c.plantilla = c.plantilla.map((j) => {
      if (j.id === TU) return j;
      const edad = mundo.anio - j.a, crece = edad <= 21 ? 2.6 : edad <= 24 ? 1.3 : edad <= 29 ? 0.1 : edad <= 32 ? -1.2 : -2.8;
      if (!j.id && (edad > f.tope - 4 || (edad >= 32 && az.ocurre(0.16)))) return crearJugador(az, f, c, j.p, mundo.anio, d.sexo, true);
      return { ...j, v: Math.round(limitar(j.v + crece + az.normal(1.8), 10, 98)) };
    });
    // Cada club ficha para parecerse a lo que se espera de él: se refuerza donde más flojea.
    for (let k = 0; k < (c.rep > 75 ? 3 : 2); k++) {
      const once = alineacion(c).filter((j) => !j.id), flojo = once.sort((a, b) => a.v - b.v)[0];
      if (flojo && flojo.v < c.rep - 2) c.plantilla[c.plantilla.indexOf(flojo)] = crearJugador(az, f, c, flojo.p, mundo.anio, d.sexo);
    }
    const mejor = alineacion(c).filter((j) => !j.id && j.v > c.rep + 7).sort((a, b) => b.v - a.v)[0];
    if (mejor && az.ocurre(0.55)) {
      // Quien destaca demasiado acaba en un club más grande.
      const destino = llenos.map((x) => d.clubes[x]!).filter((x) => x.deporte === c.deporte && x.id !== id && x.rep > c.rep + 5 && Math.abs(x.rep - mejor.v) < 8), otro = destino.length ? az.elegir(destino) : null;
      if (otro) {
        const suyo = sustituir(mundo, otro.id), sale = suyo.plantilla.filter((j) => j.p === mejor.p && !j.id).sort((a, b) => a.v - b.v)[0];
        if (sale) { suyo.plantilla[suyo.plantilla.indexOf(sale)] = mejor; c.plantilla[c.plantilla.indexOf(mejor)] = { ...sale }; fichajes.push({ n: mejor.n, de: id, a: otro.id, v: mejor.v }); }
      }
    }
  }
  // Quien ha cambiado dos veces en un verano ya no está donde dice el primer traspaso.
  d.fichajes = fichajes.filter((x) => d.clubes[x.a]!.plantilla.some((j) => j.n === x.n)).sort((a, b) => b.v - a.v).slice(0, 4);
}

// ───────── Deportes individuales ─────────
const TAMANO: Partial<Record<DeporteId, number>> = { tenis: 128 };
function crearRival(az: Azar, deporte: DeporteId, id: string, v: number, anio: number, sexo: Sexo, joven = false): Rival {
  const edad = joven ? az.entero(18, 21) : az.entero(19, 34), pais = origen(az, deporte);
  return { id, n: nombreDe(az, pais, sexo, anio - edad), pais, a: anio - edad, v: Math.round(limitar(v, 20, 98)), pts: 0, tit: 0, ...(deporte === 'tenis' && { s: [dec(az.normal(2.4)), dec(az.normal(3)), dec(az.normal(3))] as [number, number, number] }) };
}
function crearCircuito(az: Azar, deporte: DeporteId, anio: number, sexo: Sexo): Circuito {
  const n = TAMANO[deporte] ?? 40;
  const lista = Array.from({ length: n }, (_, i) => { const r = crearRival(az, deporte, `${deporte}${i}`, 95 - (i / n) ** 0.55 * 36 + az.normal(2), anio, sexo); r.pts = Math.round(9000 * Math.exp(-i / (n / 5))); return r; });
  return { deporte, lista, torneos: [] };
}
const PESOS_DE = (deporte: 'boxeo' | 'mma', sexo: Sexo): readonly (readonly [string, number])[] => (deporte === 'boxeo' ? PESOS_BOXEO : PESOS_UFC[sexo]);
export const pesosDe = PESOS_DE;
const COMBATIENTES = 24;
function crearDivision(az: Azar, deporte: 'boxeo' | 'mma', peso: string, kilos: number, anio: number, sexo: Sexo): Division {
  const lista = Array.from({ length: COMBATIENTES }, (_, i) => { const r = crearRival(az, deporte, `${deporte}${peso}${i}`, 92 - i * 1.25 + az.normal(1.6), anio, sexo), peleas = Math.max(4, (anio - r.a - 18) * 2 - az.entero(0, 6)); const d = Math.round(peleas * (0.05 + i * 0.012)); return { ...r, g: peleas - d, d, e: az.entero(0, 1), pts: 100 - i * 3 }; });
  const orgs = deporte === 'boxeo' ? [...BOXEO_ORGANIZACIONES] : ['UFC'];
  return { id: `${deporte}-${peso}`, deporte, peso, kilos, lista, campeones: Object.fromEntries(orgs.map((o, i) => [o, lista[deporte === 'boxeo' ? Math.min(i, az.entero(0, 3)) : 0]!.id])) };
}
export const rankingDe = (c: { lista: Rival[] }) => [...c.lista].sort((a, b) => b.pts - a.pts);
/** Tu sitio en el ranking, o 0 si no estás. */
export const tuPuesto = (c: { lista: Rival[] } | undefined) => (c ? rankingDe(c).findIndex((x) => x.id === TU) + 1 : 0);
export const tocarCircuito = (mundo: Mundo, id: string): Circuito => (datos(mundo).circuitos[id] = copiar(datos(mundo).circuitos[id]!));
export const tocarDivision = (mundo: Mundo, id: string): Division => (datos(mundo).divisiones[id] = copiar(datos(mundo).divisiones[id]!));

const envejecerLista = (az: Azar, deporte: DeporteId, lista: Rival[], anio: number, sexo: Sexo) => lista.map((r) => {
  if (r.id === TU) return r;
  const edad = anio - r.a, { tope } = deportePorId(deporte);
  if (edad > tope - 3 || (edad >= 33 && az.ocurre(0.14))) return { ...crearRival(az, deporte, r.id, 66 + az.normal(7), anio, sexo, true), pts: Math.round(r.pts * 0.15), ...(r.g !== undefined && { g: az.entero(3, 9), d: az.entero(0, 1), e: 0 }) };
  const crece = edad <= 22 ? 2.4 : edad <= 25 ? 1 : edad <= tope - 11 ? 0 : -1.7;
  return { ...r, v: Math.round(limitar(r.v + crece + az.normal(1.6), 25, 98)) };
});

export const SUPERFICIES = ['dura', 'tierra', 'hierba'] as const;
interface Torneo { id: string; nombre: string; puntos: number[]; tamano: number; sup: number }
/** Los cuatro grandes, nueve torneos de 1000 y ocho de 500. */
export const TORNEOS: Torneo[] = [
  ...GRAND_SLAMS.map((g) => ({ id: g.id, nombre: g.nombre, puntos: PUNTOS_TENIS.slam, tamano: 128, sup: SUPERFICIES.indexOf(g.superficie) })),
  ...([['Indian Wells', 0], ['Miami', 0], ['Montecarlo', 1], ['Madrid', 1], ['Roma', 1], ['Canadá', 0], ['Cincinnati', 0], ['Shanghái', 0], ['París', 0]] as [string, number][]).map(([n, sup]) => ({ id: `mil-${n}`, nombre: `Masters 1000 de ${n}`, puntos: PUNTOS_TENIS.mil, tamano: 64, sup })),
  ...([['Róterdam', 0], ['Dubái', 0], ['Barcelona', 1], ['Hamburgo', 1], ['Halle', 2], ['Washington', 0], ['Tokio', 0], ['Viena', 0]] as [string, number][]).map(([n, sup]) => ({ id: `qui-${n}`, nombre: `Torneo de ${n}`, puntos: PUNTOS_TENIS.quinientos, tamano: 32, sup })),
];
const RONDAS: Record<number, string> = { 128: 'primera ronda', 64: 'segunda ronda', 32: 'tercera ronda', 16: 'octavos de final', 8: 'cuartos de final', 4: 'semifinales', 2: 'la final' };
const ganaPunto = (az: Azar, a: Rival, b: Rival, sup: number) => az.ocurre(1 / (1 + Math.exp(-(a.v + (a.s?.[sup] ?? 0) - b.v - (b.s?.[sup] ?? 0)) / 6.5)));

/** Avanza un cuadro. Si te toca un partido grande, el torneo se detiene y espera. */
function jugarCuadro(mundo: Mundo, az: Azar, c: Circuito, t: Torneo, vivos: string[], yaJugado = false) {
  const d = datos(mundo), por = new Map(c.lista.map((x) => [x.id, x])), orden = rankingDe(c).map((x) => x.id), at = mundo.datos.atleta;
  while (vivos.length > 1) {
    const quedan = vivos.length, i = vivos.indexOf(TU);
    if (i >= 0 && !yaJugado && d.tuyos.pendientes.length < 3) {
      const rivalId = vivos[quedan - 1 - i]!, rival = por.get(rivalId)!, puesto = orden.indexOf(rivalId) + 1, slam = t.tamano === 128, mil = t.tamano === 64;
      const motivo = !at.debut ? 'Tu primer partido en el circuito profesional' : quedan === 2 && (slam || mil || az.ocurre(0.6)) ? `Final: ${t.nombre}` : slam && quedan <= 8 ? `${quedan === 4 ? 'Semifinales' : 'Cuartos de final'}: ${t.nombre}` : slam && puesto <= 5 && quedan <= 32 ? `Te cruzas con el número ${puesto} del mundo` : null;
      if (motivo) {
        at.debut = true;
        (c.torneos as { nombre: string; campeon: string }[]).push({ nombre: t.nombre, campeon: '' });
        d.tuyos.pendientes.push({ tipo: 'torneo', comp: t.id, nombre: t.nombre, rival: rivalId, rivalNombre: rival.n, rivalNivel: rival.v, casa: false, motivo, objetivo: quedan === 2 ? 'Ganar el título' : `Pasar de ${RONDAS[quedan]}`, puesto: orden.indexOf(TU) + 1, puestoRival: puesto, ronda: quedan, superficie: t.sup });
        at.cuadros[t.id] = vivos;
        return;
      }
    }
    yaJugado = false;
    const pasan: string[] = [];
    for (let k = 0; k < quedan / 2; k++) {
      const a = por.get(vivos[k]!)!, b = por.get(vivos[quedan - 1 - k]!)!, gana = ganaPunto(az, a, b, t.sup) ? a : b, cae = gana === a ? b : a;
      cae.pts += t.puntos[Math.round(Math.log2(quedan))] ?? 0;
      if (cae.id === TU) at.rondas.push([t.nombre, RONDAS[quedan]!]);
      pasan.push(gana.id);
    }
    vivos = pasan;
  }
  proclamar(mundo, c, t, vivos[0]!);
}
function proclamar(mundo: Mundo, c: Circuito, t: Torneo, id: string) {
  const r = c.lista.find((x) => x.id === id)!;
  r.pts += t.puntos[0]!; r.tit += 1;
  const fila = c.torneos.find((x) => x.nombre === t.nombre && !x.campeon);
  const dato = { nombre: t.nombre, campeon: id === TU ? TU : r.n, superficie: SUPERFICIES[t.sup] };
  if (fila) Object.assign(fila, dato); else c.torneos.push(dato);
  if (id === TU) mundo.datos.atleta.titulos.push(t.nombre);
}
function jugarTenis(mundo: Mundo, az: Azar) {
  const c = tocarCircuito(mundo, 'tenis'), previo = rankingDe(c).map((x) => x.id), pos = new Map(previo.map((x, i) => [x, i]));
  for (const r of c.lista) r.pts = 0;
  c.torneos = [];
  mundo.datos.atleta.cuadros = {};
  mundo.datos.atleta.rondas = [];
  for (const t of TORNEOS) {
    // Entra quien mejor ranking tiene; a los torneos pequeños no van todos.
    const dentro = [...previo].sort((a, b) => pos.get(a)! + (t.tamano === 32 ? az.entero(0, 60) : 0) - pos.get(b)! - (t.tamano === 32 ? az.entero(0, 60) : 0)).slice(0, t.tamano);
    const cabezas = dentro.slice(0, t.tamano / 4), resto = dentro.slice(t.tamano / 4).sort(() => az.decimal() - 0.5);
    jugarCuadro(mundo, az, c, t, [...cabezas, ...resto]);
  }
}
const REPARTO = [1000, 700, 500, 380, 300, 240, 190, 150, 120, 95, 75, 60, 48, 38, 30, 24, 18, 12, 8, 4];
/** Una prueba con todos a la vez: manda el nivel y el día que tenga cada uno. */
export function correrPrueba(az: Azar, c: Circuito, nombre: string, extra = 0, puesto?: number): number {
  const fuerte = nombre.includes('nacional') ? 0.4 : /Mundial|Tour|Masters|Mónaco|Kitz/.test(nombre) ? 2 : 1;
  const orden = c.lista.map((r) => ({ r, n: r.v + az.normal(5.5) + (r.id === TU ? extra : 0) })).sort((a, b) => b.n - a.n).map((x) => x.r);
  // Tu carrera ya se ha corrido: se respeta el puesto en el que has llegado.
  if (puesto) { const i = orden.findIndex((r) => r.id === TU); if (i >= 0) orden.splice(puesto - 1, 0, orden.splice(i, 1)[0]!); }
  orden.forEach((r, i) => void (r.pts += Math.round((REPARTO[i] ?? 0) * fuerte)));
  orden[0]!.tit += 1;
  c.torneos.push({ nombre, campeon: orden[0]!.id === TU ? TU : orden[0]!.n });
  return orden.findIndex((r) => r.id === TU) + 1;
}
function jugarPruebas(mundo: Mundo, az: Azar, id: DeporteId) {
  const c = tocarCircuito(mundo, id), d = datos(mundo), f = deportePorId(id), at = mundo.datos.atleta, puesto = tuPuesto(c);
  for (const r of c.lista) r.pts = 0;
  c.torneos = [];
  const pruebas = f.pruebas!, claves = puesto ? [0, 1, 2].map((t) => pruebas.slice(Math.floor((t * pruebas.length) / 3), Math.floor(((t + 1) * pruebas.length) / 3))).filter((x) => x.length).map((x) => (at.debut && x.includes(pruebas[0]!) ? pruebas[0]! : az.elegir(x))) : [];
  for (const p of pruebas) {
    if (claves.includes(p)) continue;
    const mio = correrPrueba(az, c, p);
    if (puesto) at.rondas.push([p, `puesto ${mio}`]);
    if (mio === 1) at.titulos.push(p);
  }
  if (!claves.length) return;
  const lider = rankingDe(c).find((x) => x.id !== TU)!;
  for (const [i, clave] of claves.entries()) d.tuyos.pendientes.push({ tipo: 'prueba', comp: id, nombre: clave, rival: lider.id, rivalNombre: lider.n, rivalNivel: lider.v, casa: false, motivo: !at.debut && !i ? `Tu primera gran competición: ${clave}` : clave === pruebas[0] ? `La gran cita del año: ${clave}` : `Una de las importantes: ${clave}`, objetivo: puesto <= 8 ? 'Subir al podio' : 'Terminar entre los mejores', puesto, puestoRival: 1 });
  at.debut = true;
}

/** Lo que cobras por un combate, según lo que haya en juego. */
export const bolsaDe = (puesto: number, titulo: boolean, ufc: boolean) => Math.round((puesto ? (ufc ? 26_000 : 18_000) * Math.exp((26 - puesto) / 8) : 2200) * (titulo ? 4 : 1) / 100) * 100;
/** Tus combates del año: uno se decide contigo y los demás se resuelven solos. */
function prepararCombates(mundo: Mundo, az: Azar) {
  const at = mundo.datos.atleta, x = at.individual;
  if (!x || !at.deporte || deportePorId(at.deporte).formato !== 'combate') return;
  const d = datos(mundo), ufc = at.deporte === 'mma', div = x.circuito === 'mayor' ? tocarDivision(mundo, `${at.deporte}-${at.peso}`) : null, kilos = pesosDe(at.deporte as 'boxeo' | 'mma', d.sexo).find(([n]) => n === at.peso)![1];
  const desconocido = (): [string, number] => { const p = origen(az, at.deporte!); return [nombreDe(az, p, d.sexo, mundo.anio - 26), Math.round(limitar(at.nivel + az.normal(6) - 2, 18, 64))]; };
  const otros = az.entero(1, 2);
  for (let i = 0; i < otros; i++) {
    const puesto = tuPuesto(div ?? undefined), lista = div ? rankingDe(div).filter((r) => r.id !== TU) : [], rival = lista[limitar(puesto - 1 + az.entero(-3, 3), 0, lista.length - 1)], [nombre, v] = rival ? [rival.n, rival.v] : desconocido();
    const { gana, via } = resolverCombate(az, at.nivel - at.merma, v), yo = div?.lista.find((r) => r.id === TU);
    if (yo && rival) cobrar(gana === false ? rival : yo, gana === false ? yo : rival, gana === null);
    at.combates.push({ rival: nombre, gana, via, bolsa: bolsaDe(puesto, false, ufc) });
  }
  const puesto = tuPuesto(div ?? undefined);
  if (!div) {
    const [n, v] = desconocido();
    d.tuyos.pendientes.push({ tipo: 'combate', comp: `local-${at.deporte}`, nombre: ufc ? 'Velada nacional de artes marciales mixtas' : 'Velada nacional de boxeo', rival: '', rivalNombre: n, rivalNivel: v, casa: true, motivo: at.debut ? 'El combate principal de la velada' : 'Tu debut como profesional', objetivo: 'Sumar una victoria' });
    return;
  }
  const lista = rankingDe(div), tuyos = Object.entries(div.campeones).filter(([, id]) => id === TU).map(([o]) => o), llega = puesto <= (ufc ? 5 : 6) && az.ocurre(0.75), org = tuyos.length ? az.elegir(tuyos) : llega ? az.elegir(Object.keys(div.campeones)) : null;
  const rivalId = tuyos.length ? lista.filter((r) => r.id !== TU)[az.entero(0, 3)]!.id : org ? div.campeones[org]! : lista.filter((r) => r.id !== TU)[Math.max(0, puesto - 1 - az.entero(1, 4))]!.id, rival = div.lista.find((r) => r.id === rivalId)!;
  d.tuyos.pendientes.push({ tipo: 'combate', comp: div.id, nombre: `${ufc ? 'UFC' : 'Boxeo'}, peso ${div.peso.toLowerCase()}${kilos < 180 ? ` (hasta ${String(kilos).replace('.', ',')} kg)` : ''}`, rival: rivalId, rivalNombre: rival.n, rivalNivel: rival.v, casa: false, motivo: tuyos.length ? 'Defiendes tu título' : org ? 'Combate por el título' : at.primeraMayor ? 'Combate por subir en el ranking' : ufc ? 'Tu estreno en la UFC' : 'Tu primer combate con el ranking en juego', objetivo: org ? (tuyos.length ? 'Conservar el cinturón' : 'Ganar el cinturón') : 'Acercarte al título', puesto, puestoRival: lista.findIndex((r) => r.id === rivalId) + 1, ...(org && { titulo: org }) });
  at.primeraMayor = true;
}

/** Resultado de un combate, sin más detalle que quién gana y cómo se decide. */
export function resolverCombate(az: Azar, a: number, b: number): { gana: boolean | null; via: 'puntos' | 'antes' } {
  if (az.ocurre(0.02)) return { gana: null, via: 'puntos' };
  return { gana: az.ocurre(1 / (1 + Math.exp(-(a - b) / 6))), via: az.ocurre(0.42 + Math.min(0.2, Math.abs(a - b) / 60)) ? 'antes' : 'puntos' };
}
function cobrar(gana: Rival, pierde: Rival, empate = false) {
  if (empate) { gana.e = (gana.e ?? 0) + 1; pierde.e = (pierde.e ?? 0) + 1; return; }
  gana.g = (gana.g ?? 0) + 1; pierde.d = (pierde.d ?? 0) + 1;
  // Ganar a alguien mejor clasificado te pone casi a su altura.
  gana.pts = dec(Math.max(gana.pts + 3, pierde.pts + 1.5)); pierde.pts = dec(Math.max(2, pierde.pts - 7));
}
export const apuntarCombate = cobrar;
function jugarDivision(mundo: Mundo, az: Azar, id: string) {
  const d = tocarDivision(mundo, id);
  const orden = () => rankingDe(d).filter((x) => x.id !== TU);
  // Los campeones exponen el título ante quienes van justo detrás.
  for (const [org, campeonId] of Object.entries(d.campeones)) {
    if (campeonId === TU) continue;
    const campeon = d.lista.find((x) => x.id === campeonId)!, retador = orden().filter((x) => x.id !== campeonId && !Object.values(d.campeones).includes(x.id))[az.entero(0, 3)];
    if (!retador) continue;
    const { gana } = resolverCombate(az, campeon.v + 1.5, retador.v);
    cobrar(gana === false ? retador : campeon, gana === false ? campeon : retador, gana === null);
    if (gana === false) d.campeones[org] = retador.id;
  }
  const lista = orden();
  for (let i = 0; i + 1 < lista.length; i += 2) { const [a, b] = [lista[i]!, lista[Math.min(lista.length - 1, i + az.entero(1, 3))]!]; if (a === b) continue; const { gana } = resolverCombate(az, a.v, b.v); cobrar(gana ? a : b, gana ? b : a, gana === null); }
  for (const r of d.lista) if (r.id !== TU) r.pts = dec(r.pts * 0.94 + r.v * 0.06);
}
/** Al retirarse quien tenía un título, pasa al mejor clasificado. */
function sinVacantes(d: Division) { for (const [org, id] of Object.entries(d.campeones)) if (!d.lista.some((x) => x.id === id)) d.campeones[org] = rankingDe(d).find((x) => x.id !== TU)!.id; }

// ───────── Premios ─────────
type Candidato = { n: string; club?: string; tu: boolean; puntos: number };
/** Cada premio se da como en la realidad: unos por números, otros por votación, y varios con requisitos. Los criterios están en `datos/deportes/premios`. */
function repartirPremios(mundo: Mundo, az: Azar) {
  const d = datos(mundo), at = mundo.datos.atleta, nuevos: Premio[] = [];
  const dar = (id: PremioId, quien: Candidato | undefined, liga?: string, nota = '') => { if (quien) nuevos.push({ anio: d.anio, deporte: at.deporte ?? 'futbol', id, nombre: nombrePremio(id, d.sexo, liga) + nota, quien: quien.n, ...(quien.club && { club: d.clubes[quien.club]?.nombre }), ...(quien.tu && { tu: true as const }) }); };
  const mejor = (lista: Candidato[]) => (lista.length ? lista.reduce((a, b) => (b.puntos > a.puntos ? b : a)) : undefined);
  const de = (deporte: DeporteId, hacer: () => void) => { const desde = nuevos.length; hacer(); for (const p of nuevos.slice(desde)) p.deporte = deporte; };
  const minutos = at.temporada?.minutos ?? 0;
  /** Lo que haces mejor o peor que el resto de tu juego. */
  const destaca = (deporte: DeporteId, claves: string[]) => { const t = at.tecnica[deporte] ?? {}, todas = Object.values(t); return todas.length ? (media(claves.map((k) => t[k] ?? 0)) - media(todas)) * 0.6 : 0; };
  const antes = (deporte: DeporteId) => at.historia.filter((h) => h.deporte === deporte && h.anio < d.anio);
  /** Lo que has crecido desde el año pasado. */
  const crecido = (deporte: DeporteId) => { const h = antes(deporte).at(-1); return h ? at.nivel - h.nivel : 0; };

  // ── Deportes de equipo
  type EnLiga = { j: Jugador; club: string; l: Liga; puesto: number; gc: number; cifra: (k: number) => number; titular: boolean; tu: boolean };
  const gente = (l: Liga, hasta = 99): EnLiga[] => l.tabla.slice(0, hasta).flatMap((fila, k) => {
    const club = d.clubes[fila.id];
    if (!club) return [];
    const once = new Set(alineacion(club));
    return club.plantilla.map((j) => ({ j, club: club.id, l, puesto: k + 1, gc: fila.gc / Math.max(1, fila.j), titular: j.id === TU ? minutos >= 0.75 : once.has(j), tu: j.id === TU, cifra: (n: number) => l.lideres[n]?.find((y) => y.club === club.id && (j.id === TU ? y.tu : y.n === j.n))?.valor ?? 0 }));
  });
  const vota = (lista: EnLiga[], puntos: (y: EnLiga) => number, azarosa = 1.4) => mejor(lista.map((y) => ({ n: y.j.n, club: y.club, tu: y.tu, puntos: puntos(y) + az.normal(azarosa) })));
  const lider = (l: Liga | undefined, k: number): Candidato | undefined => { const y = l?.lideres[k]?.[0]; return y && { n: y.n, club: y.club, tu: !!y.tu, puntos: y.valor }; };
  const edadDe = (j: Jugador) => d.anio - j.a;
  const novato = (y: EnLiga) => (y.tu ? !at.historia.some((h) => h.liga === y.l.nombre && h.anio < d.anio) : edadDe(y.j) <= 20);
  const puesto = (y: EnLiga) => (y.puesto === 1 ? 4 : y.puesto <= 3 ? 1.5 : 0);
  const valla = (l: Liga) => vota(gente(l).filter((y) => y.j.p === 0 && y.titular), (y) => -y.gc * 30 + y.j.v * 0.05, 0.1);

  const grandes = Object.keys(PLAZAS_CHAMPIONS).map((k) => d.ligas[k]!), europa = grandes.flatMap((l) => gente(l, 8)), jugadores = europa.filter((y) => y.titular);
  const oro = (y: EnLiga) => y.j.v + y.cifra(0) * 0.28 + y.cifra(1) * 0.22 + puesto(y) + (d.copas.champions?.campeon === y.club ? 6 : 0);
  de('futbol', () => {
    dar('balonoro', vota(jugadores.filter((y) => y.j.p > 0), oro));
    dar('yashin', vota(jugadores.filter((y) => y.j.p === 0), (y) => y.j.v - y.gc * 3 + puesto(y) + (d.copas.champions?.campeon === y.club ? 4 : 0)));
    dar('kopa', vota(europa.filter((y) => edadDe(y.j) < 21 && (!y.tu || minutos >= 0.4)), oro));
    const goles = grandes.map((l) => lider(l, 0)!).sort((a, b) => b.puntos - a.puntos)[0]!;
    dar('bota', goles, undefined, ` (${goles.puntos} goles)`);
    dar('muller', mejor(grandes.flatMap((l) => (l.lideres[0] ?? []).slice(0, 3).map((y) => ({ n: y.n, club: y.club, tu: !!y.tu, puntos: y.valor + (d.copas.champions?.fases[y.club] || d.copas.champions?.campeon === y.club ? 4 : 0) + Math.abs(az.normal(2)) })))));
    const dt = grandes.flatMap((l) => l.tabla.slice(0, 5).map((y, k) => ({ c: d.clubes[y.id]!, n: 10 - k * 2 - d.clubes[y.id]!.rep * 0.22 + (d.copas.champions?.campeon === y.id ? 6 : 0) + az.normal(1) }))).sort((a, b) => b.n - a.n)[0]!.c;
    dar('dtfutbol', { n: dt.dt.n, club: dt.id, tu: false, puntos: 0 });
  });
  const nba = d.ligas.nba!, enNba = gente(nba), nivelNba = (y: EnLiga) => y.j.v + y.cifra(0) * 0.35 - (y.puesto - 1) * 0.35;
  de('baloncesto', () => {
    // Para los cuatro premios grandes hay que llegar a 65 partidos.
    const llegan = enNba.filter((y) => y.titular);
    dar('mvpnba', vota(llegan, nivelNba, 1.2));
    dar('defensor', vota(llegan, (y) => y.j.v * 0.8 + y.cifra(1) * 0.7 + (y.tu ? destaca('baloncesto', ['defensa', 'bloqueos', 'rebotes']) : az.normal(4)) - y.puesto * 0.1));
    dar('novatonba', vota(enNba.filter((y) => novato(y) && (!y.tu || minutos >= 0.4)), (y) => y.j.v + y.cifra(0) * 0.3));
    dar('sexto', vota(enNba.filter((y) => !y.titular && (!y.tu || minutos >= 0.3)), (y) => y.j.v + y.cifra(0) * 0.2 - y.puesto * 0.1));
    dar('mejorado', vota(llegan.filter((y) => (y.tu ? crecido('baloncesto') >= 3 : edadDe(y.j) >= 21 && edadDe(y.j) <= 26)), (y) => y.j.v * 0.4 + (y.tu ? crecido('baloncesto') : az.entero(1, 7)) * 2));
    if (nba.campeon) dar('mvpfinales', vota(enNba.filter((y) => y.club === nba.campeon && y.titular), (y) => y.j.v, 3));
    for (const [id, k] of [['anotador', 0], ['reboteador', 1], ['asistente', 2]] as const) { const y = lider(nba, k); dar(id, y, undefined, y ? ` (${String(y.puntos).replace('.', ',')} por partido)` : ''); }
    dar('dtnba', { n: d.clubes[nba.tabla[0]!.id]!.dt.n, club: nba.tabla[0]!.id, tu: false, puntos: 0 });
  });
  // Y los de la liga de tu país y la tuya.
  const tuya = ligaDeClub(mundo, tuClub(mundo)), pais = protagonista(mundo).paisId;
  for (const l of Object.values(d.ligas)) {
    if (l.id === 'nba' || l.nivel === 3 || !l.tabla.length || (l !== tuya && !(l.nivel === 1 && l.paisId === pais))) continue;
    const todos = gente(l);
    if (!todos.length) continue;
    const dentro = todos.filter((y) => y.titular), n = l.nombre, puestoDe = (p: number, claves: string[]) => vota(dentro.filter((y) => y.j.p === p), (y) => y.j.v + (y.tu ? destaca(l.deporte, claves) : 0) - y.puesto * 0.15);
    de(l.deporte, () => {
      dar('mvpliga', vota(dentro, (y) => y.j.v + y.cifra(0) * (l.deporte === 'futbol' ? 0.28 : 0.2) + puesto(y)), n);
      dar('novatoliga', vota(todos.filter((y) => novato(y) && (!y.tu || minutos >= 0.4)), (y) => y.j.v + y.cifra(0) * 0.2), n);
      if (l.deporte === 'futbol') {
        dar(({ laliga: 'pichichi', premier: 'botapremier', seriea: 'capocannoniere', bundesliga: 'canon' } as Record<string, PremioId>)[l.id] ?? 'goleador', lider(l, 0), n);
        dar(l.id === 'laliga' ? 'zamora' : 'porteroliga', valla(l), n);
      } else if (l.deporte === 'rugby') {
        dar('ensayos', lider(l, 0), n);
        // Votan entre todas las selecciones: fuera de tu liga también hay gente muy buena.
        const fuera = (nivel: number): Candidato => ({ n: nombreDe(az, az.elegir(['nz', 'za', 'ie', 'fr', 'gb'].filter((y) => y !== l.paisId)), d.sexo, d.anio - 26), tu: false, puntos: nivel + az.normal(2.5) }), dentroDe = (lista: EnLiga[]) => lista.filter((y) => y.j.v >= 74).map((y) => ({ n: y.j.n, club: y.club, tu: y.tu, puntos: y.j.v + az.normal(1.5) }));
        dar('worldrugby', mejor([fuera(87), ...dentroDe(dentro)]));
        dar('revelacionrugby', mejor([fuera(79), ...dentroDe(todos.filter((y) => novato(y) || edadDe(y.j) <= 21))]));
      } else if (l.deporte === 'voleibol') {
        dar('puntosvoley', lider(l, 0), n); dar('colocador', puestoDe(0, ['colocacion']), n); dar('rematador', puestoDe(1, ['remate']), n); dar('central', puestoDe(2, ['bloqueo']), n);
      } else if (l.deporte === 'beisbol') {
        const mlb = l.paisId === 'us';
        dar(mlb ? 'cyyoung' : 'lanzador', puestoDe(0, ['lanzamiento']), n);
        if (mlb) { dar('guante', puestoDe(1, ['recogida'])); dar('bate', puestoDe(1, ['bateo'])); }
      }
    });
  }

  // ── Circuitos
  for (const c of Object.values(d.circuitos)) {
    const orden = rankingDe(c), quien = (r: Rival | undefined, puntos = 0): Candidato | undefined => r && { n: r.n, tu: r.id === TU, puntos }, joven = (r: Rival, hasta: number) => d.anio - r.a < hasta;
    const elige = (lista: Rival[], puntos: (r: Rival) => number) => mejor(lista.map((r) => quien(r, puntos(r))!));
    const enPuntos = (r: Rival) => r.pts, primera = orden.filter((r) => (r.id === TU ? !antes(c.deporte).some((h) => h.club === 'Circuito profesional') : joven(r, 21)));
    /** Una parte del deporte: a ti te cuenta lo que sabes hacer; al resto, su nivel y su año. */
    const especial = (...claves: string[]) => elige(c.lista, (r) => r.v + (r.id === TU ? destaca(c.deporte, claves) : az.normal(4)) + az.normal(1.5));
    const gana = (prueba: string) => { const t = c.torneos.find((y) => y.nombre.startsWith(prueba)); return t && orden.find((r) => (r.id === TU ? t.campeon === TU || t.campeon === r.n : r.n === t.campeon)); };
    /** Las votaciones miran los puntos, las victorias y la cita más grande. */
    const votada = (grande: string, vale: number) => { const g = gana(grande), tope = Math.max(1, orden[0]!.pts); return elige(orden.slice(0, 12), (r) => (r.pts / tope) * 10 + c.torneos.filter((t) => t.campeon === r.n || (r.id === TU && t.campeon === TU)).length * 1.2 + (g === r ? vale : 0) + az.normal(0.8)); };
    const dePuntos: Partial<Record<DeporteId, PremioId>> = { tenis: 'uno', atletismo: 'diamante', natacion: 'copanatacion', ciclismo: 'uci', golf: 'fedex', automovilismo: 'f1', motociclismo: 'motogp', invierno: 'globo' };
    de(c.deporte, () => {
      dar(dePuntos[c.deporte]!, quien(orden[0]));
      if (c.deporte === 'tenis') {
        const slams = (r: Rival) => c.torneos.filter((t) => GRAND_SLAMS.some((g) => g.nombre === t.nombre) && (t.campeon === r.n || (r.id === TU && t.campeon === TU))).length;
        dar('itf', elige(orden.slice(0, 20), (r) => r.pts + slams(r) * 1500));
        dar('novatotenis', elige(primera.filter((r) => orden.indexOf(r) < 100), enPuntos));
        dar('mejoratenis', elige(orden.slice(0, 60).filter((r) => (r.id === TU ? crecido('tenis') >= 3 : joven(r, 27))), (r) => (r.id === TU ? crecido('tenis') : az.entero(1, 7)) + r.v * 0.05));
      } else if (c.deporte === 'atletismo') { dar('atleta', votada('Mundial', 4)); dar('emergente', elige(orden.filter((r) => joven(r, 20)), enPuntos)); }
      else if (c.deporte === 'natacion') { dar('nadador', votada('Mundial', 4)); dar('nadadormundial', quien(gana('Mundial'))); }
      else if (c.deporte === 'ciclismo') { dar('velo', votada('Tour de Francia', 4)); dar('montana', especial('montana')); dar('verde', especial('esprint')); dar('blanco', elige(orden.filter((r) => joven(r, 26)), (r) => r.v + az.normal(3))); }
      else if (c.deporte === 'golf') { dar('golfista', votada('Masters', 2)); dar('novatogolf', elige(primera, enPuntos)); dar('nelson', elige(c.lista, (r) => r.v + az.normal(1.5))); }
      else if (c.deporte === 'automovilismo') { dar('novatof1', elige(primera, enPuntos)); dar('pole', especial('frenada', 'trazada')); dar('vuelta', especial('ruedas', 'trazada')); }
      else if (c.deporte === 'motociclismo') { dar('novatomoto', elige(primera, enPuntos)); dar('clasificador', especial('frenada', 'curva')); }
      else if (c.deporte === 'invierno') { dar('descenso', especial('velocidad')); dar('eslalon', especial('giro')); }
    });
  }

  // ── Combate
  const ganados = at.combates.filter((y) => y.gana), nocauts = ganados.filter((y) => y.via === 'antes').length, perdidos = at.combates.filter((y) => y.gana === false).length;
  for (const deporte of ['boxeo', 'mma'] as const) de(deporte, () => {
    const suyos = Object.values(d.divisiones).filter((y) => y.deporte === deporte).flatMap((y) => rankingDe(y).slice(0, 12).map((r) => ({ r, cinturones: Object.values(y.campeones).filter((k) => k === r.id).length })));
    dar(deporte === 'boxeo' ? 'boxeador' : 'luchador', mejor(suyos.filter(({ r }) => r.id !== TU || ganados.length).map(({ r, cinturones }) => ({ n: r.n, tu: r.id === TU, puntos: r.v + cinturones * 2 + (r.id === TU ? ganados.length - perdidos * 4 + ganados.filter((y) => y.titulo).length * 1.5 - 1.5 : 0) + az.normal(1.5) }))));
    const tuyo = at.deporte === deporte && !!at.individual && at.individual.circuito !== 'aficionado', yo = protagonista(mundo), mio = (puntos: number): Candidato[] => [{ n: nombreCompleto(yo), tu: true, puntos }];
    const mayor = tuyo && at.individual!.circuito === 'mayor';
    dar(deporte === 'boxeo' ? 'nocaut' : 'finalizacion', mejor([...suyos.filter(({ r }) => r.id !== TU).map(({ r }) => ({ n: r.n, tu: false, puntos: r.v * 0.3 + az.normal(4) })), ...(mayor && nocauts ? mio(at.nivel * 0.3 + nocauts * 2.5 + az.normal(4)) : [])]));
    const edad = d.anio - yo.nacimiento.anio, promete = deporte === 'boxeo' ? tuyo && edad <= 25 && !at.record.d && !perdidos && ganados.length >= 2 : mayor && !!ganados.length && !perdidos && d.anio - at.individual!.desde <= 2;
    dar(deporte === 'boxeo' ? 'promesa' : 'revelacionmma', mejor([...Object.values(d.divisiones).filter((y) => y.deporte === deporte).flatMap((y) => y.lista).filter((r) => r.id !== TU && d.anio - r.a <= 25).map((r) => ({ n: r.n, tu: false, puntos: r.v * 0.5 + az.normal(4) })), ...(promete ? mio(at.nivel * 0.5 + 6 + az.normal(4)) : [])]));
  });
  d.premios = [...d.premios.filter((p) => p.anio > d.anio - 3), ...nuevos];
}

/** El año deportivo se cierra: si te quedaba algo sin decidir, se juega solo. */
export function cerrarAnio(mundo: Mundo) {
  const d = datos(mundo), az = dado(mundo);
  for (let k = 0; k < 12 && d.tuyos.pendientes.length; k++) jugarEncuentro(mundo, d.tuyos.pendientes[0]!, 0);
  const abiertas = Object.values(d.ligas).filter((l) => !l.cerrada && l.tabla.length);
  for (const l of abiertas) if (zonas(l).fase && !(d.copas[`fase-${l.id}`]?.anio === l.anio)) resolverLiga(mundo, az, l);
  if (d.tuyos.pendientes.length) return;
  if (!abiertas.length) return;
  for (const l of abiertas) cerrarLiga(mundo, az, l.id);
  repartirPremios(mundo, az);
  repartirPlazas(mundo);
}

/** En estos deportes no hay empates: se juega la prórroga. */
const desempatar = (az: Azar, id: DeporteId, a: number, b: number): [number, number] => (a !== b || id === 'futbol' || id === 'rugby' ? [a, b] : az.ocurre(0.5) ? [a + (id === 'baloncesto' ? 4 : 1), b] : [a, b + (id === 'baloncesto' ? 4 : 1)]);
/** Sets que hacen falta para ganar un partido de tenis. */
export const setsDe = (e: Encuentro) => { const t = TORNEOS.find((x) => x.id === e.comp)!; return (e.ronda ?? 2) > 32 || t.tamano < 128 ? 2 : 3; };
/** Lo que pasa en un encuentro tuyo. Con `hecho`, lo que ya has jugado; sin él, se resuelve solo. */
export interface Desenlace { gana: boolean | null; gf?: number; gc?: number; via?: 'puntos' | 'antes'; puesto?: number }
export function jugarEncuentro(mundo: Mundo, e: Encuentro, ventaja: number, hecho?: Desenlace): Desenlace {
  const d = datos(mundo), az = dado(mundo), at = mundo.datos.atleta;
  d.tuyos.pendientes = d.tuyos.pendientes.filter((x) => x !== e);
  if (e.tipo === 'liga' || e.tipo === 'final') {
    const yo = tuClub(mundo);
    if (!yo) return { gana: null };
    const mio = d.clubes[yo]!, f = deportePorId(mio.deporte), tuyo = fuerzaDe(mio) + ventaja, suyo = fuerzaDe(d.clubes[e.rival] ?? mio);
    if (e.tipo === 'final') {
      const serie = e.comp.startsWith('fase-'), copa = (d.copas[e.comp] = copiar(d.copas[e.comp]!));
      let gf = 0, gc = 0;
      if (hecho && serie) { const otros = az.entero(1, 3); if (hecho.gana || (hecho.gana === null && az.ocurre(0.5))) [gf, gc] = [4, otros]; else [gf, gc] = [otros, 4]; }
      else if (serie) while (gf < 4 && gc < 4) { const [a, b] = marcador(az, f, tuyo, suyo, (gf + gc) % 2 ? -0.6 : 0.6); if (a > b) gf++; else gc++; }
      else { [gf, gc] = hecho ? [hecho.gf!, hecho.gc!] : marcador(az, f, tuyo, suyo, 0); if (gf === gc) { if (az.ocurre(limitar(0.5 + (tuyo - suyo) / 60, 0.15, 0.85))) gf++; else gc++; } }
      const gana = gf > gc;
      copa.fases[gana ? e.rival : yo] = 'Final';
      coronar(mundo, copa, gana ? yo : e.rival);
      d.tuyos.jugados.push({ comp: e.comp, rival: e.rival, casa: e.casa, gf, gc, clave: true });
      if (gana) at.titulos.push(copa.nombre);
      return { gana, gf, gc };
    }
    const [x, y] = e.casa ? marcador(az, f, tuyo, suyo) : marcador(az, f, suyo, tuyo), [gf, gc] = hecho ? desempatar(az, f.id, hecho.gf!, hecho.gc!) : e.casa ? [x, y] : [y, x], l = tocarLiga(mundo, e.comp);
    apuntar(l.tabla.find((r) => r.id === yo)!, l.deporte, gf, gc);
    apuntar(l.tabla.find((r) => r.id === e.rival)!, l.deporte, gc, gf);
    ordenar(l.tabla);
    d.tuyos.jugados.push({ comp: e.comp, rival: e.rival, casa: e.casa, gf, gc, clave: true });
    return { gana: gf === gc ? null : gf > gc, gf, gc };
  }
  if (e.tipo === 'torneo') {
    const c = tocarCircuito(mundo, 'tenis'), t = TORNEOS.find((x) => x.id === e.comp)!, vivos = at.cuadros[t.id]!, yo = c.lista.find((x) => x.id === TU)!, rival = c.lista.find((x) => x.id === e.rival)!;
    const gana = hecho ? !!hecho.gana : ganaPunto(az, { ...yo, v: yo.v + ventaja }, rival, t.sup), cae = gana ? rival : yo, por = new Map(c.lista.map((x) => [x.id, x]));
    delete at.cuadros[t.id];
    cae.pts += t.puntos[Math.round(Math.log2(vivos.length))] ?? 0;
    if (!gana) at.rondas.push([t.nombre, RONDAS[vivos.length]!]);
    const pasan: string[] = [];
    for (let k = 0; k < vivos.length / 2; k++) {
      const a = por.get(vivos[k]!)!, b = por.get(vivos[vivos.length - 1 - k]!)!;
      if (a.id === TU || b.id === TU) { pasan.push(gana ? TU : rival.id); continue; }
      const g = ganaPunto(az, a, b, t.sup) ? a : b;
      (g === a ? b : a).pts += t.puntos[Math.round(Math.log2(vivos.length))] ?? 0;
      pasan.push(g.id);
    }
    const sets = setsDe(e), mal = hecho ? Math.min(hecho.gf!, hecho.gc!) : az.entero(0, 1);
    if (pasan.length === 1) proclamar(mundo, c, t, pasan[0]!); else jugarCuadro(mundo, az, c, t, pasan);
    return { gana, gf: gana ? sets : mal, gc: gana ? mal : sets };
  }
  if (e.tipo === 'prueba') {
    const puesto = correrPrueba(az, tocarCircuito(mundo, e.comp), e.nombre, ventaja, hecho?.puesto);
    at.rondas.push([e.nombre, `puesto ${puesto}`]);
    if (puesto === 1) at.titulos.push(e.nombre);
    return { gana: puesto <= 3, puesto };
  }
  // Un combate: si es del ranking, mueve la clasificación.
  const { gana, via } = hecho ? { gana: hecho.gana, via: hecho.via! } : resolverCombate(az, at.nivel - at.merma + ventaja, e.rivalNivel), div = d.divisiones[e.comp] && tocarDivision(mundo, e.comp);
  const yo = div?.lista.find((x) => x.id === TU), rival = div?.lista.find((x) => x.id === e.rival);
  if (div && yo && rival) {
    cobrar(gana === false ? rival : yo, gana === false ? yo : rival, gana === null);
    if (e.titulo) { if (gana) { if (div.campeones[e.titulo] !== TU) { div.campeones[e.titulo] = TU; at.titulos.push(`Título ${e.titulo === 'UFC' ? 'de la UFC' : `mundial ${e.titulo}`} del peso ${div.peso.toLowerCase()}`); } } else if (gana === false && div.campeones[e.titulo] === TU) div.campeones[e.titulo] = rival.id; }
  }
  at.combates.push({ rival: e.rivalNombre, gana, via, bolsa: bolsaDe(e.puesto ?? 0, !!e.titulo, at.deporte === 'mma'), ...(e.titulo && { titulo: e.titulo }) });
  return { gana, via };
}

/** Pone las ligas reales que le faltan a una partida empezada antes de que existieran. */
export function anadirLigas(mundo: Mundo) {
  const d = datos(mundo), az = dado(mundo);
  for (const [pais, id] of Object.entries(DE_PAIS)) {
    const antes = d.ligas[id], suya = tuClub(mundo), n = LIGAS[id].equipos;
    if (antes && antes.equipos.every((x) => x === suya || x.startsWith(`${id}-`)) && antes.equipos.length === n && antes.equipos.every((x) => d.clubes[x])) continue;
    if (antes && !['saudi', 'argentina', 'brasileirao'].includes(id)) continue;
    // Si ya estabas en su liga, ocupas la plaza del más modesto.
    const lista = [...CLUBES[id]].sort((a, b) => b.nivel - a.nivel), dentro = !!suya && !!antes?.equipos.includes(suya);
    const entran = dentro ? lista.slice(0, -1) : lista;
    for (const x of lista) d.clubes[x.id] = clubReal(az, x, id, mundo.anio, d.sexo);
    d.ligas[id] = { ...(antes ?? { id, deporte: 'futbol' as const, paisId: pais, nivel: 1 as const, anio: mundo.anio, tabla: [], lideres: [], campeon: null, campeones: [], cerrada: true }), nombre: LIGAS[id].nombre, equipos: [...entran.map((x) => x.id), ...(dentro ? [suya!] : [])] };
    const dos = idLiga('futbol', pais, 2);
    if (!d.ligas[dos]) crearLiga(mundo, az, dos, 'futbol', pais, 2, false);
    if (dentro) {
      const l = tocarLiga(mundo, dos), peor = [...l.equipos].filter((x) => x !== suya).sort((a, b) => d.clubes[a]!.rep - d.clubes[b]!.rep)[0]!;
      l.equipos = l.equipos.map((x) => (x === peor ? lista.at(-1)!.id : x));
      delete d.clubes[peor];
    }
  }
}

/** Un mundo deportivo recién estrenado. También sirve para convertir partidas antiguas. */
export function iniciarDeportes(mundo: Mundo, sexo: Sexo) {
  const d: Mundo['datos']['deportes'] = { azar: (mundo.semilla ^ 0x5bd1e995) | 0, anio: mundo.anio, sexo, clubes: {}, ligas: {}, copas: {}, circuitos: {}, divisiones: {}, europa: { champions: [], europa: [] }, premios: [], tuyos: { jugados: [], pendientes: [] } };
  mundo.datos.deportes = d;
  const az = dado(mundo), { anio } = mundo;
  for (const [id, lista] of Object.entries(CLUBES) as [LigaReal, FichaClub[]][]) {
    for (const x of lista) d.clubes[x.id] = clubReal(az, x, id, anio, sexo);
    d.ligas[id] = { id, deporte: id === 'nba' ? 'baloncesto' : 'futbol', paisId: LIGAS[id].paisId, nivel: 1, nombre: LIGAS[id].nombre, anio, equipos: lista.map((x) => x.id), tabla: [], lideres: [], campeon: null, campeones: [], cerrada: true };
  }
  for (const pais of Object.keys(DE_PAIS)) crearLiga(mundo, az, idLiga('futbol', pais, 2), 'futbol', pais, 2, false);
  for (const [n, ciudad, nivel, colores] of INVITADOS) d.clubes[`invitado:${n}`] = { id: `invitado:${n}`, nombre: n, ciudad, ciudadId: null, paisId: '', colores, deporte: 'futbol', rep: nivel, forma: 0, dt: entrenadorNuevo(az, 'pt', nivel, anio, sexo), plantilla: [], historial: [], titulos: {} };
  d.europa.champions = [...CHAMPIONS_2026, ...INVITADOS.map(([n]) => `invitado:${n}`)];
  d.europa.europa = [...Object.keys(PLAZAS_CHAMPIONS).flatMap((l) => d.ligas[l]!.equipos.filter((x) => !CHAMPIONS_2026.includes(x)).sort((a, b) => d.clubes[b]!.rep - d.clubes[a]!.rep).slice(0, 3)), `invitado:${INVITADOS.at(-1)![0]}`];
  for (const f of DEPORTES) if (f.formato === 'cuadro' || f.formato === 'pruebas') d.circuitos[f.id] = crearCircuito(az, f.id, anio, sexo);
  for (const x of ['boxeo', 'mma'] as const) for (const [peso, kilos] of PESOS_DE(x, sexo)) d.divisiones[`${x}-${peso}`] = crearDivision(az, x, peso, kilos, anio, sexo);
}

/** Lo que has hecho sin que haga falta decidir nada: cuando no compites, el año se cierra solo. */
export const deportes: Sistema = {
  id: 'deportes',

  poblar: ({ mundo }) => iniciarDeportes(mundo, protagonista(mundo).sexo),

  copia: (d: Mundo['datos']['deportes']) => ({ ...d, clubes: { ...d.clubes }, ligas: { ...d.ligas }, copas: { ...d.copas }, circuitos: { ...d.circuitos }, divisiones: { ...d.divisiones }, europa: { ...d.europa }, tuyos: { ...copiar(d.tuyos) } }),

  anual(ctx) {
    const { mundo } = ctx, d = datos(mundo);
    if (protagonista(mundo).fallecimiento) return;
    cerrarAnio(mundo);
    d.anio = mundo.anio;
    d.tuyos = { jugados: [], pendientes: [] };
    const az = dado(mundo);
    mercadoDeVerano(mundo, az);
    for (const id of Object.keys(d.ligas)) jugarLiga(mundo, az, id);
    jugarCopas(mundo, az);
    for (const c of Object.values(d.circuitos)) {
      const x = tocarCircuito(mundo, c.deporte);
      x.lista = envejecerLista(az, c.deporte, x.lista, mundo.anio, d.sexo);
      if (c.deporte === 'tenis') jugarTenis(mundo, az); else jugarPruebas(mundo, az, c.deporte);
    }
    for (const id of Object.keys(d.divisiones)) {
      const x = tocarDivision(mundo, id);
      x.lista = envejecerLista(az, x.deporte, x.lista, mundo.anio, d.sexo);
      sinVacantes(x);
      jugarDivision(mundo, az, id);
    }
    prepararCombates(mundo, az);
    if (d.tuyos.pendientes.length) ctx.emitir('deportes.encuentro', {}); else cierra(ctx);
  },

  /** Quien hereda la partida ve las competiciones de su sexo. */
  continua({ mundo }) {
    const d = datos(mundo), { sexo } = protagonista(mundo);
    if (d.sexo !== sexo) return iniciarDeportes(mundo, sexo);
    d.tuyos = { jugados: [], pendientes: [] };
    for (const id of Object.keys(d.clubes)) if (d.clubes[id]!.plantilla.some((j) => j.id)) { const c = tocarClub(mundo, id); c.plantilla = c.plantilla.map((j) => (j.id === TU ? crearJugador(dado(mundo), deportePorId(c.deporte), c, j.p, mundo.anio, sexo) : { n: j.n, p: j.p, v: j.v, a: j.a })); delete c.dt.id; }
    for (const id of Object.keys(d.circuitos)) if (tuPuesto(d.circuitos[id])) { const c = tocarCircuito(mundo, id); c.lista = c.lista.filter((x) => x.id !== TU); }
    for (const id of Object.keys(d.divisiones)) if (tuPuesto(d.divisiones[id])) { const x = tocarDivision(mundo, id); x.lista = x.lista.filter((y) => y.id !== TU); sinVacantes(x); }
  },

  escucha: {
    'deportes.cierra': (ctx) => cierra(ctx),
  },
};
/** Cierra el año si ya no queda nada por decidir; en baloncesto todavía puede faltar la final. */
function cierra(ctx: Parameters<NonNullable<Sistema['anual']>>[0]) {
  const { mundo } = ctx, d = datos(mundo), az = dado(mundo);
  if (d.tuyos.pendientes.length) return;
  for (const l of Object.values(d.ligas)) if (!l.cerrada && zonas(l).fase && d.copas[`fase-${l.id}`]?.anio !== l.anio) resolverLiga(mundo, az, l);
  if (!d.tuyos.pendientes.length) cerrarAnio(mundo);
  ctx.emitir(d.tuyos.pendientes.length ? 'deportes.encuentro' : 'deportes.cerrado', {});
}
/** Sales de un equipo, de un ranking o de una categoría. */
export function salirDe(mundo: Mundo, clubId: string) {
  if (!hayClub(mundo, clubId)) return;
  const c = tocarClub(mundo, clubId), f = deportePorId(c.deporte);
  c.plantilla = c.plantilla.map((j) => (j.id === TU ? crearJugador(dado(mundo), f, c, j.p, mundo.anio, datos(mundo).sexo) : { n: j.n, p: j.p, v: j.v, a: j.a }));
  delete c.dt.id;
}
export function entrarEn(mundo: Mundo, clubId: string, yo: Jugador) {
  let c = tocarClub(mundo, clubId);
  if (!c.plantilla.length) c = datos(mundo).clubes[clubId] = llenar(dado(mundo), c, mundo.anio, datos(mundo).sexo);
  const sale = c.plantilla.filter((j) => j.p === yo.p && !j.id).sort((a, b) => a.v - b.v)[0]!;
  c.plantilla[c.plantilla.indexOf(sale)] = yo;
}
export { nombreDe as nombreAjeno };
