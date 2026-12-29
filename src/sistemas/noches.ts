/** Salir de fiesta, paso a paso: con quién, a dónde, cómo se entra, cuánto se bebe, qué pasa y cómo se vuelve. */
import { CIERRE, COPAS, EDAD_BEBER, NOCHES, type Copas, type TipoNoche } from '../datos/noches';
import { GRUPOS, planPorId, type Grupo } from '../datos/planes';
import { SUCESOS } from '../datos/sucesos';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { seMueveRapido } from './bienes';
import { caracterDe, tieneRasgo } from './caracter';
import { aqui } from './lugar';
import { acompanantes, conQuien, gastar, motivoNoPlan, reqPlan } from './ocio';
import { FAMOSO, popularidadDe } from './popularidad';
import { comoLlamas } from './parentesco';
import { limitar } from './salud';
import { puedeOcurrir, type DecisionPendiente } from './sucesos';
import { enMoneda } from './textos';
import { amistades, esFamilia, esMiPareja } from './vinculos';

export type Entrada = 'normal' | 'vip' | 'colarse' | 'libre';
export interface Noche {
  paso: 'antes' | 'dentro' | 'vuelta';
  van: string[];
  tipo: TipoNoche | null;
  entrada: Entrada;
  copas: Copas;
  /** Lo que ilusiona: menos cuanto más se repite. */
  ilusion: number;
  lances: string[];
  /** Cuántos quedan por vivir. */
  quedan: number;
  /** Si esta noche puedes conocer a alguien: la mayoría no, y nunca a más de una persona. */
  gente?: boolean;
  /** Te has ido con alguien: no vuelves a casa con los demás. */
  fuera?: true;
}
declare module '../motor/tipos' {
  interface DatosSistemas {
    noches: { actual: Noche | null; salidas: number; /** Quien te ha propuesto salir este año. */ invita?: string };
  }
  interface Eventos {
    /** Sin compañía decidida, se pregunta. */
    'noche.salir': { con: string | null };
    'noche.vive': Record<string, never>;
    'noche.termina': Record<string, never>;
  }
}

export const puedeBeber = (mundo: Mundo) => { const yo = protagonista(mundo); return edadDe(mundo, yo) >= (EDAD_BEBER[yo.paisId] ?? 18); };
const adulta = (mundo: Mundo) => edadDe(mundo, protagonista(mundo)) >= 18;
export const tiposDeNoche = (mundo: Mundo): TipoNoche[] => {
  const edad = edadDe(mundo, protagonista(mundo));
  return (Object.keys(NOCHES) as TipoNoche[]).filter((t) => edad >= NOCHES[t].edad[0] && edad <= NOCHES[t].edad[1]);
};
/** Lo que cuesta entrar. A la gente famosa la invitan a la zona VIP. */
export function costeEntrada(mundo: Mundo, tipo: TipoNoche, entrada: Entrada): number {
  const f = NOCHES[tipo];
  if (!adulta(mundo) || entrada === 'colarse' || entrada === 'libre' || (entrada === 'vip' && popularidadDe(mundo) >= FAMOSO)) return 0;
  return aqui(mundo, (entrada === 'vip' ? f.vip : f.entrada) ?? 0);
}
/** Lo fácil que es entrar sin pagar: labia, fama y no ir en manada. */
export const probabilidadColarse = (mundo: Mundo, van: number): number =>
  limitar(0.45 + (caracterDe(mundo, mundo.protagonistaId).atributos.carisma - 50) / 110 + popularidadDe(mundo) / 250 - van * 0.03, 0.12, 0.88);

const falta = (mundo: Mundo, coste: number) => (coste > mundo.datos.dinero.efectivo ? { no: `Necesitas ${enMoneda(mundo, coste)}` } : {});
const precio = (mundo: Mundo, coste: number) => (coste ? enMoneda(mundo, coste) : 'Gratis');
type Opciones = DecisionPendiente['opciones'];
const plantear = (ctx: Contexto, sucesoId: string, texto: string, opciones: Opciones, personaId?: string) =>
  ctx.emitir('decision.plantear', { origen: 'noches', sucesoId, texto, opciones, ...(sucesoId === 'invitacion' ? { espera: true as const, cede: true as const } : { ya: true as const }), ...(personaId && { personaId }) });

