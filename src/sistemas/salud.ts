import { GENES, type Gen } from '../datos/genes';
import { sangreDe } from './parentesco';
import type { Azar } from '../motor/azar';
import { saludPorEnfermedad } from './enfermedades';
import { saludPorHabitos } from './habitos';
import { caracterDe, porRasgos } from './caracter';
import { edadDe, persona } from '../motor/consultas';
import type { Mundo, Persona, Sistema } from '../motor/tipos';
import { ajusteVida, paisDe } from './lugar';

/** `genes`: uno por cada GENES, en su orden. Lo normal es 0; positivo es mejor. */
export interface EstadoSalud { valor: number; constitucion: number; genes: number[] }

declare module '../motor/tipos' {
  interface DatosSistemas {
    /** `constitucion` es la suerte genética: positiva, más salud de lo habitual. */
    salud: Record<string, EstadoSalud>;
  }
  interface Eventos {
    /** Algo mejora o empeora el estado de una persona. */
    'persona.efecto': { personaId: string; salud?: number; felicidad?: number };
  }
}

export const limitar = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));

/** Parte del riesgo de morir que no viene de una enfermedad conocida. */
const PARTE_REPENTINA = 0.25;

/** Salud habitual a cada edad. */
export const saludEsperada = (edad: number, vejez = 0) => limitar(94 - 42 * (edad / 85) ** 3 + vejez * limitar((edad - 40) * 0.08, 0, 4), 15);

export const genDe = (e: Pick<EstadoSalud, 'genes'> | null | undefined, gen: Gen) => e?.genes[GENES.indexOf(gen)] ?? 0;
/** Lo heredado de una persona, viva o recordada. */
export const genDePersona = (mundo: Mundo, id: string, gen: Gen) => genDe(mundo.datos.salud[id] ?? mundo.datos.pasado?.gente[id]?.salud, gen);
/** Se parece a sus padres, sin ser una copia. Sin padres conocidos, lo decide la suerte. */
export const heredarGenes = (azar: Azar, padres: number[][]): number[] =>
  GENES.map((_, i) => Math.round(limitar((padres.length ? (padres.reduce((n, g) => n + (g[i] ?? 0), 0) / padres.length) * 0.75 : 0) + azar.normal(padres.length ? 0.85 : 1), -3, 3) * 10) / 10 || 0);

/**
 * Probabilidad de morir en un año. Crece con la edad según la ley de Gompertz,
 * ajustada a una esperanza de vida cercana a la española, y varía con la salud.
 * `ajuste` son los años que se vive de más o de menos en el país.
 */
export function riesgoAnual(edad: number, sexo: Persona['sexo'], salud: number, parte = PARTE_REPENTINA, ajuste = 0, peligro = 1): number {
  if (edad === 0) return 0.0026 * Math.exp(-ajuste * 0.17);
  const ritmo = 0.115;
  const edadTipica = sexo === 'mujer' ? 91 : 86.5;
  // Las enfermedades de `enfermedades.ts` suman su propio riesgo: esto es todo lo demás.
  const vejez = parte * ritmo * Math.exp(ritmo * (edad - edadTipica - ajuste));
  const accidentes = peligro * (edad < 15 ? 0.00006 : 0.0002) * Math.max(0.5, 1 - ajuste * 0.12);
  const porSalud = Math.exp((saludEsperada(edad) - salud) / 25);
  // Pasados los cien, las enfermedades ya no explican por sí solas lo raro que es seguir cumpliendo.
  const centenario = (1 - parte) * Math.min(0.5, Math.max(0, edad - 97) * 0.06);
  return 1 - Math.exp(-(vejez + accidentes) * porSalud - centenario);
}

