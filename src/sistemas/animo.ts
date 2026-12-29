import type { Mundo, Sistema } from '../motor/tipos';
import { porRasgos } from './caracter';
import { animoPorCansancio } from './bienestar';
import { animoPorEnfermedad } from './enfermedades';
import { animoPorEstres } from './estres';
import { aliviarDuelo, llorar, type Duelo } from './duelo';
import { animoPorHabitos } from './habitos';
import { limitar, saludDe } from './salud';

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** `caracter`: lo alegre que se es de nacimiento, aparte de los rasgos. */
    animo: Record<string, { valor: number; caracter: number; /** Solo el protagonista: a quién ha perdido y cuánto le queda de duelo. */ duelo?: Duelo }>;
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
      const { duelo } = estado;
      // El año en que pierdes a alguien no se remonta nada.
      if (duelo?.desde === mundo.anio) continue;
      const meta = 70 + estado.caracter + porRasgos(mundo, id, 'animo') + animoPorEstres(mundo, id) + compania + animoPorEnfermedad(mundo, id) + Math.min(0, (saludDe(mundo, id) - 60) * 0.4);
      // De duelo cuesta mucho más volver a estar bien.
      estado.valor = limitar(estado.valor + (meta - estado.valor) * (duelo && duelo.meses > 0 && meta > estado.valor ? 0.1 : 0.3) + azar.normal(3));
      if (duelo) { duelo.meses -= 12; duelo.compania = 0; if (duelo.meses <= 0) delete estado.duelo; }
    }
  },

  escucha: {
    'persona.efecto'({ mundo }, { personaId, felicidad }) {
      const estado = mundo.datos.animo[personaId];
      if (estado && felicidad) estado.valor = limitar(estado.valor + felicidad);
    },
    'persona.fallece'(ctx, { personaId }) {
      const { mundo } = ctx, yo = mundo.protagonistaId;
      if (personaId === yo || !mundo.datos.vinculos.con[personaId] || mundo.personas[yo]!.fallecimiento) return;
      const pena = llorar(mundo, personaId);
      if (pena) ctx.emitir('persona.efecto', { personaId: yo, felicidad: -pena });
    },
    'actividad.hecha'({ mundo }, { clave, personaId }) {
      if (clave === 'cuidado:terapia') aliviarDuelo(mundo, 8, false);
      else if (personaId) aliviarDuelo(mundo, clave === 'cuidado:hablar' ? 3 : 1, true);
    },
    'trato.vivido': ({ mundo }, { salio }) => { if (salio === 'bien') aliviarDuelo(mundo, 1, true); },
  },
};
