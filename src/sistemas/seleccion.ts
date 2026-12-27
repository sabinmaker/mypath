/** Competir con tu país: quién te llama, los torneos y lo que decides en ellos. También decide quién gana los que se juegan sin ti. */
import { deportePorId, DEPORTES, type DeporteId } from '../datos/deportes/deportes';
import { conSeleccion, EDAD_FUTBOL_OLIMPICO, esOlimpico, fuerzaSeleccion, nombreSeleccion, paisDeSeleccion, regionDe, RONDA, sedeDe, seleccionDe, selecciones, torneosDe, type Region, type TorneoSeleccion } from '../datos/deportes/selecciones';
import { edadDe, nombreCompleto, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { Azar } from '../motor/azar';
import { motivoAusente } from './ausencia';
import { lesionQueLimita } from './atencion';
import { enCompeticion, esProfesional, sancionado } from './atleta';
import { marcador, TU } from './deportes';
import { equipoEscolar } from './escolares';
import { renta } from './lugar';
import { teAfecta } from './normas';
import { ciudadNatal } from './personas';
import { limitar } from './salud';
import { jugar, notaDe, prepararPartido, preguntas, resultadoDe, textoJugada, type Partido } from './partido';

interface Llamada { pais: string; torneos: string[]; absoluta: boolean }
interface EnJuego { id: string; vivos: string[]; ronda: number; ventaja: number; guarda: boolean; marcas: string[]; partido?: Partido; dicho?: string }
export interface TorneoJugado { anio: number; id: string; nombre: string; puesto: string; gana?: true; medalla?: 1 | 2 | 3; marcas: string[]; pais: string }
export interface TuSeleccion {
  /** Vacío mientras no hayas aceptado ninguna. */
  pais: string; desde: number;
  /** Has debutado con los mayores: ya no se puede cambiar de país. */
  absoluta?: true;
  /** Has pedido que no te llamen. */
  fuera?: true;
  partidos: number; goles: number;
  /** El último año en que te llamaron. */
  ultima: number;
  torneos: TorneoJugado[];
  llaman?: Llamada[]; porJugar: string[]; enJuego?: EnJuego;
}
/** Quién ha ganado cada torneo de selecciones. `quien`, en los que gana una persona. */
export interface Ganador { anio: number; id: string; deporte: DeporteId; pais: string; quien?: string; tu?: true }

declare module '../motor/tipos' {
  interface Eventos { 'seleccion.estado': { que: 'renuncia' | 'vuelve' } }
}

const datos = (mundo: Mundo) => mundo.datos.atleta;
const sexoDe = (mundo: Mundo): Sexo => mundo.datos.deportes.sexo;
const logistica = (x: number) => 1 / (1 + Math.exp(-x));
const porCruces = (t: TorneoSeleccion) => !!(t.cruces || t.fijos);
export const nombreEquipo = (id: string, deporte: DeporteId, torneo = '') => (esOlimpico(torneo) ? nombreSeleccion(paisDeSeleccion(id), 'atletismo') : nombreSeleccion(id, deporte));
const conAnio = (t: TorneoSeleccion, anio: number) => `${t.nombre} de ${anio}`;
const articulo = (nombre: string) => (/^Juegos/.test(nombre) ? 'los' : /^(Eurocopa|Copa|Liga|Billie)/.test(nombre) ? 'la' : 'el');
const en = (nombre: string) => `${articulo(nombre)} ${nombre}`;

// ───────── Quién juega cada torneo ─────────
/** Lo que pasa sin ti usa su propio azar: así no cambia el resto de tu vida. */
const aparte = (ctx: Contexto, clave: string): Contexto => ({ ...ctx, azar: new Azar({ azar: [...`${clave}:${ctx.mundo.anio}`].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, ctx.mundo.semilla ^ 0x2f6e2b1) }) });
function participantes(ctx: Contexto, t: TorneoSeleccion, deporte: DeporteId, sexo: Sexo): string[] {
  // Siempre los mismos en cada edición, se pregunten las veces que se pregunten.
  const { azar } = aparte(ctx, `plazas:${t.id}:${deporte}`);
  if (t.fijos) return t.fijos;
  const todas = selecciones(deporte).filter((x) => (!t.regiones || t.regiones.includes(regionDe(x))) && (!esOlimpico(t.id) || x.length === 2)).map((id) => ({ id, v: fuerzaSeleccion(deporte, id, sexo) + azar.normal(2.5) })).sort((a, b) => b.v - a.v);
  if (!t.reparto) return todas.slice(0, t.plazas ?? 40).map((x) => x.id);
  return (Object.entries(t.reparto) as [Region, number][]).flatMap(([r, n]) => todas.filter((x) => regionDe(x.id) === r).slice(0, n)).map((x) => x.id);
}
const masFuerte = (ctx: Contexto, lista: string[], deporte: DeporteId, sexo: Sexo, afina: number) => ctx.azar.elegirPorPeso(lista.map((id) => ({ id, peso: Math.exp((fuerzaSeleccion(deporte, id, sexo) - 80) / afina) }))).id;
function apuntarGanador(mundo: Mundo, g: Omit<Ganador, 'anio'>) {
  const d = mundo.datos.deportes;
  d.selecciones = [...(d.selecciones ?? []).filter((x) => x.anio > mundo.anio - 4 && !(x.anio === mundo.anio && x.id === g.id && x.deporte === g.deporte)), { anio: mundo.anio, ...g }];
}
/** Un torneo que se juega sin ti. */
function otroGana(vida: Contexto, t: TorneoSeleccion, deporte: DeporteId, sin?: string) {
  const ctx = aparte(vida, `gana:${t.id}:${deporte}`), { mundo, azar } = ctx, sexo = sexoDe(mundo), base = { id: t.id, deporte };
  if (t.joven) return;
  if (porCruces(t)) return apuntarGanador(mundo, { ...base, pais: masFuerte(ctx, participantes(ctx, t, deporte, sexo).filter((x) => x !== sin), deporte, sexo, 4) });
  const lista = (mundo.datos.deportes.circuitos[deporte]?.lista ?? []).filter((x) => x.id !== TU && (!t.regiones || t.regiones.includes(regionDe(x.pais)))).map((x) => ({ x, v: x.v + azar.normal(5) })).sort((a, b) => b.v - a.v);
  if (lista[0]) apuntarGanador(mundo, { ...base, pais: lista[0].x.pais, quien: lista[0].x.n });
}

