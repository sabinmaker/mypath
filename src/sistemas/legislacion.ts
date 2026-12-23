/** Lo que cambian las leyes en vigor de cada país. Solo lee, para que cualquier sistema pueda preguntar sin depender de las noticias. */
import { leyPorId, type EfectoLey, type FichaLey } from '../datos/noticias/leyes';
import type { Mundo } from '../motor/tipos';

export interface LeyVigente { id: string; desde: number }
export const leyesVigentes = (mundo: Mundo, paisId: string): (LeyVigente & { ficha: FichaLey })[] => (mundo.datos.noticias?.leyes[paisId] ?? []).map((x) => ({ ...x, ficha: leyPorId(x.id) }));
/** Suma de lo que cambian en algo concreto. */
export const porLey = (mundo: Mundo, paisId: string, que: keyof EfectoLey): number => (mundo.datos.noticias?.leyes[paisId] ?? []).reduce((n, x) => n + (leyPorId(x.id).efecto[que] ?? 0), 0);
