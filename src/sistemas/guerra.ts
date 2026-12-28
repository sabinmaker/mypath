/** Mandar una unidad con nombres y caras, las tareas de tu especialidad y lo que pasa si te envían a una guerra. Sin escenas sangrientas ni nada que enseñe a combatir. */
import { AVISOS_MAX, CHARLAS, DE_MANDO, DESTINOS_GUERRA, MANIAS, RIESGO, SECUELAS_GUERRA, SUSTOS, TABLEROS, TAREAS, tareaPorId, type AccionMando } from '../datos/mando';
import { especialidadMilitar, MEDALLAS, MISIONES, type Mision } from '../datos/ejercito';

import { nombresDe } from '../datos/lugares/culturas';
import { oficioPorId } from '../datos/oficios';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sexo, Sistema } from '../motor/tipos';
import { azarDe } from './aparte';
import { sortearAspecto, type Aspecto } from './aspecto';
import { caracterDe } from './caracter';
import { condecorar, losTuyos, servicioDe, type Servicio } from './ejercito';
import { hacer, motivoNoHacer, type Requisitos } from './energia';
import { renta } from './lugar';
import { sortearCultura, sortearNombre } from './nombres';
import { limitar, saludDe } from './salud';
import { conSuerte } from './suerte';

export interface Soldado { nombre: string; sexo: Sexo; edad: number; aspecto: Aspecto; mania: string; animo: number; prep: number; desde: number; /** De baja hasta el año que viene. */ herido?: number; merito?: number }
export interface Guerra {
  a: string; b: string; anio: number; dureza: 1 | 2 | 3; ancho: number; alto: number;
  peligros: number[]; vistas: number[]; /** Las que has mandado mirar y sabes cómo son. */ sabidas: number[]; marcas: number[]; pisados: number[]; ayudas: number;
}
export type ComoVuelves = 'salvo' | 'leve' | 'grave' | 'retirada' | 'evacuado' | 'muerto';
declare module '../motor/tipos' {
  interface Eventos {
    'ejercito.tarea': { id: string };
    'ejercito.mando': { que: AccionMando; quien?: number };
    'ejercito.voluntario': { id: string };
    'guerra.casilla': { casilla: number; que: 'avanzar' | 'mirar' | 'marcar' };
    'guerra.retirarse': Record<string, never>;
  }
}

// ---------- Tareas y misiones ----------

const TAREA: Requisitos = { clave: 'ejercito:tarea', energia: 9, porAnio: 3 };
export const requisitoTarea = TAREA;
export const tareasDe = (mundo: Mundo) => TAREAS[servicioDe(mundo)?.especialidad ?? ''] ?? [];
const fuera = (s: Servicio | null) => (!s ? 'No estás en el ejército' : s.guerra ? 'Estás en zona de guerra' : s.mision ? 'Estás en una misión' : null);
export const motivoNoTareaMilitar = (mundo: Mundo, id: string): string | null => fuera(servicioDe(mundo)) ?? (!tareasDe(mundo).some((t) => t.id === id) ? 'No es de tu especialidad' : motivoNoHacer(mundo, TAREA) ?? motivoNoHacer(mundo, { clave: `ejercito:${id}`, porAnio: 1 }));
export function probabilidadTareaMilitar(mundo: Mundo): number {
  const s = servicioDe(mundo), h = especialidadMilitar(s?.especialidad ?? 'logistica').habilidad;
  return conSuerte(mundo, limitar(0.5 + ((caracterDe(mundo, mundo.protagonistaId).habilidades[h] ?? 0) - 20) / 130 + ((s?.formacion ?? 0) - 40) / 200, 0.15, 0.95));
}
/** Tres misiones a las que puedes apuntarte este año; primero, las que no has hecho. */
export function voluntariados(mundo: Mundo): Mision[] {
  const s = servicioDe(mundo);
  if (!s || s.fase === 'instruccion') return [];
  const azar = azarDe(mundo, 'voluntario'), veces = (m: Mision) => s.misiones.filter((x) => x.id === m.id).length;
  return MISIONES.filter((m) => m.cuerpos.includes(s.cuerpo)).map((m) => ({ m, n: veces(m) + azar.decimal() })).sort((x, y) => x.n - y.n).slice(0, 3).map((x) => x.m);
}
export const motivoNoVoluntario = (mundo: Mundo): string | null => { const s = servicioDe(mundo); return fuera(s) ?? (s!.fase === 'instruccion' ? 'Antes tienes que terminar la instrucción' : edadDe(mundo, protagonista(mundo)) >= 54 ? 'A tu edad ya no te mandan fuera' : s!.misiones.at(-1)?.anio === mundo.anio ? 'Acabas de volver de una' : motivoNoHacer(mundo, { clave: 'ejercito:voluntario', porAnio: 1 })); };