// ───────── La convocatoria ─────────
/** De 0 a 1, lo cerca que estás de que te llamen. */
function posibilidad(mundo: Mundo, pais: string, t?: TorneoSeleccion): number {
  const at = datos(mundo), edad = edadDe(mundo, protagonista(mundo)), fuerza = fuerzaSeleccion(at.deporte!, pais, sexoDe(mundo));
  const olimpico = t && esOlimpico(t.id) && at.deporte === 'futbol' && sexoDe(mundo) === 'hombre' ? (edad <= EDAD_FUTBOL_OLIMPICO ? -8 : 4) : 0;
  return logistica((enCompeticion(mundo) - fuerza + (t?.joven ? 24 : 3) - olimpico) / 1.8);
}
/** El nivel con el que suelen llamar. */
export const nivelConvocatoria = (mundo: Mundo, pais: string) => Math.round(fuerzaSeleccion(datos(mundo).deporte!, pais, sexoDe(mundo)) - 3);
/** Los países con los que podrías competir. */
export function tusSelecciones(mundo: Mundo): string[] {
  const at = datos(mundo), natal = ciudadNatal(protagonista(mundo));
  if (!at.deporte) return [];
  return at.seleccion?.absoluta ? [at.seleccion.pais] : [...new Set(mundo.datos.residencia.nacionalidades.map((p) => seleccionDe(p, at.deporte!, natal)))].filter((x) => selecciones(at.deporte!).includes(x));
}
const disponible = (mundo: Mundo) => { const at = datos(mundo); return !!at.deporte && conSeleccion(at.deporte) && (!!at.equipo || !!at.individual) && !equipoEscolar(mundo) && !at.seleccion?.fuera && !sancionado(mundo) && !protagonista(mundo).fallecimiento && !motivoAusente(mundo) && !teAfecta(mundo, 'salir'); };