function preguntarConQuien(ctx: Contexto) {
  const { mundo } = ctx, amigos = new Set(amistades(mundo));
  const personas = conQuien(mundo).filter((id) => acompanantes(mundo, 'fiesta', id).length && (esMiPareja(mundo, id) || amigos.has(id) || !esFamilia(mundo, id)));
  const pareja = personas.find((id) => esMiPareja(mundo, id)), sueltas = [...(pareja ? [pareja] : []), ...personas.filter((id) => id !== pareja)].slice(0, 3);
  const grupos = (['grupo:amigos', 'grupo:companeros'] as Grupo[]).map((g) => [g, acompanantes(mundo, 'fiesta', g).length] as const).filter(([, n]) => n > 1);
  plantear(ctx, 'con', 'Esta noche sales. ¿Con quién?', [
    ...sueltas.map((id) => ({ id, texto: `Con ${persona(mundo, id).nombre}`, detalle: id === pareja ? 'Noche en pareja' : `Tu relación: ${Math.round(mundo.datos.vinculos.con[id]!.cercania)} de 100` })),
    ...grupos.map(([g, n]) => ({ id: g, texto: GRUPOS[g].nombre, detalle: `Seréis ${n + 1}` })),
    { id: 'solo', texto: 'Por tu cuenta', detalle: 'Es más fácil conocer gente' }, { id: 'no', texto: 'Mejor me quedo en casa' },
  ]);
}
function preguntarSitio(ctx: Contexto) {
  const { mundo } = ctx;
  plantear(ctx, 'sitio', '¿A qué fiesta vais?'.replace('vais', mundo.datos.noches.actual!.van.length ? 'vais' : 'vas'), tiposDeNoche(mundo).map((t) => {
    const f = NOCHES[t], n = costeEntrada(mundo, t, 'normal');
    return { id: t, texto: f.nombre, detalle: `${f.detalle}. ${n ? `Desde ${enMoneda(mundo, n)}` : 'Entrada gratis'}` };
  }));
}
function preguntarEntrada(ctx: Contexto, tipo: TipoNoche) {
  const { mundo } = ctx, f = NOCHES[tipo], { van } = mundo.datos.noches.actual!, normal = costeEntrada(mundo, tipo, 'normal'), vip = costeEntrada(mundo, tipo, 'vip'), p = probabilidadColarse(mundo, van.length);
  const facil = p >= 0.6 ? 'Muy probable' : p >= 0.4 ? 'Probable' : 'Difícil';
  plantear(ctx, 'entrada', tipo === 'casa' ? 'Conoces a alguien que conoce a quien vive ahí. Estás delante del timbre.' : 'Hay cola en la puerta y un portero que no sonríe.', tipo === 'casa' ? [
    { id: 'libre', texto: 'Decir quién te ha invitado', detalle: 'Entras como cualquiera' },
    { id: 'colarse', texto: 'Entrar como si vivieras allí', detalle: `Más divertido. ${facil}` },
  ] : [
    { id: 'normal', texto: 'Entrada normal', detalle: precio(mundo, normal), ...falta(mundo, normal) },
    ...(f.vip ? [{ id: 'vip', texto: 'Entrada VIP', detalle: `${vip ? precio(mundo, vip) : 'Gratis: te han reconocido'}. Reservado y bebida incluida`, ...falta(mundo, vip) }] : []),
    ...(f.colarse ? [{ id: 'colarse', texto: van.length ? 'Intentar colaros' : 'Intentar colarte', detalle: `Gratis, si sale bien. ${facil}` }] : []),
    { id: 'casa', texto: 'Volver a casa' },
  ]);
}
function preguntarBeber(ctx: Contexto) {
  const { mundo } = ctx, a = mundo.datos.noches.actual!;
  if (!puedeBeber(mundo)) return ctx.emitir('noche.vive', {});
  plantear(ctx, 'beber', a.entrada === 'vip' ? 'En el reservado ya hay una cubitera esperando. ¿Qué vas a beber?' : 'Ya estás dentro. La barra queda a la izquierda. ¿Qué vas a beber?', COPAS.map((c, i) => {
    const coste = a.entrada === 'vip' || a.tipo === 'casa' ? 0 : aqui(mundo, c.coste);
    return { id: String(i), texto: c.nombre, detalle: `${c.detalle}${coste && i ? `. ${enMoneda(mundo, coste)}` : ''}`, ...(i ? falta(mundo, coste) : {}) };
  }));
}