// ---------- Tu unidad ----------

/** Mandan los suboficiales a partir de su tercer rango y los oficiales a partir del segundo. */
export const mandas = (mundo: Mundo) => { const s = servicioDe(mundo), e = mundo.datos.trabajo.empleo; return !!s && !!e && s.fase === 'servicio' && e.puesto >= (s.escala === 'tropa' ? 2 : 1); };
export function recluta(mundo: Mundo, clave: string, usados: string[]): Soldado {
  const azar = azarDe(mundo, `soldado:${clave}`), { paisId } = protagonista(mundo), cultura = sortearCultura(azar, paisId), sexo: Sexo = azar.ocurre(0.4) ? 'mujer' : 'hombre', edad = azar.entero(19, 38);
  let nombre = sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - edad));
  for (let i = 0; i < 8 && usados.includes(nombre); i++) nombre = sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - edad));
  return { nombre, sexo, edad, aspecto: sortearAspecto(azar, sexo, [], {}, { paisId, cultura }), mania: azar.elegir(MANIAS), animo: azar.entero(45, 75), prep: azar.entero(25, 50), desde: mundo.anio };
}
const CUANTOS = 5;
function completar(mundo: Mundo, s: Servicio) {
  s.unidad ??= [];
  for (let i = 0; s.unidad.length < CUANTOS; i++) { const x = recluta(mundo, `${i}:${s.unidad.length}`, [protagonista(mundo).nombre, ...s.unidad.map((y) => y.nombre)]), manias = s.unidad.map((y) => y.mania); s.unidad.push(manias.includes(x.mania) ? { ...x, mania: MANIAS.find((y) => !manias.includes(y))! } : x); }
}
export const sanos = (mundo: Mundo, u: Soldado[]) => u.filter((x) => (x.herido ?? -1) < mundo.anio);
export const mediaUnidad = (u: Soldado[] | undefined, que: 'animo' | 'prep') => (u?.length ? u.reduce((n, x) => n + x[que], 0) / u.length : 0);
const requisitoMando = (q: AccionMando): Requisitos => ({ clave: `ejercito:mando:${q}`, energia: DE_MANDO[q].energia, porAnio: DE_MANDO[q].porAnio });
export const motivoNoMando = (mundo: Mundo, q: AccionMando): string | null => { const s = servicioDe(mundo); return fuera(s) ?? (!s!.unidad?.length ? 'Aún no mandas a nadie' : motivoNoHacer(mundo, requisitoMando(q))); };

// ---------- La guerra ----------