function convocar(ctx: Contexto) {
  const { mundo, azar } = ctx, at = datos(mundo), sexo = sexoDe(mundo), edad = edadDe(mundo, protagonista(mundo)), contigo = new Map<string, string[]>(), llaman: Llamada[] = [];
  if (at.seleccion) { delete at.seleccion.llaman; delete at.seleccion.enJuego; at.seleccion.porJugar = []; }
  if (disponible(mundo) && edad >= 15) {
    const deporte = at.deporte!, hay = torneosDe(deporte, sexo, mundo.anio);
    for (const t of hay) contigo.set(t.id, participantes(ctx, t, deporte, sexo));
    for (const pais of tusSelecciones(mundo)) {
      const van = hay.filter((t) => contigo.get(t.id)!.includes(esOlimpico(t.id) ? paisDeSeleccion(pais) : pais)), jovenes = van.filter((t) => t.joven && !at.seleccion?.absoluta && edad >= t.joven[0] && edad <= t.joven[1] && at.equipo && azar.ocurre(posibilidad(mundo, pais, t)));
      const mayores = van.filter((t) => !t.joven && !esOlimpico(t.id)), juegos = van.filter((t) => esOlimpico(t.id) && azar.ocurre(posibilidad(mundo, pais, t))), absoluta = azar.ocurre(posibilidad(mundo, pais));
      const equipo = deportePorId(deporte).formato === 'equipo', torneos = [...(absoluta ? mayores : []), ...juegos, ...(absoluta ? [] : jovenes)].map((t) => t.id);
      if (torneos.length || (absoluta && equipo)) llaman.push({ pais, torneos, absoluta: absoluta || (juegos.length > 0 && !(equipo && deporte === 'futbol' && sexo === 'hombre')) });
    }
  }
  const tuyos = new Set(llaman.flatMap((x) => x.torneos));
  for (const f of DEPORTES) if (conSeleccion(f.id)) for (const t of torneosDe(f.id, sexo, mundo.anio)) if (!(f.id === at.deporte && tuyos.has(t.id))) otroGana(ctx, t, f.id);
  const s = at.seleccion;
  if (!llaman.length) { if (s?.pais && s.ultima === mundo.anio - 1 && !s.fuera && at.deporte && (at.equipo || at.individual) && !sancionado(mundo)) ctx.emitir('diario.anotar', { texto: `Este año la selección de ${nombreSeleccion(s.pais, at.deporte)} no te ha llamado. Has visto la lista dos veces, por si acaso.` }); return; }
  const deporte = at.deporte!, lesion = lesionQueLimita(mundo);
  if (lesion && lesion.falta > 45) { for (const id of tuyos) sinTi(ctx, id); return ctx.emitir('diario.anotar', { texto: `${nombreSeleccion(llaman[0]!.pais, deporte)} contaba contigo, pero la lesión te deja fuera de la convocatoria. Lo has visto desde el sofá, con el hielo puesto.`, importante: true }); }
  if (s?.pais && (s.absoluta || !llaman.some((x) => x.absoluta)) && llaman.some((x) => x.pais === s.pais)) { for (const id of tuyos) if (!llaman.find((x) => x.pais === s.pais)!.torneos.includes(id)) sinTi(ctx, id); return acudir(ctx, llaman.find((x) => x.pais === s.pais)!); }
  at.seleccion = { ...(s ?? { pais: '', desde: 0, partidos: 0, goles: 0, ultima: 0, torneos: [], porJugar: [] }), llaman };
  const nombres = llaman.map((x) => nombreSeleccion(x.pais, deporte)), mayor = llaman.some((x) => x.absoluta), torneo = torneosDe(deporte, sexo, mundo.anio).find((x) => x.id === llaman[0]!.torneos[0]);
  ctx.emitir('decision.plantear', {
    origen: 'seleccion', sucesoId: 'llamada', espera: true,
    texto: `${llaman.length > 1 ? `Te han llamado ${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}. Solo puedes elegir una.` : `${mayor ? 'Te llama la selección' : 'Te llama la selección juvenil'} de ${nombres[0]}${torneo ? ` para ${en(conAnio(torneo, mundo.anio))}` : ''}.`}${mayor && mundo.datos.residencia.nacionalidades.length > 1 ? ' Cuando debutes con los mayores ya no podrás cambiar de país.' : ''}`,
    opciones: [...llaman.map((x) => ({ id: `si:${x.pais}`, texto: `Ir con ${nombreSeleccion(x.pais, deporte)}` })), { id: 'no', texto: 'Decir que no', detalle: 'Podrán volver a llamarte otro año' }],
  });
}
/** Te quedas sin lo que te faltara por jugar, y lo juegan los demás. */
export function abandonar(ctx: Contexto) {
  const { mundo } = ctx, at = datos(mundo), s = at.seleccion;
  if (!s) return;
  s.porJugar = []; delete s.enJuego; delete s.llaman;
  const hechos = mundo.datos.deportes.selecciones ?? [];
  if (at.deporte) for (const t of torneosDe(at.deporte, sexoDe(mundo), mundo.anio)) if (!hechos.some((x) => x.anio === mundo.anio && x.id === t.id && x.deporte === at.deporte && !x.tu)) otroGana(ctx, t, at.deporte, s.pais);
}
/** Se juega aunque tú no estés. */
function sinTi(ctx: Contexto, id: string) {
  const { mundo } = ctx, deporte = datos(mundo).deporte, t = deporte && torneosDe(deporte, sexoDe(mundo), mundo.anio).find((x) => x.id === id);
  if (t) otroGana(ctx, t, deporte);
}
const papelDe = (mundo: Mundo, pais: string) => (enCompeticion(mundo) >= fuerzaSeleccion(datos(mundo).deporte!, pais, sexoDe(mundo)) - 1 ? 1 : 0.5);
/** Los goles que caen en tu cuenta. Solo se llevan en fútbol. */
function golesTuyos({ mundo, azar }: Contexto, gf: number, papel: number): number {
  const at = datos(mundo), p = [0, 0.03, 0.1, 0.27][at.posicion] ?? 0;
  if (at.deporte !== 'futbol') return 0;
  let n = 0;
  for (let k = 0; k < gf; k++) if (azar.ocurre(p * papel)) n++;
  return n;
}
function acudir(ctx: Contexto, x: Llamada) {
  const { mundo, azar } = ctx, at = datos(mundo), s = at.seleccion!, deporte = at.deporte!, debut = x.absoluta && !s.absoluta, nombre = nombreSeleccion(x.pais, deporte);
  if (!s.pais || s.pais !== x.pais) Object.assign(s, { pais: x.pais, desde: mundo.anio });
  if (x.absoluta) s.absoluta = true;
  s.ultima = mundo.anio;
  delete s.llaman;
  if (debut) {
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 14 });
    ctx.emitir('reputacion.cambia', { puntos: 5 });
    ctx.emitir('diario.anotar', { texto: `Has debutado con la selección de ${nombre}. Ha sonado el himno y se te ha olvidado la letra que llevas cantando toda la vida.`, importante: true });
  }
  // Los partidos de clasificación y los amistosos de todo el año.
  if (x.absoluta && deportePorId(deporte).formato === 'equipo') {
    const n = Math.round(azar.entero(3, 8) * papelDe(mundo, x.pais));
    let goles = 0;
    for (let k = 0; k < n; k++) goles += golesTuyos(ctx, azar.entero(0, 3), papelDe(mundo, x.pais));
    s.partidos += n; s.goles += goles;
    if (!debut) ctx.emitir('diario.anotar', { texto: `${nombre} te ha llamado para ${n} ${n === 1 ? 'partido' : 'partidos'} de este año${goles ? ` y has marcado ${goles} ${goles === 1 ? 'gol' : 'goles'}` : ''}.`, menor: true });
  }
  s.porJugar = x.torneos;
  siguiente(ctx);
}

