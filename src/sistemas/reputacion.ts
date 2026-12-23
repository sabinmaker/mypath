import type { Mundo, Sistema } from '../motor/tipos';
import { limitar } from './salud';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** Lo que se dice de ti, de 0 a 100. 50 es no llamar la atención. */
    reputacion: { valor: number };
  }
  interface Eventos {
    'reputacion.cambia': { puntos: number };
  }
}

export const reputacionDe = (mundo: Mundo) => Math.round(mundo.datos.reputacion.valor);
/** Lo que suma o resta a una probabilidad: de -0,1 a 0,1. */
export const porReputacion = (mundo: Mundo) => (mundo.datos.reputacion.valor - 50) / 500;
export const describirReputacion = (n: number) => (n >= 78 ? 'Excelente' : n >= 60 ? 'Buena' : n >= 40 ? 'Normal' : n >= 22 ? 'Dudosa' : 'Muy mala');

export const reputacion: Sistema = {
  id: 'reputacion',
  propio: true,
  iniciar: ({ mundo }) => void (mundo.datos.reputacion = { valor: 50 }),
  /** La gente olvida despacio, lo bueno y lo malo; una adicción fuerte acaba sabiéndose. */
  anual(ctx) {
    const { reputacion: r, habitos: { adicciones } } = ctx.mundo.datos;
    if (Object.values(adicciones).some((x) => x! >= 55)) ctx.emitir('reputacion.cambia', { puntos: -2.5 });
    r.valor = Math.round((r.valor + (50 - r.valor) * 0.04) * 10) / 10;
  },
  escucha: {
    'reputacion.cambia'({ mundo: { datos: { reputacion: r } } }, { puntos }) {
      // Cuanto más lejos de lo normal, más cuesta seguir alejándose.
      const lejos = Math.abs(r.valor - 50) / 50, seAleja = puntos > 0 === r.valor > 50;
      r.valor = Math.round(limitar(r.valor + puntos * (seAleja ? 1 - lejos * 0.7 : 1)) * 10) / 10;
    },
  },
};
