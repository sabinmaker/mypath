/** Dónde vas a vivir al llegar a otra ciudad: se elige antes de irse, o al llegar si te traslada un club o tu empresa. */
import type { TipoVivienda } from '../datos/precios';
import { ciudadPorId } from '../datos/paises';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { conQuienConsultar, opinionCompra } from './consulta';
import { conviviente, costeMudanza, costeVivienda, motivoNoPagarAlquiler, padresCerca } from './dinero';
import { hijosDe } from './parentesco';
import { enMoneda } from './textos';
import { alquilerCasa, costeEntrarDeAlquiler, desalojar, describirCasa, habitar, motivoNoAlquilar, motivoNoComprar, presupuesto, type Vivienda } from './viviendas';

export type Morada =
  | { como: 'compartido' | 'alquiler' | 'familia' }
  | { como: 'propia'; id: number }
  /** Una de las casas anunciadas, de alquiler o comprada. */
  | { como: 'casa'; ofertaId: number }
  | { como: 'comprar'; ofertaId: number; entrada: number; plazo: number };

declare module '../motor/tipos' {
  interface Eventos { /** Sin casa, te quedas donde te han puesto. */ 'morada.elegir': { casa: Morada | null } }
}

/** Te acaban de trasladar y todavía puedes elegir casa. La entrada del alquiler la paga quien te traslada. */
export function eligiendoCasa(mundo: Mundo): boolean {
  const { elige } = mundo.datos.residencia, yo = protagonista(mundo);
  return !!elige && elige.anio === mundo.anio && elige.ciudadId === yo.ciudadId && !yo.fallecimiento && edadDe(mundo, yo) >= 18;
}
/** Tus casas vacías de esta ciudad, y en la que ya estás. */
export const casasAqui = (mundo: Mundo): Vivienda[] => mundo.datos.viviendas.tuyas.filter((v) => v.ciudadId === protagonista(mundo).ciudadId && v.uso !== 'alquilada');
const hijosContigo = (mundo: Mundo) => hijosDe(mundo, mundo.protagonistaId).some((h) => !h.fallecimiento && edadDe(mundo, h) < 18 && h.ciudadId === protagonista(mundo).ciudadId && mundo.datos.descendencia.custodia[h.id] !== 'otro');
const compraDe = (x: Extract<Morada, { como: 'comprar' }>) => ({ ofertaId: x.ofertaId, entrada: x.entrada, plazo: x.plazo, uso: 'hogar' as const, aMedias: false });
const ofertaDe = (mundo: Mundo, id: number) => mundo.datos.viviendas.ofertas.find((o) => o.id === id);

/** Lo que pagas por entrar en esa casa. `mundo` es ya el de la ciudad nueva. */
export function entradaMorada(mundo: Mundo, x: Morada): number {
  if (x.como === 'familia' || x.como === 'propia') return 0;
  if (x.como === 'comprar') { const o = ofertaDe(mundo, x.ofertaId); return o ? presupuesto(mundo, o.precio, x.entrada, x.plazo, false).alFirmar : 0; }
  if (eligiendoCasa(mundo)) return 0;
  if (x.como === 'casa') { const o = ofertaDe(mundo, x.ofertaId); return o ? costeEntrarDeAlquiler(mundo, o) : 0; }
  return costeMudanza(mundo, x.como);
}
/** Lo que se paga al mes: alquiler o hipoteca. */
export function mesMorada(mundo: Mundo, x: Morada): number {
  if (x.como === 'comprar') { const o = ofertaDe(mundo, x.ofertaId); return o ? presupuesto(mundo, o.precio, x.entrada, x.plazo, false).cuota / 12 : 0; }
  if (x.como === 'casa') { const o = ofertaDe(mundo, x.ofertaId); return o ? alquilerCasa(mundo, o) / 12 : 0; }
  return x.como === 'propia' ? 0 : costeVivienda(corriente(mundo), x.como) / 12;
}
/** Sin la casa concreta que tuvieras, para saber lo que cuesta un piso cualquiera. */
const corriente = (mundo: Mundo): Mundo => { const { alquiler: _, ...viviendas } = mundo.datos.viviendas; return { ...mundo, datos: { ...mundo.datos, viviendas } }; };