// ───────── Los torneos ─────────
const actual = (mundo: Mundo, id: string) => { const at = datos(mundo); return at.deporte ? torneosDe(at.deporte, sexoDe(mundo), mundo.anio).find((x) => x.id === id) : undefined; };
function siguiente(ctx: Contexto) {
  const { mundo } = ctx, at = datos(mundo), s = at.seleccion!, id = s.porJugar.shift(), t = id && actual(mundo, id);
  if (!t) return;
  if (!t.grande) return empezar(ctx, t, 0, false);
  const pais = nombreEquipo(s.pais, at.deporte!, t.id), sede = sedeDe(t.id, mundo.anio), equipo = porCruces(t), papel = papelDe(mundo, s.pais);
  ctx.emitir('decision.plantear', {
    origen: 'seleccion', sucesoId: `torneo:${t.id}`, espera: true,
    texto: `${pais} te convoca para ${en(conAnio(t, mundo.anio))}${sede ? `, en ${sede}` : ''}. ${equipo ? (papel === 1 ? 'Cuentan contigo como titular.' : 'Vas para salir desde el banquillo.') : 'Vas a competir con los mejores.'}${at.fatiga > 55 ? ' Llegas con las piernas cargadas.' : ''}`,
    opciones: [
      { id: 'todas', texto: 'Darlo todo desde el primer día', detalle: 'Rindes más, y te cansas y te arriesgas más' },
      { id: 'guardar', texto: 'Guardar fuerzas para el final', detalle: 'Sales más flojo y llegas mejor a lo decisivo' },
      { id: 'no', texto: 'Renunciar para descansar', detalle: at.equipo ? 'Tu club lo agradecerá. Tu país, no tanto' : 'Llegas fresco a tu temporada. En tu país no gusta' },
    ],
  });
}
/** Lo que vale tu equipo contigo dentro. */
const conmigo = (mundo: Mundo, extra: number) => { const at = datos(mundo), { pais } = at.seleccion!, fuerza = fuerzaSeleccion(at.deporte!, pais, sexoDe(mundo)), solo = deportePorId(at.deporte!).formato === 'equipo' ? 0.14 : 0.4; return fuerza + (enCompeticion(mundo) - fuerza) * solo + extra; };
function partido(ctx: Contexto, rival: string, extra: number, empate: boolean): { gf: number; gc: number; gana: boolean | null } {
  const { mundo, azar } = ctx, at = datos(mundo), s = at.seleccion!, f = deportePorId(at.deporte!), tuyo = conmigo(mundo, extra), suyo = fuerzaSeleccion(f.id, rival, sexoDe(mundo));
  let gf: number, gc: number;
  if (f.formato === 'equipo') [gf, gc] = marcador(azar, f, tuyo, suyo, 0);
  else { const otro = azar.entero(0, 1); [gf, gc] = azar.ocurre(logistica((tuyo - suyo) / 7)) ? [3 - otro, otro] : [otro, 3 - otro]; }
  s.partidos += 1; s.goles += golesTuyos(ctx, gf, papelDe(mundo, s.pais));
  // En los cruces no hay empates: alguien pasa.
  const gana = gf === gc ? (empate ? null : azar.ocurre(limitar(0.5 + (tuyo - suyo) / 60, 0.2, 0.8))) : gf > gc;
  return { gf, gc, gana };
}
const cuenta = (r: ReturnType<typeof partido>, rival: string, fase: string) => `${fase}: ${r.gf}-${r.gc} contra ${rival}${r.gf === r.gc && r.gana !== null ? (r.gana ? ', y pasáis en el desempate' : ', y caéis en el desempate') : ''}`;