/** Cuándo encaja cada cosa y cuánto pesa. Las que no salen aquí no tienen condiciones. */
const ENCAJA: Record<string, (n: Noche, mundo: Mundo) => number> = {
  'n-escenario': (n) => (n.tipo === 'casa' || n.tipo === 'gala' ? 0 : 1),
  'n-conocer': (n) => (n.van.length ? 1 : 2), 'n-ligue': (n) => (n.van.length ? 1.2 : 2.2),
  'n-tentacion': (n, m) => (n.van.some((id) => esMiPareja(m, id)) ? 0 : 1 + n.copas * 0.3),
  'n-bronca': (n) => (n.tipo === 'gala' ? 0.2 : 0.4 + n.copas * 0.5), 'n-amigo-mal': (n) => (n.tipo === 'instituto' ? 0 : 0.8),
  'n-vomitona': (n) => [0, 0, 1.2, 5][n.copas]!, 'n-mensaje': (n, m) => (n.copas >= 2 && !!m.datos.redes ? 1.6 : 0), 'n-video': (n) => [0, 0.3, 1.4, 2.4][n.copas]!,
  'n-perdido': (n) => 0.5 + n.copas * 0.4, 'n-famoso': (n) => (n.entrada === 'vip' ? 3 : 0), 'n-negocio': (n) => (n.entrada === 'vip' || n.tipo === 'gala' ? 2.5 : 0), 'n-cuenta': (n) => (n.entrada === 'vip' ? 2 : 0),
  'n-guardia': (n) => (n.entrada === 'colarse' && n.tipo !== 'casa' ? 5 : 0), 'n-ruido': (n) => (n.tipo === 'casa' ? 3 : 0), 'n-trago': (n) => (n.tipo === 'casa' || n.tipo === 'instituto' || n.tipo === 'verbena' ? 0 : 0.6),
  'n-amanecer': () => 1, 'n-conductor': (n, m) => (n.copas === 0 && puedeBeber(m) ? 2.6 : 0),
  'fiesta-coche': (n) => (n.van.length && !['instituto'].includes(n.tipo!) ? 0.8 : 0), 'fiesta-comentario': () => 0.6, 'fiesta-importante': (n) => (n.tipo === 'gala' || n.tipo === 'azotea' ? 1.6 : 0.3),
};
const POSIBLES = () => SUCESOS.filter((s) => s.id in ENCAJA);
/** Lo que podría pasar esta noche, con su peso. */
export function lancesPosibles(mundo: Mundo, n: Noche) {
  return POSIBLES().filter((s) => !n.lances.includes(s.id) && (!s.conoce || n.gente !== false) && (!s.con || quienPuede(mundo, n).length > 0) && puedeOcurrir(mundo, s)).map((s) => ({ s, peso: ENCAJA[s.id]!(n, mundo) * s.peso })).filter((x) => x.peso > 0);
}
/** De quienes han ido, los que cuentan como amistad. */
const quienPuede = (mundo: Mundo, n: Noche) => n.van.filter((id) => mundo.personas[id] && !esFamilia(mundo, id) && !esMiPareja(mundo, id));

function vivir(ctx: Contexto) {
  const { mundo, azar } = ctx, n = mundo.datos.noches.actual!;
  n.paso = 'dentro';
  const posibles = n.quedan > 0 ? lancesPosibles(mundo, n) : [];
  if (!posibles.length) return volver(ctx);
  const { s } = azar.elegirPorPeso(posibles);
  n.quedan -= 1;
  n.lances.push(s.id);
  if (s.conoce) n.gente = false;
  ctx.emitir('suceso.ahora', { suceso: s.id, momento: 'fiesta', ...(s.con && { personaId: azar.elegir(quienPuede(mundo, n)) }) });
}
function volver(ctx: Contexto) {
  const { mundo } = ctx, n = mundo.datos.noches.actual!, taxi = aqui(mundo, 18);
  n.paso = 'vuelta';
  if (n.fuera || !n.copas || !adulta(mundo) || !seMueveRapido(mundo)) return ctx.emitir('noche.termina', {});
  plantear(ctx, 'vuelta', 'Se acaba la noche. Has venido en tu coche y has bebido.', [
    { id: 'taxi', texto: 'Pedir un taxi', detalle: enMoneda(mundo, taxi), ...falta(mundo, taxi) },
    { id: 'andando', texto: 'Volver andando', detalle: 'Está lejos, pero despeja' },
    ...(n.van.length ? [{ id: 'llevan', texto: 'Que conduzca quien no ha bebido', detalle: `Volvéis todos con ${comoLlamas(mundo, n.van[0]!)}` }] : []),
    { id: 'conducir', texto: 'Conducir', detalle: 'Un peligro para ti y para los demás' },
  ]);
}

