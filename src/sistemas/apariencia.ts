/** La apariencia, de 0 a 100, y los cambios de imagen durante la vida. */
import { CAMBIOS, ESTILOS, PELOS } from '../datos/aspecto';
import { BARBAS, PEINADOS } from '../datos/peinados';
import { edadDe, persona, protagonista } from '../motor/consultas';
import type { Mundo, Sistema } from '../motor/tipos';
import { imagenA, type Aspecto, type Look } from './aspecto';
import { caracterDe } from './caracter';
import { motivoFamilia } from './cuna';
import { aqui } from './lugar';
import { limitar, saludDe } from './salud';
import { enMoneda } from './textos';

export type Cambio = Omit<Look, 'desde' | 'retoques'>;
declare module '../motor/tipos' {
  interface Eventos {
    'imagen.cambiar': Cambio;
  }
}

/** Con lo que se nace, más la edad, la salud, la forma física y lo que uno se cuida. */
export function aparienciaDe(mundo: Mundo, id: string): number {
  const a = mundo.datos.aspecto[id], p = persona(mundo, id);
  if (!a) return 50;
  const edad = edadDe(mundo, p), i = imagenA(a, edad);
  const anios = edad < 16 ? 0 : edad < 30 ? 3 : 3 - (edad - 30) * 0.28;
  const reciente = a.looks?.length ? Math.max(0, 6 - (edad - a.looks.at(-1)!.desde) * 1.5) : 0;
  const duerme = id === mundo.protagonistaId ? [-4, 0, 2][mundo.datos.habitos.grado.sueno]! : 0;
  return Math.round(limitar(a.gracia + (i.retoques?.gracia ?? 0) + anios + (saludDe(mundo, id) - 70) * 0.12 + ((caracterDe(mundo, id).atributos.fisico ?? 50) - 50) * 0.14 + (edad >= 13 ? ESTILOS[i.estilo].gracia : 0) + reciente + duerme, 3, 99));
}

/** El aspecto con un cambio ya hecho a una edad. Dos cambios del mismo año se suman. */
export function conCambio(a: Aspecto, edad: number, cambio: Omit<Look, 'desde'>): Aspecto {
  const looks = [...(a.looks ?? [])], ultimo = looks.at(-1);
  const limpio = Object.fromEntries(Object.entries(cambio).filter(([, v]) => v !== undefined)) as Omit<Look, 'desde'>;
  if (!Object.keys(limpio).length) return a;
  if (ultimo?.desde === edad) looks[looks.length - 1] = { ...ultimo, ...(limpio.estilo && { ropa: null }), ...limpio };
  else looks.push({ desde: edad, ...limpio });
  return { ...a, looks };
}

const PARTES = Object.keys(CAMBIOS) as (keyof typeof CAMBIOS)[];
const partesDe = (c: Cambio) => PARTES.filter((k) => c[k] !== undefined);
/** Hasta los 18 paga la familia. */
export function costeCambio(mundo: Mundo, c: Cambio): number {
  return edadDe(mundo, protagonista(mundo)) < 18 ? 0 : aqui(mundo, partesDe(c).reduce((n, k) => n + (k === 'pelo' && c.pelo === 'natural' ? 20 : CAMBIOS[k].coste), 0));
}
export function motivoNoCambiar(mundo: Mundo, c: Cambio): string | null {
  const yo = protagonista(mundo), edad = edadDe(mundo, yo), partes = partesDe(c);
  if (yo.fallecimiento) return 'Esta vida ha terminado';
  if (!partes.length) return 'No has cambiado nada';
  const falta = Math.max(...partes.map((k) => CAMBIOS[k].edad));
  if (edad < falta) return `A partir de los ${falta} años`;
  if (mundo.datos.sucesos.pendiente) return 'Antes tienes que tomar la decisión pendiente';
  const familia = edad < 18 ? motivoFamilia(mundo, Math.max(...partes.map((k) => CAMBIOS[k].coste))) : null;
  if (familia) return familia;
  const coste = costeCambio(mundo, c);
  return coste > mundo.datos.dinero.efectivo ? `Necesitas ${enMoneda(mundo, coste)}` : null;
}

export const apariencia: Sistema = {
  id: 'apariencia',
  escucha: {
    'imagen.cambiar'(ctx, cambio) {
      const { mundo } = ctx, motivo = motivoNoCambiar(mundo, cambio);
      if (motivo) throw new Error(motivo);
      const yo = protagonista(mundo), a = mundo.datos.aspecto[yo.id]!, edad = edadDe(mundo, yo), coste = costeCambio(mundo, cambio);
      const primera = a.looks?.at(-1)?.desde !== edad;
      mundo.datos.aspecto[yo.id] = conCambio(a, edad, cambio);
      if (coste) ctx.emitir('dinero.mueve', { concepto: 'Cambio de imagen', importe: -coste });
      // El gusto de estrenar no se repite por cambiar varias veces el mismo año.
      if (primera) ctx.emitir('persona.efecto', { personaId: yo.id, felicidad: 2.5 });
      const partes = [
        cambio.peinado && `el peinado (${PEINADOS[cambio.peinado].nombre.toLowerCase()})`,
        cambio.pelo && (cambio.pelo === 'natural' ? 'el pelo, que vuelve a su color' : `el color del pelo (${PELOS[cambio.pelo].nombre.toLowerCase()})`),
        cambio.barba && `la barba (${BARBAS[cambio.barba].nombre.toLowerCase()})`, cambio.gafas !== undefined && 'las gafas',
        cambio.estilo ? `la forma de vestir (${ESTILOS[cambio.estilo].nombre.toLowerCase()})` : cambio.ropa !== undefined && 'la ropa',
      ].filter((x): x is string => !!x);
      ctx.emitir('diario.anotar', { texto: `Has cambiado de imagen: ${partes.join(', ').replace(/, ([^,]*)$/, ' y $1')}.`, menor: true, tipo: 'vida' });
    },
  },
};