/** El conflicto en el que participa tu país, si hay alguno. */
export function guerraDeTuPais(mundo: Mundo) {
  return mundo.datos.noticias.conflictos.find((c) => c.fase === 'guerra' && azarDe({ ...mundo, anio: c.desde }, `participa:${c.a}:${c.b}`).ocurre(0.5)) ?? null;
}
/** Depende de tu especialidad y de tu rango: en primera línea y con poco rango, llaman antes. */
export const riesgoDeIr = (mundo: Mundo) => { const s = servicioDe(mundo), e = mundo.datos.trabajo.empleo; return s?.especialidad && e ? limitar((RIESGO[s.especialidad] ?? 0.3) * (1 - e.puesto * 0.09), 0.03, 0.7) : 0; };
export const vecinas = (g: Pick<Guerra, 'ancho' | 'alto'>, i: number, todas = true) => {
  const x = i % g.ancho, y = Math.floor(i / g.ancho), l: number[] = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && (todas || !dx || !dy) && x + dx >= 0 && x + dx < g.ancho && y + dy >= 0 && y + dy < g.alto) l.push(i + dy * g.ancho + dx);
  return l;
};
export const cuantosCerca = (g: Guerra, i: number) => vecinas(g, i).filter((j) => g.peligros.includes(j)).length;
/** Siempre hay un camino seguro hasta arriba. */
function hayCamino(g: Pick<Guerra, 'ancho' | 'alto' | 'peligros'>) {
  const visto = new Set<number>(), cola = Array.from({ length: g.ancho }, (_, i) => g.ancho * (g.alto - 1) + i);
  for (const i of cola) { if (visto.has(i) || g.peligros.includes(i)) continue; visto.add(i); if (i < g.ancho) return true; cola.push(...vecinas(g, i, false)); }
  return false;
}
export function crearTablero(mundo: Mundo, dureza: 1 | 2 | 3, clave = ''): Pick<Guerra, 'ancho' | 'alto' | 'peligros'> {
  const t = TABLEROS[dureza], azar = azarDe(mundo, `tablero:${clave}`), libres = t.ancho * (t.alto - 1);
  for (let intento = 0; ; intento++) {
    const van = new Set<number>(), cuantos = Math.max(1, t.peligros - Math.floor(intento / 40));
    while (van.size < cuantos) van.add(azar.entero(0, libres - 1));
    const g = { ancho: t.ancho, alto: t.alto, peligros: [...van].sort((a, b) => a - b) };
    if (hayCamino(g)) return g;
  }
}
/** Se destapa la casilla, y si no hay nada cerca, también las de al lado. */
function destapar(g: Guerra, i: number) {
  const cola = [i];
  for (const j of cola) { if (g.vistas.includes(j) || g.peligros.includes(j)) continue; g.vistas.push(j); g.marcas = g.marcas.filter((m) => m !== j); if (!cuantosCerca(g, j)) cola.push(...vecinas(g, j)); }
}
/** Solo se avanza a una casilla que toque otra por la que ya has pasado. */
export const alcanzable = (g: Guerra, i: number) => !g.vistas.includes(i) && !g.pisados.includes(i) && vecinas(g, i, false).some((j) => g.vistas.includes(j) || g.pisados.includes(j));
export const haLlegado = (g: Guerra) => { const visto = new Set<number>(), cola = Array.from({ length: g.ancho }, (_, i) => g.ancho * (g.alto - 1) + i); for (const i of cola) { if (visto.has(i) || !(g.vistas.includes(i) || g.pisados.includes(i))) continue; visto.add(i); if (i < g.ancho) return true; cola.push(...vecinas(g, i, false)); } return false; };
const ayudasDe = (mundo: Mundo, s: Servicio) => 1 + (s.formacion >= 45 ? 1 : 0) + (s.formacion >= 72 ? 1 : 0) + (mandas(mundo) && mediaUnidad(s.unidad, 'prep') >= 55 ? 1 : 0);
function partir(ctx: Contexto, s: Servicio) {
  const { mundo } = ctx, c = guerraDeTuPais(mundo), r = riesgoDeIr(mundo), dureza = r >= 0.38 ? 3 : r >= 0.2 ? 2 : 1, t = crearTablero(mundo, dureza, `${s.desde}`);
  const g: Guerra = { a: c?.a ?? 'un país vecino', b: c?.b ?? 'otro', anio: mundo.anio, dureza, ...t, vistas: [], sabidas: [], marcas: [], pisados: [], ayudas: ayudasDe(mundo, s) };
  for (let x = 0; x < g.ancho; x++) destapar(g, g.ancho * (g.alto - 1) + x);
  s.guerra = g;
  ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
  ctx.emitir('estres.cambia', { puntos: 10 });
  ctx.emitir('diario.anotar', { texto: `Te vas a la guerra. Tu destino es ${DESTINOS_GUERRA[dureza]}. En casa nadie ha sabido qué meter en la maleta.`, importante: true });
}
/** Te hieren: lo que pasa con cada aviso que pisas. */
function herir(ctx: Contexto, s: Servicio) {
  const { mundo } = ctx, u = sanos(mundo, s.unidad ?? []);
  if (u.length && azarDe(mundo, `cae:${s.guerra!.pisados.length}`).ocurre(0.4)) { const x = azarDe(mundo, `quien:${s.guerra!.pisados.length}`).elegir(u); x.herido = mundo.anio + 1; x.animo = limitar(x.animo - 10); }
}
function terminar(ctx: Contexto, s: Servicio, como: ComoVuelves) {
  const { mundo, azar } = ctx, g = s.guerra!, yo = protagonista(mundo), avisos = g.pisados.length;
  s.guerra = null;
  (s.guerras ??= []).push({ anio: mundo.anio, a: g.a, b: g.b, como, dureza: g.dureza });
  if (como === 'muerto') {
    ctx.emitir('diario.anotar', { texto: `No has vuelto de la guerra entre ${g.a} y ${g.b}. Tu unidad te ha traído a casa.`, importante: true });
    return ctx.emitir('persona.fallece', { personaId: yo.id, causa: 'lo que pasó en la guerra' });
  }
  const llega = como === 'salvo' || como === 'leve' || como === 'grave', salud = { salvo: -2, retirada: -2 - avisos * 7, leve: -11, grave: -23, evacuado: -34 }[como];
  ctx.emitir('dinero.mueve', { concepto: 'Plus de guerra', importe: renta(mundo, llega ? 7000 + g.dureza * 2500 : 4000) });
  ctx.emitir('persona.efecto', { personaId: yo.id, salud, felicidad: llega ? 4 : -9 });
  ctx.emitir('estres.cambia', { puntos: 8 + avisos * 5 + g.dureza * 2 });
  ctx.emitir('trabajo.rinde', { puntos: llega ? 14 : como === 'retirada' ? -5 : 4 });
  if (como === 'grave' || como === 'evacuado') { const [nombre, puntos] = azar.elegir(SECUELAS_GUERRA); ctx.emitir('salud.secuela', { nombre, puntos: como === 'evacuado' ? puntos + 1.5 : puntos }); }
  if (azar.ocurre(0.1 + avisos * 0.16 + g.dureza * 0.03)) ctx.emitir('salud.aparece', { enfermedad: azar.elegir(['ansiedad', 'insomnio']) });
  losTuyos(ctx, 7);
  const casa = 'En la estación estaban los tuyos, y nadie ha dicho nada durante un minuto entero.';
  ctx.emitir('diario.anotar', { texto: `${{ salvo: 'Has puesto a todos a salvo y has vuelto de la guerra sin un rasguño.', leve: 'Has puesto a todos a salvo y has vuelto de la guerra con una herida leve.', grave: 'Has puesto a todos a salvo, y has vuelto de la guerra con una herida grave. Te quedará para siempre.', retirada: 'Habéis dado la vuelta antes de llegar, y has vuelto de la guerra. Otra unidad ha terminado lo vuestro.', evacuado: 'Te han sacado de allí en helicóptero. Has vuelto de la guerra con una herida grave que te quedará para siempre.' }[como]} ${casa}`, importante: true });
  if (llega) { condecorar(ctx, s, avisos >= 2 ? MEDALLAS.heridas : MEDALLAS.valor); if (s.unidad) for (const x of s.unidad) x.animo = limitar(x.animo + 12); if (azar.ocurre(0.4)) ctx.emitir('trabajo.sube', {}); }
  else if (como === 'evacuado') { condecorar(ctx, s, MEDALLAS.heridas); if (saludDe(mundo, yo.id) + salud < 34) ctx.emitir('trabajo.incapacita', {}); }
}
/** Al tercer aviso se acaba, y no siempre se cuenta. */
export const riesgoDeMorir = (mundo: Mundo, g: Guerra) => limitar([0, 0.22, 0.34, 0.46][g.dureza]! + (55 - saludDe(mundo, mundo.protagonistaId)) / 200, 0.1, 0.65);
function resolver(ctx: Contexto, s: Servicio) {
  const g = s.guerra!, n = g.pisados.length;
  if (n >= AVISOS_MAX) return terminar(ctx, s, ctx.azar.ocurre(riesgoDeMorir(ctx.mundo, g)) ? 'muerto' : 'evacuado');
  if (haLlegado(g)) terminar(ctx, s, n === 0 ? 'salvo' : n === 1 ? 'leve' : 'grave');
}
/** Si dejas pasar el año sin jugarlo, se resuelve solo, con tu formación y algo de suerte. */
function solo(ctx: Contexto, s: Servicio) {
  const g = s.guerra!, p = limitar(0.2 + g.dureza * 0.09 - s.formacion / 500, 0.08, 0.5);
  for (let i = g.pisados.length; i < AVISOS_MAX; i++) if (ctx.azar.ocurre(p)) g.pisados.push(g.peligros.find((x) => !g.pisados.includes(x))!); else break;
  const n = g.pisados.length;
  // Morir solo pasa jugándolo.
  terminar(ctx, s, n >= AVISOS_MAX ? 'evacuado' : n === 0 ? 'salvo' : n === 1 ? 'leve' : 'grave');
}

