/** Cuando el plan es caro y alguien de los que irían no se lo puede permitir: puedes pagar su parte (D-236). */
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Contexto, Eventos, Mundo, Sistema } from '../motor/tipos';
import { cruceroPorId } from '../datos/cruceros';
import { planPorId } from '../datos/planes';
import { paisPorId } from '../datos/paises';
import { estudia, netoDe } from './ocupaciones';
import { acompanantes, costeOcio, costePlan, motivoNoPlan } from './ocio';
import { comoLlamas, elOtro, parejaActual } from './parentesco';
import { enMoneda } from './textos';
import { costeInvitado, motivoNoViajar, presupuestoViaje, quienesViajan, type PlanViaje } from './viajes';

export interface Salida { id: string; con: string | null }
declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Lo que estabas organizando cuando alguien te ha dicho que no puede pagarlo. */
    invitar?: { plan?: Salida; viaje?: PlanViaje; sin: string[] };
  }
  interface Eventos {
    /** Lo propones a los demás: si todos pueden pagarlo, se hace; si no, decides tú. */
    'invitar.plan': Salida;
    'invitar.viaje': PlanViaje;
  }
}

/** Desde este precio por persona (de España) hay quien tiene que echar cuentas. */
const CARO = 90;
/** Qué parte de lo que se gana y de lo ahorrado se puede ir en una salida o en un viaje. */
const PARTE = { plan: [0.012, 0.01], viaje: [0.06, 0.08] } as const;
type Tipo = keyof typeof PARTE;

const propio = (mundo: Mundo, id: string, tipo: Tipo) => PARTE[tipo][0] * netoDe(mundo, id) + PARTE[tipo][1] * (mundo.datos.riqueza[id]?.ahorros ?? 0);
/** Lo que alguien puede gastarse en esto. A quien depende de su casa se lo pagan en casa, si se sabe quiénes son. */
export function puedeGastar(mundo: Mundo, id: string, tipo: Tipo): number {
  const p = persona(mundo, id), vivos = (ids: string[]) => ids.filter((x) => mundo.personas[x] && !persona(mundo, x).fallecimiento);
  if (edadDe(mundo, p) < 18 || estudia(mundo, id)) {
    const padres = vivos(p.progenitores);
    if (!padres.length || padres.includes(mundo.protagonistaId)) return Infinity;
    return Math.max(propio(mundo, id, tipo), padres.reduce((n, x) => n + propio(mundo, x, tipo), 0) / 2);
  }
  // En una pareja, lo que entra es de los dos.
  const x = parejaActual(mundo, id), otra = x && vivos([elOtro(x, id)])[0], suyo = propio(mundo, id, tipo);
  return otra && otra !== mundo.protagonistaId ? Math.max(suyo, (suyo + propio(mundo, otra, tipo)) / 2) : suyo;
}

export function noPuedenPlan(mundo: Mundo, { id, con }: Salida): string[] {
  const p = planPorId(id);
  if (p.organiza || p.coste < CARO || edadDe(mundo, protagonista(mundo)) < 18) return [];
  const cuesta = costeOcio(mundo, p.coste);
  return acompanantes(mundo, id, con).filter((x) => puedeGastar(mundo, x, 'plan') < cuesta);
}
export const noPuedenViaje = (mundo: Mundo, plan: PlanViaje): string[] => {
  const cuesta = costeInvitado(mundo, plan);
  return quienesViajan(mundo, plan).filter((x) => !plan.invita?.includes(x) && puedeGastar(mundo, x, 'viaje') < cuesta);
};

const juntar = (xs: string[]) => xs.join(', ').replace(/, ([^,]*)$/, ' y $1');
const mayuscula = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

/** `todos`: quienes pagan lo suyo si nadie invita. */
function preguntar(ctx: Contexto, que: { plan?: Salida; viaje?: PlanViaje }, sin: string[], todos: string[], precio: number, total: (paga: string[]) => { cuesta: number; no: string | null }, solo: string | null) {
  const { mundo } = ctx, uno = sin.length === 1, nombres = juntar(sin.map((x) => comoLlamas(mundo, x))), van = todos.filter((x) => !sin.includes(x));
  const opcion = (id: string, texto: string, paga: string[]) => { const { cuesta, no } = total(paga); return { id, texto, detalle: `En total te costaría ${enMoneda(mundo, cuesta)}`, ...(no && { no }) }; };
  const donde = que.viaje?.crucero ? `al crucero ${cruceroPorId(que.viaje.crucero.id).por}` : que.viaje ? `al viaje ${que.viaje.paisId === protagonista(mundo).paisId ? 'por el país' : `a ${paisPorId(que.viaje.paisId).nombre}`}` : `al plan (${planPorId(que.plan!.id).nombre.replace(/^./, (c) => c.toLowerCase())})`;
  mundo.datos.invitar = { ...que, sin };
  ctx.emitir('decision.plantear', {
    origen: 'invitar', sucesoId: que.viaje ? 'viaje' : 'plan', personaId: sin[0],
    texto: `${mayuscula(nombres)} ${uno ? 'te ha dicho que no puede' : 'te han dicho que no pueden'} ir ${donde}: son ${enMoneda(mundo, precio)} por persona y ahora no se lo ${uno ? 'puede' : 'pueden'} permitir. ¿Qué haces?`,
    opciones: [
      opcion('pagar', van.length ? `Pagar lo de ${nombres}` : uno ? 'Decirle que invitas tú' : 'Decirles que invitas tú', sin),
      ...(van.length ? [opcion('todos', 'Invitar a todo el mundo', todos)] : []),
      { id: 'sin', texto: van.length ? `Ir sin ${nombres}` : 'Ir por tu cuenta', ...(solo && { no: solo }) },
      { id: 'dejarlo', texto: 'Dejarlo para otra vez' },
    ],
  });
}
/** Tus hijos menores siempre van a tu cargo: ni pagan ni hay que invitarlos. */
const pagan = (mundo: Mundo, ids: string[]) => ids.filter((x) => !(edadDe(mundo, persona(mundo, x)) < 18 && persona(mundo, x).progenitores.includes(mundo.protagonistaId)));
/** El motivo de «sin nadie más»: si no queda nadie, se va por tu cuenta. */
const sinEllos = (mundo: Mundo, plan: PlanViaje, sin: string[]): PlanViaje => { const p = { ...plan, sin }; return quienesViajan(mundo, p).length ? p : { ...plan, con: 'solo' }; };

