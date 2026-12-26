import { ACCIONES, type ClaseAccion } from '../datos/acciones';
import type { Mundo } from '../motor/tipos';
import { probabilidad, vinculoCon, type AccionPosible } from '../sistemas/vinculos';

export const A_LA_VISTA = 6;
/** Los pasos que merece la pena ver sin buscarlos, por orden. Los demás están en «Ver todas». */
const PASOS = ['desbloquear', 'cuidar', 'problemas', 'casarse', 'convivir', 'volverjuntos', 'salir', 'amistad', 'mejoramigo', 'hijo', 'volver', 'custodia', 'suegros'];
const CLASES: ClaseAccion[] = ['charla', 'juntos', 'detalle', 'salir', 'hijos'];

/** Las que mejor os vienen ahora: hacer las paces si hay enfado, los pasos importantes y una de cada tipo. */
export function recomendadas(mundo: Mundo, id: string, todas: AccionPosible[]): AccionPosible[] {
  if (todas.length <= A_LA_VISTA) return todas;
  const v = vinculoCon(mundo, id)!, elegidas: AccionPosible[] = [], pon = (a: AccionPosible | undefined) => { if (a && elegidas.length < A_LA_VISTA && !elegidas.includes(a)) elegidas.push(a); };
  const busca = (x: string) => todas.find((a) => a.id === x && !a.falta);
  if (v.trato.roce >= 25 || v.enemistad) pon(busca('perdon'));
  for (const x of PASOS.map(busca).filter((a) => a !== undefined).slice(0, 2)) pon(x);
  const vale = (a: AccionPosible) => { const f = ACCIONES.find((x) => x.id === a.id); return f ? probabilidad(mundo, id, f.base, f) * f.bien.cercania + (f.bien.felicidad ?? 0) / 3 : 0; };
  const buenas = todas.filter((a) => !a.falta && a.id !== 'perdon' && CLASES.includes(a.clase as ClaseAccion)).map((a) => ({ a, n: vale(a) })).sort((x, y) => y.n - x.n).map((x) => x.a);
  for (let vuelta = 0; vuelta < A_LA_VISTA && elegidas.length < A_LA_VISTA; vuelta++) for (const c of CLASES) pon(buenas.filter((a) => a.clase === c)[vuelta]);
  return elegidas.length ? elegidas : todas.slice(0, A_LA_VISTA);
}