export const guerra: Sistema = {
  id: 'guerra',
  propio: true,
  iniciar() {},
  anual(ctx) {
    const { mundo } = ctx, s = servicioDe(mundo), yo = protagonista(mundo);
    if (!s || yo.fallecimiento) return;
    if (s.guerra) solo(ctx, s);
    const azar = azarDe(mundo, 'unidad');
    if (mandas(mundo)) {
      const nueva = !s.unidad;
      completar(mundo, s);
      const u = s.unidad!;
      for (const x of u) { x.edad += 1; x.animo = Math.round(limitar(x.animo + (55 - x.animo) * 0.2 + azar.normal(3))); x.prep = Math.round(limitar(x.prep + 1.5 + azar.normal(1.5))); }
      if (nueva) ctx.emitir('diario.anotar', { texto: `Ya mandas una unidad: ${u.slice(0, -1).map((x) => x.nombre).join(', ')} y ${u.at(-1)!.nombre}. Te han mirado todos a la vez, y has carraspeado.`, importante: true });
      else {
        if (mediaUnidad(u, 'animo') >= 68) ctx.emitir('trabajo.rinde', { puntos: 3 });
        else if (mediaUnidad(u, 'animo') < 38) { ctx.emitir('trabajo.rinde', { puntos: -5 }); ctx.emitir('diario.anotar', { texto: 'En tu unidad nadie habla en el desayuno. El ánimo está por los suelos, y se lo han dicho a quien te manda a ti.', menor: true }); }
        if (azar.ocurre(0.3)) { const i = azar.entero(0, u.length - 1), [x] = u.splice(i, 1); completar(mundo, s); ctx.emitir('diario.anotar', { texto: `${x!.nombre} deja tu unidad: ${azar.elegir(['ha ascendido', 'cambia de destino', 'vuelve a la vida civil'])}. Llega ${u.at(-1)!.nombre}, con las botas sin estrenar.`, menor: true }); }
      }
    }
    // La guerra no pregunta todos los años.
    if (guerraDeTuPais(mundo) && s.fase === 'servicio' && s.especialidad && !s.mision && !s.guerra && edadDe(mundo, yo) < 56 && mundo.anio - (s.guerras?.at(-1)?.anio ?? -9) >= 3 && azarDe(mundo, 'llaman').ocurre(riesgoDeIr(mundo))) {
      const c = guerraDeTuPais(mundo)!;
      ctx.emitir('decision.plantear', { origen: 'ejercito', sucesoId: 'guerra', espera: true, texto: `Tu país participa en la guerra entre ${c.a} y ${c.b}, y tu nombre está en la lista. Sales dentro de una semana.`,
        opciones: [{ id: 'ir', texto: 'Ir', detalle: 'Puedes volver con heridas, o no volver' }, { id: 'pedir', texto: 'Pedir un puesto lejos del frente', detalle: 'Depende de tu rendimiento. Si te lo niegan, tendrás que ir' }, { id: 'negarse', texto: 'Negarte a ir', detalle: 'Te abrirán un expediente y puedes perder el rango o el puesto' }] });
    }
  },
  escucha: {
    'ejercito.tarea'(ctx, { id }) {
      const { mundo, azar } = ctx, motivo = motivoNoTareaMilitar(mundo, id), s = servicioDe(mundo)!;
      if (motivo) throw new Error(motivo);
      const f = tareaPorId(id), bien = azar.ocurre(probabilidadTareaMilitar(mundo)), rinde = hacer(ctx, TAREA);
      hacer(ctx, { clave: `ejercito:${id}`, porAnio: 1 });
      s.formacion = Math.round(limitar(s.formacion + (bien ? 3 : 1) * rinde) * 10) / 10;
      ctx.emitir('trabajo.rinde', { puntos: bien ? 5 * rinde : -2 });
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: [especialidadMilitar(s.especialidad!).habilidad, 2 * rinde] });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: bien ? 2 : -1 });
      ctx.emitir('diario.anotar', { texto: bien ? f.bien : f.mal, decision: f.nombre, menor: true });
    },
    'ejercito.voluntario'(ctx, { id }) {
      const { mundo } = ctx, m = voluntariados(mundo).find((x) => x.id === id), motivo = m ? motivoNoVoluntario(mundo) : 'Esa misión no está disponible';
      if (motivo) throw new Error(motivo);
      hacer(ctx, { clave: 'ejercito:voluntario', porAnio: 1 });
      ctx.emitir('trabajo.rinde', { puntos: 2 });
      ctx.emitir('ejercito.sale', { id });
    },
    'ejercito.mando'(ctx, { que, quien }) {
      const { mundo, azar } = ctx, f = DE_MANDO[que], motivo = !f ? 'Eso no se puede' : motivoNoMando(mundo, que), u = servicioDe(mundo)?.unidad ?? [], x = quien === undefined ? undefined : u[quien];
      if (motivo) throw new Error(motivo);
      if (f.con && !x) throw new Error('Elige a alguien');
      if (que === 'proponer' && x!.merito) throw new Error(`${x!.nombre} ya tiene un reconocimiento`);
      const rinde = hacer(ctx, requisitoMando(que)), sube = (y: Soldado, animo: number, prep = 0) => { y.animo = Math.round(limitar(y.animo + animo)); y.prep = Math.round(limitar(y.prep + prep)); };
      ctx.emitir('persona.aprende', { personaId: mundo.protagonistaId, habilidad: ['liderazgo', 1.8 * rinde] });
      let texto: string;
      if (que === 'preparar') { for (const y of u) sube(y, -2, 8 * rinde); ctx.emitir('trabajo.rinde', { puntos: 2 * rinde }); texto = `Tres días de marcha con tu unidad. ${azar.elegir(u).nombre} ha llegado delante y ha vuelto a por los demás.`; }
      else if (que === 'descanso') { for (const y of u) sube(y, 13, -3); texto = `Has dado tres días libres a tu unidad. ${azar.elegir(u).nombre} ha tardado once segundos en cambiarse de ropa.`; }
      else if (que === 'hablar') { sube(x!, 16); texto = `${x!.nombre} y tú habéis hablado un rato largo. ${azar.elegir(CHARLAS)}`; }
      else { x!.merito = mundo.anio; sube(x!, 20, 4); for (const y of u) if (y !== x) sube(y, 3); ctx.emitir('trabajo.rinde', { puntos: 2 }); texto = `Has propuesto a ${x!.nombre} para un reconocimiento, y se lo han dado. No ha sabido qué hacer con las manos.`; }
      ctx.emitir('diario.anotar', { texto, decision: f.nombre, menor: true });
    },
    'guerra.casilla'(ctx, { casilla: i, que }) {
      const { mundo } = ctx, s = servicioDe(mundo), g = s?.guerra;
      if (!s || !g) throw new Error('No estás en zona de guerra');
      if (!Number.isInteger(i) || i < 0 || i >= g.ancho * g.alto || g.vistas.includes(i) || g.pisados.includes(i)) throw new Error('Esa casilla ya la conoces');
      if (que === 'marcar') { g.marcas = g.marcas.includes(i) ? g.marcas.filter((x) => x !== i) : [...g.marcas, i]; return; }
      if (que === 'mirar') { if (g.ayudas < 1) throw new Error('No te quedan ayudas'); if (g.sabidas.includes(i)) throw new Error('Esa casilla ya la conoces'); g.ayudas -= 1; g.sabidas.push(i); if (g.peligros.includes(i)) g.marcas = [...new Set([...g.marcas, i])]; else g.marcas = g.marcas.filter((x) => x !== i); return; }
      if (!alcanzable(g, i)) throw new Error('Está demasiado lejos');
      if (g.peligros.includes(i)) { g.pisados.push(i); g.marcas = g.marcas.filter((x) => x !== i); herir(ctx, s); } else destapar(g, i);
      resolver(ctx, s);
    },
    'guerra.retirarse'(ctx) { const s = servicioDe(ctx.mundo); if (!s?.guerra) throw new Error('No estás en zona de guerra'); terminar(ctx, s, 'retirada'); },
    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      const { mundo, azar } = ctx, s = servicioDe(mundo), e = mundo.datos.trabajo.empleo;
      if (origen !== 'ejercito' || sucesoId !== 'guerra' || !s || !e) return;
      if (opcionId === 'pedir' && azar.ocurre(conSuerte(mundo, limitar(0.32 + (e.rendimiento - 50) / 120 + e.puesto * 0.04, 0.08, 0.8)))) { ctx.emitir('trabajo.rinde', { puntos: -4 }); return ctx.emitir('diario.anotar', { texto: 'Te han dado un puesto lejos del frente. Has ido al andén a despedir a los demás, y no has sabido qué decir.', importante: true }); }
      if (opcionId !== 'negarse') return partir(ctx, s);
      ctx.emitir('reputacion.cambia', { puntos: -4 });
      ctx.emitir('estres.cambia', { puntos: 6 });
      if (azar.ocurre(0.45)) { ctx.emitir('ejercito.expulsa', { motivo: 'Te has negado a ir a la guerra y te han expulsado del ejército. Has salido por la puerta con la cabeza alta y sin paga.' }); return; }
      ctx.emitir('trabajo.rinde', { puntos: -22 });
      if (e.puesto > 0 && oficioPorId(e.oficio).aparte) ctx.emitir('trabajo.baja', { motivo: 'Te has negado a ir a la guerra y te han quitado un rango.' });
      else ctx.emitir('diario.anotar', { texto: 'Te has negado a ir a la guerra. Te han abierto un expediente y te han puesto a ordenar un almacén.', importante: true });
    },
  },
};
export { AVISOS_MAX, SUSTOS };