function empezar(ctx: Contexto, t: TorneoSeleccion, ventaja: number, guarda: boolean) {
  const { mundo, azar } = ctx, at = datos(mundo), s = at.seleccion!, deporte = at.deporte!, sexo = sexoDe(mundo), mio = esOlimpico(t.id) ? paisDeSeleccion(s.pais) : s.pais, nombre = (id: string) => nombreEquipo(id, deporte, t.id);
  if (!porCruces(t)) return prueba(ctx, t, ventaja, guarda);
  const vivos = participantes(ctx, t, deporte, sexo).filter((x) => x !== mio), marcas: string[] = [];
  if (t.fijos) {
    let puntos = 0;
    for (const x of vivos) { const r = partido(ctx, x, ventaja, true); puntos += r.gana === null ? 0.5 : r.gana ? 1 : 0; marcas.push(`${r.gf}-${r.gc} contra ${nombre(x)}`); }
    // Los demás también suman entre ellos.
    const suyos = vivos.map((x) => ({ x, p: vivos.reduce((n, y) => n + (y === x ? 0 : azar.ocurre(logistica((fuerzaSeleccion(deporte, x, sexo) - fuerzaSeleccion(deporte, y, sexo)) / 6)) ? 1 : 0), 0) + 0.3 })).sort((a, b) => b.p - a.p), puesto = suyos.filter((x) => x.p > puntos).length + 1;
    return terminar(ctx, t, puesto === 1 ? 'Campeones' : `${puesto}.º puesto`, { gana: puesto === 1, marcas, ...(puesto > 1 && { campeon: suyos[0]!.x }) });
  }
  if (t.grupos) {
    const orden = [...vivos].sort((a, b) => fuerzaSeleccion(deporte, b, sexo) - fuerzaSeleccion(deporte, a, sexo)), n = Math.max(1, Math.floor(orden.length / 3));
    let puntos = 0;
    for (let k = 0; k < 3; k++) {
      const trozo = orden.slice(k * n, (k + 1) * n), x = trozo.length ? azar.elegir(trozo) : azar.elegir(orden), r = partido(ctx, x, ventaja - (guarda ? 2 : 0), true);
      puntos += r.gana === null ? 1 : r.gana ? 3 : 0;
      marcas.push(cuenta(r, nombre(x), 'Grupo'));
    }
    if (puntos < 3 || (puntos === 3 && !azar.ocurre(0.55))) return terminar(ctx, t, 'Fase de grupos', { marcas });
  }
  s.enJuego = { id: t.id, vivos, ronda: t.cruces!, ventaja: ventaja + (guarda ? 2.5 : 0), guarda, marcas };
  avanzar(ctx);
}
/** Los cruces: el primero y la final los decides tú, y los de en medio van seguidos. */
function avanzar(ctx: Contexto, jugado?: ReturnType<typeof partido>) {
  const { mundo, azar } = ctx, at = datos(mundo), s = at.seleccion!, j = s.enJuego!, t = actual(mundo, j.id)!, deporte = at.deporte!, sexo = sexoDe(mundo), nombre = (id: string) => nombreEquipo(id, deporte, t.id);
  while (j.ronda >= 2) {
    const decide = t.grande && (j.ronda === t.cruces || j.ronda === 2);
    // Cuanto más lejos, mejores rivales quedan.
    const rival = jugado ? j.vivos[0]! : masFuerte(ctx, j.vivos, deporte, sexo, j.ronda >= 16 ? 14 : j.ronda >= 8 ? 9 : 6);
    if (decide && !jugado) { j.vivos = [rival, ...j.vivos.filter((x) => x !== rival)]; return plantear(ctx, `${t.nombre}: ${RONDA[j.ronda]!.replace(/^la /, '')}`, nombre(rival), conmigo(mundo, j.ventaja), fuerzaSeleccion(deporte, rival, sexo)); }
    const r: ReturnType<typeof partido> = jugado ?? partido(ctx, rival, j.ventaja, false), fase = RONDA[j.ronda]!.replace(/^la /, '').replace(/^./, (l) => l.toUpperCase());
    jugado = undefined;
    j.marcas.push(cuenta(r, nombre(rival), fase));
    j.vivos = j.vivos.filter((x) => x !== rival);
    if (!r.gana) {
      if (j.ronda === 2) return terminar(ctx, t, 'Subcampeones', { medalla: 2, marcas: j.marcas, campeon: rival });
      if (j.ronda === 4) {
        const otro = masFuerte(ctx, j.vivos, deporte, sexo, 6), b = partido(ctx, otro, j.ventaja, false);
        j.marcas.push(cuenta(b, nombre(otro), 'Tercer puesto').replace(/pasáis/, 'ganáis').replace(/caéis/, 'perdéis'));
        return terminar(ctx, t, b.gana ? 'Terceros' : '4.º puesto', { ...(b.gana && { medalla: 3 as const }), marcas: j.marcas, campeon: azar.ocurre(0.55) ? rival : masFuerte(ctx, j.vivos.filter((x) => x !== otro), deporte, sexo, 4) });
      }
      return terminar(ctx, t, `Eliminados en ${RONDA[j.ronda]}`, { marcas: j.marcas, sigue: j.vivos });
    }
    j.ronda /= 2;
  }
  terminar(ctx, t, 'Campeones', { gana: true, medalla: 1, marcas: j.marcas });
}
/** Las pruebas individuales: primero hay que llegar a la final. */
function rivales({ mundo, azar }: Contexto, t: TorneoSeleccion): { v: number; n: string; pais: string }[] {
  const deporte = datos(mundo).deporte!, dentro = (p: string) => !t.regiones || t.regiones.includes(regionDe(p));
  const lista = (mundo.datos.deportes.circuitos[deporte]?.lista ?? []).filter((x) => x.id !== TU && dentro(x.pais)).sort((a, b) => b.v - a.v).slice(0, 30).map((x) => ({ v: x.v, n: x.n, pais: x.pais }));
  const paises = selecciones(deporte).filter((x) => x.length === 2 && dentro(x)).sort((a, b) => fuerzaSeleccion(deporte, b, 'hombre') - fuerzaSeleccion(deporte, a, 'hombre')).slice(0, 24);
  while (lista.length < 24) { const pais = azar.elegir(paises); lista.push({ v: fuerzaSeleccion(deporte, pais, sexoDe(mundo)) + azar.normal(4), n: '', pais }); }
  return lista;
}
function prueba(ctx: Contexto, t: TorneoSeleccion, ventaja: number, guarda: boolean) {
  const { mundo, azar } = ctx, s = datos(mundo).seleccion!, mio = enCompeticion(mundo) + ventaja - (guarda ? 1.5 : 0) + azar.normal(5), puesto = rivales(ctx, t).filter((x) => x.v + azar.normal(5) > mio).length + 1;
  if (puesto > 8) return terminar(ctx, t, `${puesto}.º puesto`, { marcas: ['No has llegado a la final'] });
  s.enJuego = { id: t.id, vivos: [], ronda: 2, ventaja: ventaja + (guarda ? 2.5 : 0), guarda, marcas: [`Pasas a la final con el ${puesto}.º mejor resultado`] };
  const finalistas = rivales(ctx, t).sort((a, b) => b.v - a.v).slice(0, 7);
  plantear(ctx, `${t.nombre}: la final`, finalistas[0]!.n || nombreEquipo(finalistas[0]!.pais, datos(mundo).deporte!, t.id), enCompeticion(mundo) + s.enJuego.ventaja, finalistas[0]!.v, finalistas.map((x) => x.v));
}
function finalIndividual(ctx: Contexto, puesto: number) {
  const { mundo, azar } = ctx, j = datos(mundo).seleccion!.enJuego!, t = actual(mundo, j.id)!;
  const otros = rivales(ctx, t).sort((a, b) => b.v - a.v).slice(0, 7).map((x) => ({ ...x, r: x.v + azar.normal(4.5) })).sort((a, b) => b.r - a.r);
  terminar(ctx, t, puesto === 1 ? 'Oro' : puesto === 2 ? 'Plata' : puesto === 3 ? 'Bronce' : `${puesto}.º puesto`, { gana: puesto === 1, ...(puesto < 4 && { medalla: puesto as 1 | 2 | 3 }), marcas: j.marcas, ...(puesto > 1 && { campeon: otros[0]!.pais, quien: otros[0]!.n }) });
}
function plantear(ctx: Contexto, nombre: string, rival: string, tuyo: number, suyo: number, campo?: number[]) {
  const { mundo } = ctx, j = datos(mundo).seleccion!.enJuego!;
  j.partido = prepararPartido(ctx, { deporte: datos(mundo).deporte!, nombre, rival, tuyo, suyo, sets: 3, plan: j.guarda ? 'reservar' : 'plan', ...(campo && { campo }) });
  preguntar(ctx, j.partido);
}
const preguntar = (ctx: Contexto, p: Partido) => ctx.emitir('decision.plantear', { origen: 'seleccion', sucesoId: `jugada:${p.paso}`, ya: true, texto: `${p.nombre}, contra ${p.rival}. ${textoJugada(p)}`, opciones: preguntas(ctx.mundo, p) });