/** Lo que deja la noche: ánimo, cuerpo, amistades y, a veces, una costumbre. */
function terminar(ctx: Contexto) {
  const { mundo, azar } = ctx, d = mundo.datos.noches, n = d.actual!, yo = mundo.protagonistaId, f = NOCHES[n.tipo!], c = COPAS[n.copas]!;
  d.actual = null;
  d.salidas += 1;
  const caracter = tieneRasgo(mundo, yo, 'extrovertido') || tieneRasgo(mundo, yo, 'sociable') ? 1.2 : tieneRasgo(mundo, yo, 'introvertido') ? 0.75 : 1;
  const animo = f.animo * n.ilusion * caracter * (n.van.length ? 1.15 : 0.9) + (n.entrada === 'vip' ? 1 : 0) - (n.copas === 3 ? 1.5 : 0);
  ctx.emitir('persona.efecto', { personaId: yo, felicidad: Math.round(animo * 10) / 10, ...(c.salud && { salud: c.salud }) });
  if (c.energia) ctx.emitir('energia.cambia', { puntos: c.energia });
  ctx.emitir('persona.aprende', { personaId: yo, atributos: { carisma: 0.4 } });
  const vivas = n.van.filter((id) => mundo.personas[id] && !persona(mundo, id).fallecimiento);
  for (const personaId of vivas) {
    ctx.emitir('vinculo.cambia', { personaId, cercania: vivas.length === 1 ? 6 : 4 });
    ctx.emitir('persona.efecto', { personaId, felicidad: 2 });
  }
  const { alcohol } = mundo.datos.habitos.adicciones;
  if (n.copas && azar.ocurre(c.adiccion * (alcohol ? 2.5 : 1))) {
    ctx.emitir('adiccion.crece', { adiccion: 'alcohol', puntos: alcohol ? 8 : 22 });
    if (!alcohol) ctx.emitir('diario.anotar', { texto: 'Las copas del sábado han empezado a ser también las del martes.', importante: true, tipo: 'salud' });
  }
  if (n.copas === 3 && mundo.datos.trabajo.empleo && azar.ocurre(0.3)) {
    ctx.emitir('trabajo.rinde', { puntos: -5 });
    ctx.emitir('diario.anotar', { texto: 'Has llegado al trabajo sin dormir y con gafas de sol. Se han dado cuenta todos.', menor: true, tipo: 'vida' });
  }
  const quien = vivas.length === 1 ? ' con {persona}' : vivas.length ? ` con ${vivas.length} personas más` : '';
  ctx.emitir('diario.anotar', { texto: `Has pasado la noche ${f.donde}${quien}. ${azar.elegir(CIERRE[puedeBeber(mundo) ? n.copas : 0]!)}`, menor: true, ...(vivas.length && { personas: vivas, tipo: vivas.some((x) => esMiPareja(mundo, x)) ? 'amor' as const : 'amistad' as const }) });
  ctx.emitir('actividad.hecha', { clave: 'plan:fiesta', momentos: [], ...(vivas.length === 1 && { personaId: vivas[0]! }) });
}
const cancelar = (ctx: Contexto, texto: string, felicidad = 0) => {
  ctx.mundo.datos.noches.actual = null;
  if (felicidad) ctx.emitir('persona.efecto', { personaId: ctx.mundo.protagonistaId, felicidad });
  ctx.emitir('diario.anotar', { texto, menor: true });
};

