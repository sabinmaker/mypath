import { Azar } from '../motor/azar';
import type { Contexto, Mundo } from '../motor/tipos';

/** Lo que pasa sin que tú hagas nada usa su propio azar: así no cambia el resto de tu vida. */
export const azarDe = (mundo: Mundo, clave: string): Azar =>
  new Azar({ azar: [...`${clave}:${mundo.anio}`].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, mundo.semilla ^ 0x5bd1e995) });
export const aparte = (ctx: Contexto, clave: string): Contexto => ({ ...ctx, azar: azarDe(ctx.mundo, clave) });