export const invitar: Sistema = {
  id: 'invitar',
  propio: true,
  continua({ mundo }) { delete mundo.datos.invitar; },

  escucha: {
    'invitar.plan'(ctx, { id, con }) {
      const { mundo } = ctx, motivo = motivoNoPlan(mundo, id, con);
      if (motivo) throw new Error(motivo);
      const sin = noPuedenPlan(mundo, { id, con });
      if (!sin.length) return ctx.emitir('ocio.plan', { id, con });
      const todos = pagan(mundo, acompanantes(mundo, id, con)), quedan = acompanantes(mundo, id, con).length > sin.length;
      preguntar(ctx, { plan: { id, con } }, sin, todos, costeOcio(mundo, planPorId(id).coste),
        (paga) => ({ cuesta: costePlan(mundo, id, con, paga), no: motivoNoPlan(mundo, id, con, paga) }), motivoNoPlan(mundo, id, quedan ? con : null, false, quedan ? sin : []));
    },
    'invitar.viaje'(ctx, plan) {
      const { mundo } = ctx, motivo = motivoNoViajar(mundo, plan);
      if (motivo) throw new Error(motivo);
      const sin = noPuedenViaje(mundo, plan);
      if (!sin.length) return ctx.emitir('ocio.viaje', plan);
      preguntar(ctx, { viaje: plan }, sin, pagan(mundo, quienesViajan(mundo, plan)), costeInvitado(mundo, plan),
        (paga) => { const p = { ...plan, invita: paga }; return { cuesta: presupuestoViaje(mundo, p).total, no: motivoNoViajar(mundo, p) }; }, motivoNoViajar(mundo, sinEllos(mundo, plan, sin)));
    },

    'decision.respondida'(ctx, { origen, opcionId }) {
      if (origen !== 'invitar') return;
      const { mundo } = ctx, d = mundo.datos.invitar;
      delete mundo.datos.invitar;
      if (!d) return;
      const nombres = juntar(d.sin.map((x) => comoLlamas(mundo, x))), tipo = 'amistad' as const;
      if (opcionId === 'dejarlo') return ctx.emitir('diario.anotar', { texto: `Has dejado el plan para otra vez: ${nombres} no ${d.sin.length === 1 ? 'podía' : 'podían'} pagarlo.`, personas: d.sin, tipo, menor: true });
      const paga = opcionId === 'sin' ? [] : opcionId === 'pagar' ? d.sin : pagan(mundo, d.viaje ? quienesViajan(mundo, d.viaje) : acompanantes(mundo, d.plan!.id, d.plan!.con));
      const { id, con } = d.plan ?? { id: '', con: null }, quedan = !!d.plan && acompanantes(mundo, id, con, d.sin).length > 0;
      const viaje = d.viaje && (opcionId === 'sin' ? sinEllos(mundo, d.viaje, d.sin) : { ...d.viaje, invita: paga });
      const plan: Eventos['ocio.plan'] = opcionId === 'sin' ? { id, con: quedan ? con : null, ...(quedan && { sin: d.sin }), seguro: true as const } : { id, con, invita: paga, seguro: true as const };
      // Entre la pregunta y la respuesta han podido cambiar las cosas: una pelea, una mudanza o el dinero.
      const motivo = viaje ? motivoNoViajar(mundo, viaje) : motivoNoPlan(mundo, id, plan.con, plan.invita, plan.sin);
      if (motivo) return ctx.emitir('diario.anotar', { texto: `Al final no ha salido adelante ${viaje ? 'el viaje' : 'el plan'}. ${motivo}.`, menor: true });
      if (viaje) ctx.emitir('ocio.viaje', viaje); else ctx.emitir('ocio.plan', plan);
      if (opcionId === 'sin') { for (const x of d.sin) ctx.emitir('vinculo.cambia', { personaId: x, cercania: -2 }); return; }
      for (const x of paga) ctx.emitir('vinculo.cambia', { personaId: x, cercania: d.viaje ? 5 : 2 });
      if (paga.length) ctx.emitir('diario.anotar', { texto: `Has pagado lo de ${juntar(paga.map((x) => comoLlamas(mundo, x)))}. ${paga.length === 1 ? 'Te ha dado las gracias' : 'Te han dado las gracias'} más veces de las necesarias.`, personas: paga, tipo, menor: true });
    },
  },
};