export const noches: Sistema = {
  id: 'noches',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.noches = { actual: null, salidas: 0 }),

  /** De vez en cuando son los demás quienes proponen salir. */
  anual(ctx) {
    const { mundo, azar } = ctx, yo = protagonista(mundo), edad = edadDe(mundo, yo);
    mundo.datos.noches.actual = null;
    delete mundo.datos.noches.invita;
    if (yo.fallecimiento || edad < 16 || !azar.ocurre(edad < 30 ? 0.2 : edad < 50 ? 0.1 : 0.03)) return;
    const quien = amistades(mundo).filter((id) => acompanantes(mundo, 'fiesta', id).length && !motivoNoPlan(mundo, 'fiesta', id));
    if (!quien.length) return;
    const id = azar.elegir(quien);
    mundo.datos.noches.invita = id;
    plantear(ctx, 'invitacion', `${persona(mundo, id).nombre} te escribe: «Hoy salimos. No acepto un no».`, [
      { id: 'si', texto: 'Salir', detalle: `Gasta ${planPorId('fiesta').energia} de energía` }, { id: 'no', texto: 'Un no es un no', detalle: 'Sofá y manta' },
    ], id);
  },

  olvida({ mundo }, id) {
    const d = mundo.datos.noches;
    if (d.actual) d.actual.van = d.actual.van.filter((x) => x !== id);
    if (d.invita === id) delete d.invita;
  },

  escucha: {
    'noche.salir'(ctx, { con }) {
      const { mundo } = ctx;
      mundo.datos.noches.actual = { paso: 'antes', van: con ? acompanantes(mundo, 'fiesta', con) : [], tipo: null, entrada: 'libre', copas: 0, ilusion: 1, lances: [], quedan: ctx.azar.ocurre(0.4) ? 2 : 1, gente: ctx.azar.ocurre(con ? 0.25 : 0.4) };
      if (con) preguntarSitio(ctx); else preguntarConQuien(ctx);
    },
    'noche.vive': (ctx) => { if (ctx.mundo.datos.noches.actual) vivir(ctx); },
    'noche.termina': (ctx) => { if (ctx.mundo.datos.noches.actual) terminar(ctx); },

    /** Lo que ha surgido dentro ya está decidido: la noche sigue. */
    'decision.tomada'(ctx) {
      const n = ctx.mundo.datos.noches.actual;
      if (n?.paso === 'dentro' && ctx.mundo.datos.sucesos.pendiente?.sucesoId === n.lances.at(-1) && !protagonista(ctx.mundo).fallecimiento) ctx.emitir('noche.vive', {});
    },

    'decision.respondida'(ctx, { origen, sucesoId, opcionId }) {
      if (origen !== 'noches') return;
      const { mundo, azar } = ctx, d = mundo.datos.noches;
      if (sucesoId === 'invitacion') {
        const quien = d.invita;
        delete d.invita;
        if (opcionId === 'no' || !quien || motivoNoPlan(mundo, 'fiesta', quien)) return ctx.emitir('diario.anotar', { texto: 'Te has quedado en casa. A las once dormías, y qué bien.', menor: true });
        return ctx.emitir('noche.salir', { con: quien });
      }
      const n = d.actual;
      if (!n) return;
      if (sucesoId === 'con') {
        if (opcionId === 'no') { d.actual = null; return; }
        if (opcionId !== 'solo' && n.gente) n.gente = azar.ocurre(0.6);
        n.van = opcionId === 'solo' ? [] : acompanantes(mundo, 'fiesta', opcionId);
        return preguntarSitio(ctx);
      }
      if (sucesoId === 'sitio') {
        n.tipo = opcionId as TipoNoche;
        n.ilusion = gastar(ctx, reqPlan(mundo, 'fiesta'), 'Ocio').ilusion;
        const f = NOCHES[n.tipo];
        return adulta(mundo) && (f.entrada || f.colarse) ? preguntarEntrada(ctx, n.tipo) : preguntarBeber(ctx);
      }
      if (sucesoId === 'entrada') {
        if (opcionId === 'casa') return cancelar(ctx, 'Has visto la cola, has mirado el reloj y te has vuelto a casa.', 0.5);
        n.entrada = opcionId as Entrada;
        if (n.entrada === 'colarse' && !azar.ocurre(probabilidadColarse(mundo, n.van.length))) {
          const doble = aqui(mundo, (NOCHES[n.tipo!].entrada ?? 0) * 2);
          ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -2 });
          return plantear(ctx, 'pillada', n.tipo === 'casa' ? 'Quien ha abierto la puerta es quien vive aquí. No le suenas de nada.' : 'Una mano enorme se ha posado en tu hombro. No ha colado.', [
            ...(n.tipo === 'casa' ? [{ id: 'perdon', texto: 'Pedir perdón y presentarte', detalle: 'Con una sonrisa' }] : [{ id: 'pagar', texto: 'Pagar el doble', detalle: enMoneda(mundo, doble), ...falta(mundo, doble) }]),
            { id: 'verbena', texto: 'Ir a otro sitio', detalle: 'En el barrio hay música y es gratis' }, { id: 'casa', texto: 'Volver a casa' },
          ]);
        }
        if (n.entrada === 'colarse') { ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: 2 }); ctx.emitir('caracter.vive', { rasgo: 'valiente', puntos: 0.5 }); }
        const coste = costeEntrada(mundo, n.tipo!, n.entrada);
        if (coste) ctx.emitir('dinero.mueve', { concepto: 'Ocio', importe: -coste });
        return preguntarBeber(ctx);
      }
      if (sucesoId === 'pillada') {
        if (opcionId === 'casa') return cancelar(ctx, 'Os han echado antes de entrar. Es difícil batir ese récord.'.replace('Os han', n.van.length ? 'Os han' : 'Te han'));
        n.entrada = 'libre';
        if (opcionId === 'verbena') n.tipo = 'verbena';
        if (opcionId === 'pagar') { n.entrada = 'normal'; ctx.emitir('dinero.mueve', { concepto: 'Ocio', importe: -aqui(mundo, (NOCHES[n.tipo!].entrada ?? 0) * 2) }); }
        return preguntarBeber(ctx);
      }
      if (sucesoId === 'beber') {
        n.copas = Number(opcionId) as Copas;
        const coste = n.entrada === 'vip' || n.tipo === 'casa' ? 0 : Math.min(aqui(mundo, COPAS[n.copas]!.coste), Math.max(0, mundo.datos.dinero.efectivo));
        if (coste) ctx.emitir('dinero.mueve', { concepto: 'Ocio', importe: -coste });
        if (n.copas === 3) n.quedan = 2;
        return ctx.emitir('noche.vive', {});
      }
      if (sucesoId === 'vuelta') return regresar(ctx, n, opcionId);
    },
  },
};

