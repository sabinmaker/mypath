import { estiloDe, VARIANTES } from '../datos/variantes';
import type { Mundo } from '../motor/tipos';

/** El instrumento que mejor se te da. La voz cuenta como uno más. */
export function mejorInstrumento(mundo: Mundo, entre?: string[]): { id: string; nombre: string; nivel: number } | null {
  const { niveles } = mundo.datos.ocio, voz = niveles.coro ?? 0;
  const todos = [...(voz >= 1 ? [{ id: 'voz', nombre: 'Voz', nivel: voz }] : []), ...VARIANTES.musica!.map((v) => ({ id: v.id, nombre: v.nombre, nivel: niveles[estiloDe('musica', v.id)] ?? 0 }))];
  return todos.filter((x) => x.nivel >= 1 && (!entre || entre.includes(x.id))).sort((a, b) => b.nivel - a.nivel)[0] ?? null;
}