/** En los torneos femeninos, campeonas. */
const enFemenino = (x: string) => x.replace(/ones$/, 'onas').replace(/^(Tercer)os$/, '$1as').replace('Eliminados', 'Eliminadas');
function terminar(ctx: Contexto, t: TorneoSeleccion, como: string, x: { gana?: boolean; medalla?: 1 | 2 | 3; marcas: string[]; campeon?: string; quien?: string; sigue?: string[] }) {
  const { mundo } = ctx, at = datos(mundo), s = at.seleccion!, deporte = at.deporte!, yo = protagonista(mundo), ellas = sexoDe(mundo) === 'mujer', puesto = ellas ? enFemenino(como) : como, pais = nombreEquipo(s.pais, deporte, t.id), equipo = porCruces(t), dicho = s.enJuego?.dicho, juegos = esOlimpico(t.id), medalla = x.gana ? 1 : x.medalla;
  delete s.enJuego;
  s.torneos = [...s.torneos, { anio: mundo.anio, id: t.id, nombre: t.nombre, puesto, ...(x.gana && { gana: true as const }), ...(medalla && { medalla }), marcas: x.marcas, pais: s.pais }].slice(-40);
  if (!t.joven) {
    if (x.gana) apuntarGanador(mundo, { id: t.id, deporte, pais: juegos ? paisDeSeleccion(s.pais) : s.pais, tu: true, ...(!equipo && { quien: nombreCompleto(yo) }) });
    else if (x.campeon) apuntarGanador(mundo, { id: t.id, deporte, pais: x.campeon, ...(x.quien && { quien: x.quien }) });
    else otroGana(ctx, t, deporte, s.pais);
  }
  const metal = medalla && ['oro', 'plata', 'bronce'][medalla - 1], logro = medalla && (juegos || !equipo) ? `Medalla de ${metal}: ${t.nombre}` : x.gana ? t.nombre : null;
  if (logro) at.palmares.push({ anio: mundo.anio, texto: `${logro} con ${pais}`, seleccion: true });
  const parte = medalla === 1 ? 1 : medalla === 2 ? 0.5 : medalla === 3 ? 0.3 : 0, prima = esProfesional(mundo) || juegos ? Math.round(renta(mundo, t.prima * parte) / 100) * 100 : 0;
  if (prima) ctx.emitir('dinero.mueve', { concepto: 'Primas con la selección', importe: prima });
  const peso = t.joven ? 0.5 : t.grande ? 1 : 0.5;
  ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: Math.round((medalla === 1 ? 18 : medalla ? 9 : /Eliminad|grupos/.test(puesto) ? -4 : 1) * peso) });
  if (parte) {
    ctx.emitir('reputacion.cambia', { puntos: Math.round(10 * parte * peso) });
    ctx.emitir('popularidad.cambia', { personaId: yo.id, puntos: Math.round(14 * parte * peso) });
    if (esProfesional(mundo)) ctx.emitir('carrera.prestigio', { puntos: Math.round(12 * parte * peso) });
  }
  const resultado = medalla && (juegos || !equipo) ? `Medalla de ${metal}${equipo ? ' para tu equipo' : ''}.` : x.gana ? `Sois ${ellas ? 'campeonas' : 'campeones'}.` : equipo ? `${puesto}.` : `Has quedado en el ${puesto}.`;
  ctx.emitir('diario.anotar', { texto: `${conAnio(t, mundo.anio)} con ${pais}. ${dicho ? `${dicho} ` : ''}${resultado}${equipo && x.marcas.length ? ` ${x.marcas.at(-1)}.` : ''}`, importante: !!t.grande || !!x.gana });
  if (medalla && !t.joven && t.grande) ctx.emitir('noticia.publicar', { ambito: 'internacional', categoria: 'deportes', nivel: x.gana ? 3 : 2, titulo: x.gana ? (equipo ? `${pais} gana ${en(t.nombre)}` : `${nombreCompleto(yo)}, oro en ${en(t.nombre)}`) : `${equipo ? pais : nombreCompleto(yo)}, ${metal} en ${en(t.nombre)}`, texto: 'En tu barrio han salido a los balcones.', tuya: true });
  at.fatiga = limitar(at.fatiga + (t.grande ? 8 : 4));
  siguiente(ctx);
}

