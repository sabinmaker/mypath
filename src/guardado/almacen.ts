import type { Mundo } from '../motor/tipos';
import { aTexto, deTexto, ErrorPartida, type Partida, type ResumenPartida } from './formato';

import { separarHabilidades } from '../sistemas/atleta';

export const ESPACIOS = [1, 2, 3] as const;
export type Espacio = (typeof ESPACIOS)[number];

/** Lo que cada dispositivo debe ofrecer. `leerCopia` devuelve el guardado anterior. */
export interface Almacen {
  leer(espacio: Espacio): Promise<string | null>;
  leerCopia(espacio: Espacio): Promise<string | null>;
  /** Debe conservar el guardado anterior como copia y no dejar nunca uno a medias. */
  escribir(espacio: Espacio, texto: string): Promise<void>;
  /** Deja el espacio vacío: se van la partida y su copia anterior. */
  borrar(espacio: Espacio): Promise<void>;
}

export type EstadoEspacio =
  | { tipo: 'vacio' }
  | { tipo: 'partida'; resumen: ResumenPartida; mundo: Mundo }
  | { tipo: 'error'; mensaje: string; copia: ResumenPartida | null };

function intentar(texto: string | null): Partida | null {
  try {
    return texto === null ? null : deTexto(texto);
  } catch {
    return null;
  }
}

export async function mirarEspacio(almacen: Almacen, espacio: Espacio): Promise<EstadoEspacio> {
  try {
    const texto = await almacen.leer(espacio);
    if (texto === null) return { tipo: 'vacio' };
    const { resumen, mundo } = deTexto(texto);
    return { tipo: 'partida', resumen, mundo };
  } catch (error) {
    const copia = intentar(await almacen.leerCopia(espacio).catch(() => null));
    return {
      tipo: 'error', copia: copia?.resumen ?? null,
      mensaje: error instanceof ErrorPartida ? error.message : 'No se ha podido leer esta ranura.',
    };
  }
}

export async function cargar(almacen: Almacen, espacio: Espacio, copia = false): Promise<Mundo> {
  const texto = await (copia ? almacen.leerCopia(espacio) : almacen.leer(espacio));
  if (texto === null) throw new ErrorPartida('danada');
  const { mundo } = deTexto(texto);
  separarHabilidades(mundo);
  return mundo;
}

export async function guardar(almacen: Almacen, espacio: Espacio, mundo: Mundo): Promise<void> {
  const texto = aTexto(mundo);
  await almacen.escribir(espacio, texto);
  if ((await almacen.leer(espacio)) !== texto) throw new Error('El guardado no se ha podido verificar.');
}

export async function borrar(almacen: Almacen, espacio: Espacio): Promise<void> {
  await almacen.borrar(espacio);
  if ((await almacen.leer(espacio)) !== null) throw new Error('La partida no se ha podido borrar.');
}