export function causa(azar: Azar, edad: number): string {
  if (edad < 2) return 'complicaciones de salud en sus primeros meses';
  if (edad < 45) {
    return azar.elegirPorPeso([
      { peso: 5, causa: 'un accidente de tráfico' },
      { peso: 2, causa: 'un accidente doméstico' },
      { peso: 4, causa: 'una enfermedad repentina' },
    ]).causa;
  }
  if (edad < 85) {
    return azar.elegirPorPeso([
      { peso: 4, causa: 'una parada cardíaca' },
      { peso: 3, causa: 'una infección respiratoria' },
      { peso: 2, causa: 'una infección repentina' },
      { peso: 1, causa: 'una caída en casa' },
    ]).causa;
  }
  return azar.elegirPorPeso([
    { peso: 5, causa: 'causas naturales' },
    { peso: 2, causa: 'una parada cardíaca' },
    { peso: 2, causa: 'una infección respiratoria' },
  ]).causa;
}

/** Muerte de alguien cuya vida no se ha simulado, a partir de una edad. */
export function edadDeMuerte(azar: Azar, sexo: Persona['sexo'], desde: number, ajuste = 0): { edad: number; causa: string } {
  let edad = desde;
  while (!azar.ocurre(riesgoAnual(edad, sexo, saludEsperada(edad), 1, ajuste))) edad++;
  return { edad, causa: edad >= 45 && azar.ocurre(0.5) ? azar.elegir(['un cáncer', 'un cáncer', 'un infarto', 'un ictus', 'un alzhéimer']) : causa(azar, edad) };
}

export const saludDe = (mundo: Mundo, id: string): number => Math.round(mundo.datos.salud[id]?.valor ?? 0);

export const salud: Sistema = {
  id: 'salud',

  iniciar: ({ mundo }) => void (mundo.datos.salud = {}),

  nace({ mundo, azar }, p) {
    if (p.fallecimiento) return;
    const constitucion = Math.round(azar.normal(4) * 10) / 10 || 0;
    const padres = sangreDe(p).map((id) => (mundo.datos.salud[id] ?? mundo.datos.pasado?.gente[id]?.salud)?.genes).filter((g) => !!g);
    const genes = heredarGenes(azar, padres);
    mundo.datos.salud[p.id] = {
      genes, constitucion, valor: limitar(saludEsperada(edadDe(mundo, p), genDe({ genes }, 'vejez')) + constitucion + azar.normal(2), 1),
    };
  },

  olvida: ({ mundo }, id) => void delete mundo.datos.salud[id],

  anual(ctx) {
    const { mundo, azar } = ctx;
    for (const p of Object.values(mundo.personas)) {
      const estado = mundo.datos.salud[p.id];
      if (p.fallecimiento || !estado) continue;
      const edad = edadDe(mundo, p);
      const vejez = genDe(estado, 'vejez');
      const meta = saludEsperada(edad, vejez) + estado.constitucion + saludPorEnfermedad(mundo, p.id) + (p.id === mundo.protagonistaId ? saludPorHabitos(mundo) : 0)
        // Estar en forma protege; el estrés que no baja, desgasta.
        + (caracterDe(mundo, p.id).atributos.fisico - 40) * 0.05 - Math.max(0, (mundo.datos.estres[p.id] ?? 0) - 58) * 0.12;
      estado.valor = limitar(estado.valor + (meta - estado.valor) * 0.3 + azar.normal(2), 1);
      // El primer año se juzga con el riesgo de un recién nacido.
      if (azar.ocurre(riesgoAnual(edad - 1, p.sexo, estado.valor, PARTE_REPENTINA, ajusteVida(paisDe(mundo, p.id)) + vejez * 1.6, 1 + porRasgos(mundo, p.id, 'riesgo') * 5))) {
        estado.valor = 0;
        ctx.emitir('persona.fallece', { personaId: p.id, causa: causa(azar, edad) });
      }
    }
  },

  escucha: {
    'persona.efecto'({ mundo }, { personaId, salud: cambio }) {
      const estado = mundo.datos.salud[personaId];
      if (!estado || !cambio || persona(mundo, personaId).fallecimiento) return;
      // Un suceso no mata por sí solo: aumenta el riesgo del año siguiente.
      estado.valor = limitar(estado.valor + cambio, 1);
    },
  },
};