export function motivoMorada(mundo: Mundo, x: Morada): string | null {
  const pareja = conviviente(mundo), entrada = entradaMorada(mundo, x);
  if (x.como === 'propia') return casasAqui(mundo).some((v) => v.id === x.id) ? null : 'No tienes esa casa libre';
  if (x.como === 'familia') return pareja ? 'Vas con tu pareja' : padresCerca(mundo) ? null : 'Tus padres no viven allí';
  if (x.como === 'casa') return motivoNoAlquilar(mundo, x.ofertaId, eligiendoCasa(mundo));
  if (x.como === 'comprar') {
    const compra = compraDe(x), motivo = motivoNoComprar(mundo, compra), otro = conQuienConsultar(mundo);
    if (motivo || !otro || otro !== pareja) return motivo;
    // Casados, la casa se elige entre los dos.
    const { gusta, pegas } = opinionCompra(mundo, otro, compra);
    return gusta >= 45 ? null : `${persona(mundo, otro).nombre} no quiere comprarla${pegas.length ? `: ${pegas.slice(0, 2).join(' y ')}` : ''}`;
  }
  if (x.como === 'compartido' && (pareja || hijosContigo(mundo))) return pareja ? 'Vas con tu pareja' : 'No cabéis con tus hijos';
  if (mundo.datos.dinero.efectivo < entrada) return `Para entrar necesitas ${enMoneda(mundo, entrada)}`;
  // Una habitación se encuentra siempre. Un piso para ti solo pide ingresos o ahorros; con familia, siempre hay alguno.
  return x.como === 'alquiler' && !pareja && !hijosContigo(mundo) && !eligiendoCasa(mundo) ? motivoNoPagarAlquiler(mundo, costeVivienda(corriente(mundo), 'alquiler')) : null;
}
/** La que se propone de entrada: la tuya, la de tus padres o lo que te puedas permitir. */
export function moradaDeEntrada(mundo: Mundo): Morada {
  const suya = casasAqui(mundo)[0], lista: Morada[] = [...(suya ? [{ como: 'propia' as const, id: suya.id }] : []), { como: 'alquiler' }, { como: 'familia' }, { como: 'compartido' }];
  return lista.find((x) => !motivoMorada(mundo, x)) ?? { como: 'compartido' };
}

const TEXTO: Record<Extract<TipoVivienda, 'familia' | 'compartido' | 'alquiler'>, string> = {
  familia: 'Te has instalado en casa de tus padres. Han fingido que no lo tenían todo preparado.',
  compartido: 'Te has instalado en una habitación de un piso compartido. En la nevera, cada balda tiene dueño.',
  alquiler: 'Has alquilado un piso. La primera noche has cenado en el suelo, y te ha encantado.',
};
export const morada: Sistema = {
  id: 'morada',
  escucha: {
    'morada.elegir'(ctx, { casa }) {
      const { mundo } = ctx, gratis = eligiendoCasa(mundo), motivo = casa && motivoMorada(mundo, casa);
      if (motivo) throw new Error(motivo);
      const entrada = casa ? entradaMorada(mundo, casa) : 0;
      delete mundo.datos.residencia.elige;
      if (!casa) return;
      if (casa.como === 'casa') return ctx.emitir('vivienda.alquilar', { ofertaId: casa.ofertaId, llegando: true, ...(gratis && { gratis }) });
      if (casa.como === 'comprar') return ctx.emitir('vivienda.comprar', { ...compraDe(casa), llegando: true });
      if (casa.como === 'propia') {
        const v = mundo.datos.viviendas.tuyas.find((x) => x.id === casa.id)!;
        if (v.uso === 'hogar') return;
        habitar(mundo, v);
        return ctx.emitir('diario.anotar', { texto: `Te has instalado en tu ${describirCasa(v).replace(/^./, (c) => c.toLowerCase())}, en ${ciudadPorId(v.ciudadId).nombre}. Olía a cerrado, pero era tuya.`, tipo: 'dinero' });
      }
      const igual = gratis && mundo.datos.dinero.vivienda === casa.como && !mundo.datos.viviendas.alquiler;
      if (igual) return;
      desalojar(mundo);
      if (entrada) ctx.emitir('dinero.mueve', { concepto: 'Entrada y mudanza', importe: -entrada });
      mundo.datos.dinero.vivienda = casa.como;
      ctx.emitir('diario.anotar', { texto: TEXTO[casa.como], tipo: 'dinero' });
    },
  },
};
