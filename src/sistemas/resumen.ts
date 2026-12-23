import { persona, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { felicidadDe } from './animo';
import { patrimonioNeto } from './dinero';
import { energiaDe } from './energia';
import { reputacionDe } from './reputacion';
import { saludDe } from './salud';
import { suerteDe } from './suerte';

/** Cómo estabas en un momento dado. */
export interface Foto { salud: number; felicidad: number; energia: number; reputacion: number; patrimonio: number; suerte: number; cercania: Record<string, number> }
export interface ResumenAnual {
  /** El año que acaba de terminar y la edad que tenías. */
  anio: number;
  antes: Omit<Foto, 'cercania'>;
  ahora: Omit<Foto, 'cercania'>;
  ingresos: number;
  gastos: number;
  /** Los vínculos que más han cambiado, de más a menos. */
  personas: { id: string; cambio: number }[];
  suerte: 'buena' | 'mala' | null;
}

declare module '../motor/tipos' {
  interface DatosSistemas {
    resumen: { foto: Foto; ultimo: ResumenAnual | null };
  }
}

const CAMBIO_NOTABLE = 6;

export function retratar(mundo: Mundo): Foto {
  const yo = mundo.protagonistaId;
  return {
    salud: saludDe(mundo, yo), felicidad: felicidadDe(mundo, yo), energia: energiaDe(mundo), reputacion: reputacionDe(mundo), patrimonio: Math.round(patrimonioNeto(mundo)) + 0, suerte: suerteDe(mundo),
    cercania: Object.fromEntries(Object.entries(mundo.datos.vinculos.con).filter(([id]) => !persona(mundo, id).fallecimiento).map(([id, v]) => [id, Math.round(v.cercania)])),
  };
}

/** Va el último: compara cómo empezaste el año con cómo lo terminas. */
export const resumen: Sistema = {
  id: 'resumen',

  iniciar: ({ mundo }) => void (mundo.datos.resumen = { foto: { salud: 0, felicidad: 0, energia: 0, reputacion: 0, patrimonio: 0, suerte: 0, cercania: {} }, ultimo: null }),
  poblar: ({ mundo }) => void (mundo.datos.resumen.foto = retratar(mundo)),
  olvida: ({ mundo: { datos: { resumen: r } } }, id) => {
    delete r.foto.cercania[id];
    if (r.ultimo) r.ultimo.personas = r.ultimo.personas.filter((p) => p.id !== id);
  },

  anual({ mundo }) {
    const d = mundo.datos.resumen;
    if (protagonista(mundo).fallecimiento) return;
    const foto = retratar(mundo), { cercania: con, ...ahora } = foto, { cercania: antesCon, ...antes } = d.foto;
    const lineas = mundo.datos.dinero.cuentas?.lineas ?? [];
    const personas = Object.keys(con).filter((id) => antesCon[id] !== undefined).map((id) => ({ id, cambio: con[id]! - antesCon[id]! }))
      .filter((p) => Math.abs(p.cambio) >= CAMBIO_NOTABLE).sort((a, b) => Math.abs(b.cambio) - Math.abs(a.cambio)).slice(0, 3);
    // La racha nueva ya está echada: aquí cuenta la del año que termina.
    const s = antes.suerte;
    d.ultimo = {
      anio: mundo.anio - 1, antes, ahora, personas,
      ingresos: lineas.reduce((n, l) => n + Math.max(0, l.importe), 0), gastos: lineas.reduce((n, l) => n - Math.min(0, l.importe), 0) + 0,
      suerte: s > 0.45 ? 'buena' : s < -0.45 ? 'mala' : null,
    };
    d.foto = foto;
  },
};
