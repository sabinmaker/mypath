import type { Mundo, Sistema } from '../motor/tipos';
import { porRasgos } from './caracter';
import { animoPorCansancio } from './bienestar';
import { animoPorEnfermedad } from './enfermedades';
import { animoPorEstres } from './estres';
import { animoPorHabitos } from './habitos';
import { limitar, saludDe } from './salud';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** `caracter`: lo alegre que se es de nacimiento, aparte de los rasgos. */
    animo: Record<string, { valor: number; caracter: number }>;
  }
}

export const felicidadDe = (mundo: Mundo, id: string): number =>
  Math.round(mundo.datos.animo[id]?.valor ?? 0);

export const animo: Sistema = {
  id: 'animo',

  iniciar: ({ mundo }) => void (mundo.datos.animo = {}),

  nace({ mundo, azar }, p) {
    if (p.fallecimiento) return;
    const caracter = Math.round(azar.normal(5) * 10) / 10 || 0;
    mundo.datos.animo[p.id] = { caracter, valor: limitar(72 + caracter + porRasgos(mundo, p.id, 'animo'), 5) };
  },

  olvida: ({ mundo }, id) => void delete mundo.datos.animo[id],

  anual({ mundo, azar }) {
    for (const [id, estado] of Object.entries(mundo.datos.animo)) {
      if (mundo.personas[id]!.fallecimiento) continue;
      // La mala salud y la soledad pesan en el ánimo.
      const compania = id === mundo.protagonistaId ? mundo.datos.vinculos.compania + animoPorHabitos(mundo) + animoPorCansancio(mundo) : 0;
      const meta = 70 + estado.caracter + porRasgos(mundo, id, 'animo') + animoPorEstres(mundo, id) + compania + animoPorEnfermedad(mundo, id) + Math.min(0, (saludDe(mundo, id) - 60) * 0.4);
      estado.valor = limitar(estado.valor + (meta - estado.valor) * 0.3 + azar.normal(3));
    }
  },

  escucha: {
    'persona.efecto'({ mundo }, { personaId, felicidad }) {
      const estado = mundo.datos.animo[personaId];
      if (estado && felicidad) estado.valor = limitar(estado.valor + felicidad);
    },
    'persona.fallece'(ctx, { personaId }) {
      const vinculo = ctx.mundo.datos.vinculos.con[personaId];
      if (vinculo && personaId !== ctx.mundo.protagonistaId) {
        ctx.emitir('persona.efecto', {
          personaId: ctx.mundo.protagonistaId, felicidad: -Math.round((vinculo.cercania / 100) ** 1.5 * 34),
        });
      }
    },
  },
};
