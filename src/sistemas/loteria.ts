import { enPrision } from './ausencia';
import { PRECIO_BOLETO, premioDe, PREMIOS, TOPE_BOLETOS } from '../datos/loteria';
import { edadDe, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { enMoneda } from './textos';

declare module '../motor/tipos' {
  interface DatosSistemas {
    loteria: {
      boletos: number;
      ganado: number;
      /** Lo último que has jugado: cuántos boletos han llevado cada premio, en el orden de PREMIOS. */
      ultimo: { boletos: number; premios: number[] } | null;
    };
  }
  interface Eventos { 'loteria.jugar': { boletos: number } }
}

export const loteriaInicial = (): Mundo['datos']['loteria'] => ({ boletos: 0, ganado: 0, ultimo: null });
export const totalPremios = (premios: number[]) => premios.reduce((n, veces, i) => n + veces * PREMIOS[i]!.importe, 0);

export function motivoNoJugar(mundo: Mundo, boletos: number): string | null {
  const yo = protagonista(mundo);
  return yo.fallecimiento ? 'Esta vida ha terminado' : edadDe(mundo, yo) < 18 ? 'Podrás jugar a los 18 años' : enPrision(mundo) ? 'En prisión no puedes'
    : mundo.datos.sucesos.pendiente ? 'Antes tienes que tomar la decisión pendiente'
      : !(Number.isInteger(boletos) && boletos >= 1) ? 'Elige cuántos boletos quieres'
        : boletos > TOPE_BOLETOS ? `Como mucho, ${TOPE_BOLETOS.toLocaleString('es-ES', { useGrouping: 'always' })} boletos de una vez`
          : boletos * PRECIO_BOLETO > mundo.datos.dinero.efectivo ? 'No tienes tanto dinero' : null;
}

/** Lo que se cuenta y lo que alegra cada premio importante, en el orden de PREMIOS. */
const ALEGRIA: [number, string][] = [
  [30, 'Te ha tocado el bote de la lotería. Has leído los números en voz alta, uno a uno, hasta quedarte sin voz.'],
  [22, 'Te ha tocado el segundo premio de la lotería. Has tenido que sentarte en el suelo de la cocina.'],
  [14, 'Te ha tocado el tercer premio de la lotería. Has mirado el boleto siete veces.'],
  [8, 'Te ha tocado el cuarto premio de la lotería. Lo has celebrado a gritos.'],
  [3, 'Te ha tocado el quinto premio de la lotería. Has invitado a una ronda.'],
];

export const loteria: Sistema = {
  id: 'loteria',
  propio: true,

  iniciar: ({ mundo }) => void (mundo.datos.loteria = loteriaInicial()),

  escucha: {
    'loteria.jugar'(ctx, { boletos }) {
      const { mundo, azar } = ctx, motivo = motivoNoJugar(mundo, boletos);
      if (motivo) throw new Error(motivo);
      const d = mundo.datos.loteria, premios = PREMIOS.map(() => 0);
      for (let i = 0; i < boletos; i++) { const cual = premioDe(azar.decimal()); if (cual >= 0) premios[cual]!++; }
      const ganado = totalPremios(premios);
      d.boletos += boletos;
      d.ganado += ganado;
      d.ultimo = { boletos, premios };
      ctx.emitir('dinero.mueve', { concepto: 'Boletos de lotería', importe: -boletos * PRECIO_BOLETO });
      if (ganado) ctx.emitir('dinero.mueve', { concepto: 'Premios de lotería', importe: ganado });
      ALEGRIA.forEach(([felicidad, texto], i) => {
        if (!premios[i]) return;
        ctx.emitir('persona.efecto', { personaId: mundo.protagonistaId, felicidad });
        ctx.emitir('diario.anotar', { texto: `${texto} Son ${enMoneda(mundo, PREMIOS[i]!.importe * premios[i]!)}.`, importante: i < 4, tipo: 'dinero' });
      });
    },
  },
};