function regresar(ctx: Contexto, n: Noche, como: string) {
  const { mundo, azar } = ctx, yo = mundo.protagonistaId;
  if (como === 'taxi') ctx.emitir('dinero.mueve', { concepto: 'Ocio', importe: -aqui(mundo, 18) });
  if (como === 'andando') ctx.emitir('energia.cambia', { puntos: -3 });
  if (como === 'conducir') {
    if (azar.ocurre(0.04 * n.copas ** 1.5)) {
      ctx.emitir('persona.efecto', { personaId: yo, salud: -14, felicidad: -14 });
      ctx.emitir('reputacion.cambia', { puntos: -8 });
      ctx.emitir('dinero.mueve', { concepto: 'Multas', importe: -aqui(mundo, 1500) });
      ctx.emitir('diario.anotar', { texto: 'Te has salido de la carretera después de beber. Has pasado semanas en el hospital y te han quitado el carné. No había nadie más en el cruce, y no dejas de pensarlo.', importante: true, tipo: 'salud' });
      for (const personaId of n.van) ctx.emitir('vinculo.cambia', { personaId, cercania: -10 });
    } else if (azar.ocurre(0.16 * n.copas)) {
      ctx.emitir('dinero.mueve', { concepto: 'Multas', importe: -aqui(mundo, 800) });
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: -7 });
      ctx.emitir('reputacion.cambia', { puntos: -3 });
      ctx.emitir('diario.anotar', { texto: 'Había un control a dos calles. Has dado positivo: multa, puntos fuera y la vuelta en el coche de la grúa.', importante: true, tipo: 'vida' });
    } else {
      ctx.emitir('persona.efecto', { personaId: yo, felicidad: -3 });
      ctx.emitir('diario.anotar', { texto: 'Has llegado a casa conduciendo y te han temblado las manos al apagar el motor. No vuelves a hacerlo.', menor: true });
    }
  }
  ctx.emitir('noche.termina', {});
}
