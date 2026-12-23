import { PARTICIPACION_GRANDE, PARTICIPACION_MAXIMA } from '../datos/bolsa';
import { ACTIVOS, activoPorId, COMISION, TOPE_PENSIONES } from '../datos/inversiones';
import { edadDe, protagonista } from '../motor/consultas';
import type { Contexto, Mundo, Sistema } from '../motor/tipos';
import { jubilacionDe, redondo, renta } from './lugar';
import { nombreActivo, vacasFlacas } from './mercado';
import { enMoneda } from './textos';

export interface Posicion { valor: number; coste: number }

declare module '../motor/tipos' {
  interface DatosSistemas {
    inversiones: {
      cartera: Record<string, Posicion>;
      /** Aportado este año al plan de pensiones. */
      aportado: { anio: number; importe: number };
      /** Lo que ya has ganado o perdido al vender, y los dividendos cobrados. */
      realizado: number;
      dividendos: number;
    };
  }
  interface Eventos {
    'inversion.comprar': { id: string; importe: number };
    'inversion.vender': { id: string; parte: number };
  }
}

export const valorInversiones = (mundo: Mundo) => Object.values(mundo.datos.inversiones.cartera).reduce((n, p) => n + p.valor, 0);

/** Qué parte de una empresa que cotiza es tuya, de 0 a 1. */
export const participacion = (mundo: Mundo, id: string) => { const x = mundo.datos.mercado.bolsa[id], p = mundo.datos.inversiones.cartera[id]; return x && p ? p.valor / (x.valor * 1e6) : 0; };
export const participacionesGrandes = (mundo: Mundo) => Object.keys(mundo.datos.inversiones.cartera).filter((id) => participacion(mundo, id) >= PARTICIPACION_GRANDE);
/** Dividendos que cobrarías en un año corriente. */
export const dividendosPrevistos = (mundo: Mundo) => Math.round(Object.entries(mundo.datos.inversiones.cartera).reduce((n, [id, p]) => n + p.valor * (activoPorId(id).dividendo ?? 0) * (vacasFlacas(mundo) ? 0.6 : 1), 0));

const general = (mundo: Mundo): string | null =>
  protagonista(mundo).fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, protagonista(mundo)) < 18 ? 'Podrás invertir a los 18 años'
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente' : null;

export const topePensiones = (mundo: Mundo) => redondo(renta(mundo, TOPE_PENSIONES));
export const edadPensiones = (mundo: Mundo) => jubilacionDe(mundo) + 2;
const margenPensiones = (mundo: Mundo) => topePensiones(mundo) - (mundo.datos.inversiones.aportado.anio === mundo.anio ? mundo.datos.inversiones.aportado.importe : 0);

export function motivoNoInvertir(mundo: Mundo, id: string, importe: number): string | null {
  const comun = general(mundo);
  if (comun) return comun;
  if (!(importe >= 100)) return `Lo mínimo son ${enMoneda(mundo, 100)}`;
  if (activoPorId(id).tipo === 'pensiones') {
    if (mundo.datos.trabajo.jubilacion) return 'Ya te has jubilado';
    if (importe > margenPensiones(mundo)) return `Solo puedes aportar ${enMoneda(mundo, topePensiones(mundo))} al año`;
  }
  const x = mundo.datos.mercado.bolsa[id];
  if (x && ((mundo.datos.inversiones.cartera[id]?.valor ?? 0) + importe) / (x.valor * 1e6) > PARTICIPACION_MAXIMA) return 'No se vende más de la mitad de una empresa que cotiza';
  return importe > mundo.datos.dinero.efectivo ? 'No tienes tanto dinero' : null;
}
export function motivoNoVender(mundo: Mundo, id: string): string | null {
  if (!mundo.datos.inversiones.cartera[id]) return 'No tienes nada aquí';
  return general(mundo) ?? (activoPorId(id).tipo === 'pensiones' && !mundo.datos.trabajo.jubilacion && edadDe(mundo, protagonista(mundo)) < edadPensiones(mundo) ? 'Hasta que te jubiles no puedes tocarlo' : null);
}

/** Lo que recibirías por una parte, con la comisión ya descontada. */
export function alVender(mundo: Mundo, id: string, parte: number): { neto: number; ganancia: number } {
  const p = mundo.datos.inversiones.cartera[id]!, neto = Math.round(p.valor * parte * (1 - COMISION[activoPorId(id).tipo]));
  return { neto, ganancia: Math.round(neto - p.coste * parte) };
}

/** Vende y devuelve lo que hay que ingresar. */
export function venderInversion(mundo: Mundo, id: string, parte: number): { neto: number; ganancia: number } {
  const { cartera } = mundo.datos.inversiones, p = cartera[id]!, venta = alVender(mundo, id, parte);
  mundo.datos.inversiones.realizado += venta.ganancia;
  if (parte >= 1) delete cartera[id];
  else { p.valor = Math.round(p.valor * (1 - parte)); p.coste = Math.round(p.coste * (1 - parte)); }
  return venta;
}