export const motivoNoSeleccion = (mundo: Mundo) => (protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null);

export const seleccion: Sistema = {
  id: 'seleccion',
  escucha: {
    'deportes.cerrado': (ctx) => { const { mundo } = ctx; if (!protagonista(mundo).fallecimiento && !mundo.datos.deportes.selecciones?.some((x) => x.anio === mundo.anio)) convocar(ctx); },

    'seleccion.estado'(ctx, { que }) {
      const { mundo } = ctx, s = datos(mundo).seleccion, motivo = motivoNoSeleccion(mundo) ?? (s?.pais ? null : 'Todavía no te ha llamado ninguna selección');
      if (motivo || !s) throw new Error(motivo ?? '');
      if (que === 'renuncia') s.fuera = true; else delete s.fuera;
      ctx.emitir('diario.anotar', { texto: que === 'renuncia' ? 'Has anunciado que dejas la selección. Quieres los veranos para ti.' : 'Has dicho que vuelves a estar disponible para la selección. El teléfono está encima de la mesa.', importante: true });
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'seleccion') return;
      const { mundo, azar } = ctx, at = datos(mundo), s = at.seleccion;
      if (!s || !at.deporte) return;
      if (sucesoId === 'llamada') {
        const llaman = s.llaman ?? [], x = llaman.find((y) => opcionId === `si:${y.pais}`), van = new Set(x?.torneos);
        for (const id of new Set(llaman.flatMap((y) => y.torneos))) if (!van.has(id)) sinTi(ctx, id);
        delete s.llaman;
        if (x) return acudir(ctx, x);
        if (!s.pais && !s.torneos.length) delete at.seleccion;
        ctx.emitir('reputacion.cambia', { puntos: -2 });
        return ctx.emitir('diario.anotar', { texto: 'Le has dicho que no a la selección. Al otro lado del teléfono ha habido un silencio bastante largo.', importante: true });
      }
      if (sucesoId.startsWith('torneo:')) {
        const t = actual(mundo, sucesoId.slice(7));
        if (!t) return siguiente(ctx);
        if (opcionId === 'no') {
          sinTi(ctx, t.id);
          if (at.equipo) at.equipo.confianza = limitar(at.equipo.confianza + 6);
          at.fatiga = limitar(at.fatiga - 12);
          ctx.emitir('reputacion.cambia', { puntos: -3 });
          ctx.emitir('diario.anotar', { texto: `Has renunciado a ${en(conAnio(t, mundo.anio))} para descansar. Lo has visto por la tele, y no has descansado nada.`, importante: true });
          return siguiente(ctx);
        }
        if (opcionId === 'todas') { at.fatiga = limitar(at.fatiga + 8); if (azar.ocurre(0.05 * deportePorId(at.deporte).riesgo)) ctx.emitir('salud.accidente', { lugar: 'deporte' }); }
        return empezar(ctx, t, opcionId === 'todas' ? 2 : 0, opcionId === 'guardar');
      }
      const t = s.enJuego && actual(mundo, s.enJuego.id);
      if (!t) return;
      const p = s.enJuego!.partido;
      // De una partida guardada antes de que los partidos se jugaran así.
      if (!p) return porCruces(t) ? avanzar(ctx, partido(ctx, s.enJuego!.vivos[0]!, s.enJuego!.ventaja, false)) : finalIndividual(ctx, azar.entero(1, 8));
      do jugar(ctx, p, opcionId); while (opcionId === 'solo' && !p.acaba);
      if (!p.acaba) return preguntar(ctx, p);
      const r = resultadoDe(ctx, p);
      s.enJuego!.dicho = p.hechas.at(-1)!.dicho;
      delete s.enJuego!.partido;
      if (!porCruces(t)) return finalIndividual(ctx, r.puesto ?? (r.gana === false ? 2 : 1));
      const gana = r.gana ?? azar.ocurre(limitar(0.5 + (p.tuyo - p.suyo) / 60, 0.2, 0.8));
      s.partidos += 1; s.goles += p.goles;
      at.partidos = [...(at.partidos ?? []).filter((x) => x.anio === mundo.anio), { anio: mundo.anio, tipo: 'final', nombre: p.nombre, rival: p.rival, rivalId: '', motivo: '', gana, marca: `${r.gf}-${r.gc}`, nota: notaDe(p, gana), goles: p.goles, pases: p.pases, grande: true, frase: `${gana ? 'Habéis ganado' : 'Habéis perdido'} contra ${p.rival} (${r.gf}-${r.gc}${r.gana === null ? ', en el desempate' : ''}).`, jugadas: p.hechas }];
      avanzar(ctx, { gf: r.gf, gc: r.gc, gana });
    },
  },
};
export const textoPapel = (mundo: Mundo) => { const s = datos(mundo).seleccion; return s?.pais ? (papelDe(mundo, s.pais) === 1 ? 'Titular' : 'Suplente') : ''; };
