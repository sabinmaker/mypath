import type { Azar } from '../motor/azar';
import type { Mundo, Sistema } from '../motor/tipos';
import { limitar } from './salud';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** De -1 a 1. Una parte acompaña toda la vida y otra cambia cada año. Nunca se enseña como número. */
    suerte: { vida: number; racha: number };
  }
}

/** Cuánto puede sumar o restar la suerte, como mucho, a una probabilidad. Lo demás lo ponen tus capacidades. */
const PESO = 0.07;
const redondear = (n: number) => Math.round(n * 100) / 100 + 0;
const deVida = (azar: Azar) => redondear(limitar(azar.normal(0.25), -0.6, 0.6));
const deRacha = (azar: Azar) => redondear(limitar(azar.normal(0.35), -0.9, 0.9));

export const suerteDe = (mundo: Mundo) => limitar(mundo.datos.suerte.vida * 0.5 + mundo.datos.suerte.racha, -1, 1);
/** Una probabilidad, empujada un poco por la suerte. */
export const conSuerte = (mundo: Mundo, probabilidad: number, peso = PESO) => limitar(probabilidad + suerteDe(mundo) * peso, 0, 1);

export const suerte: Sistema = {
  id: 'suerte',
  propio: true,
  iniciar: ({ mundo, azar }) => void (mundo.datos.suerte = { vida: deVida(azar), racha: 0 }),
  anual: ({ mundo, azar }) => void (mundo.datos.suerte.racha = redondear(limitar(mundo.datos.suerte.racha * 0.3 + deRacha(azar), -1, 1))),
};
