import { epocaDe, type IdEpoca } from '../datos/epocas';
import type { Sistema } from '../motor/tipos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** La época en la que empezó la vida. Hoy siempre es la contemporánea y ninguna pantalla la enseña (D-27). */
    epoca: IdEpoca;
  }
}

export const epoca: Sistema = {
  id: 'epoca',
  iniciar: ({ mundo }) => void (mundo.datos.epoca = epocaDe(mundo.anio).id),
};