export const inversiones: Sistema = {
  id: 'inversiones',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.inversiones = { cartera: {}, aportado: { anio: 0, importe: 0 }, realizado: 0, dividendos: 0 }),

  anual(ctx) {
    const { mundo } = ctx;
    if (protagonista(mundo).fallecimiento) return;
    const d = mundo.datos.inversiones, { cambio, crisis } = mundo.datos.mercado;
    let antes = 0, ahora = 0;
    for (const a of ACTIVOS) {
      const p = d.cartera[a.id];
      if (!p) continue;
      antes += p.valor;
      p.valor = Math.round(p.valor * (1 + cambio[a.id]!));
      ahora += p.valor;
      if (p.valor >= 1) continue;
      delete d.cartera[a.id];
      d.realizado -= p.coste;
      ctx.emitir('diario.anotar', { texto: `${a.nombre} ha quebrado. Los ${enMoneda(mundo, p.coste)} que habías puesto ya no existen.`, importante: true, tipo: 'dinero' });
      ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
    }
    const dividendos = dividendosPrevistos(mundo);
    if (dividendos) { d.dividendos += dividendos; ctx.emitir('dinero.mueve', { concepto: 'Dividendos', importe: dividendos }); }
    const dif = ahora - antes;
    if (antes < renta(mundo, 1000) || Math.abs(dif) < Math.max(renta(mundo, 400), antes * 0.08)) return;
    // Perder duele más de lo que alegra ganar.
    const pesa = Math.min(1, Math.abs(dif) / renta(mundo, 20_000));
    ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: dif > 0 ? 3 * pesa : -7 * pesa });
    ctx.emitir('diario.anotar', { texto: dif > 0 ? `Tus inversiones han ganado ${enMoneda(mundo, dif)} este año.` : `${crisis ? 'La crisis ha hundido la bolsa. ' : ''}Tus inversiones han perdido ${enMoneda(mundo, -dif)} este año.`, importante: Math.abs(dif) > renta(mundo, 30_000), menor: Math.abs(dif) <= renta(mundo, 30_000), tipo: 'dinero' });
  },

  escucha: {
    'bolsa.desaparece'(ctx, { id, nombre, por, prima = 0 }) {
      const { mundo } = ctx, d = mundo.datos.inversiones, p = d.cartera[id];
      if (!p) return;
      delete d.cartera[id];
      if (!por) {
        d.realizado -= p.coste;
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad: -6 });
        return ctx.emitir('diario.anotar', { texto: `${nombre} ha quebrado. Los ${enMoneda(mundo, p.coste)} que habías puesto ya no existen.`, importante: true, tipo: 'dinero' });
      }
      const suyo = (d.cartera[por] ??= { valor: 0, coste: 0 }), vale = Math.round(p.valor * (1 + prima));
      suyo.valor += vale;
      suyo.coste += p.coste;
      ctx.emitir('diario.anotar', { texto: `${nombreActivo(mundo, por)} ha comprado ${nombre}. A cambio de tus acciones te han dado ${enMoneda(mundo, vale)} en acciones de la compradora.`, importante: true, tipo: 'dinero' });
    },

    'inversion.comprar'(ctx, { id, importe }) {
      const { mundo } = ctx;
      const motivo = motivoNoInvertir(mundo, id, importe);
      if (motivo) throw new Error(motivo);
      const d = mundo.datos.inversiones, a = activoPorId(id), cantidad = Math.round(importe);
      const p = (d.cartera[id] ??= { valor: 0, coste: 0 }), tenias = participacion(mundo, id);
      p.valor += Math.round(cantidad * (1 - COMISION[a.tipo]));
      p.coste += cantidad;
      ctx.emitir('dinero.mueve', { concepto: a.tipo === 'ahorro' ? 'Al depósito' : a.tipo === 'pensiones' ? 'Plan para la jubilación' : 'Compra de inversiones', importe: -cantidad });
      if (tenias < PARTICIPACION_GRANDE && participacion(mundo, id) >= PARTICIPACION_GRANDE) ctx.emitir('diario.anotar', { texto: `Ya tienes más del 5 % de ${nombreActivo(mundo, id)}. Te han llamado para presentarse, con mucha educación.`, importante: true, tipo: 'dinero' });
      if (a.tipo === 'pensiones') {
        d.aportado = { anio: mundo.anio, importe: topePensiones(mundo) - margenPensiones(mundo) + cantidad };
      }
    },
    'inversion.vender'(ctx: Contexto, { id, parte }) {
      const { mundo } = ctx;
      const motivo = parte > 0 && parte <= 1 ? motivoNoVender(mundo, id) : 'Esa parte no existe';
      if (motivo) throw new Error(motivo);
      const { neto } = venderInversion(mundo, id, parte);
      ctx.emitir('dinero.mueve', { concepto: 'Venta de inversiones', importe: neto });
    },
  },
};
