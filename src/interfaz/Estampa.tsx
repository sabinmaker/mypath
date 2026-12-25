import { useMemo } from 'react';
import { imagenEstampa, imagenLlana } from './escenas/realce';
import { useFoto } from './escenas/revelado';
import type { Estampa as Dibujo } from './estampas/base';
import { estampa, type NombreEstampa } from './estampas/tablas';

/** El dibujo que acompaña a cada cosa. Solo adorna: el nombre va siempre escrito al lado. */
export function Estampa({ de, mini = false }: { de: NombreEstampa | Dibujo; mini?: boolean }) {
  const [fondo, s] = typeof de === 'string' ? estampa(de) : de, foto = useFoto(fondo ? `${fondo}|${s}` : null, () => imagenEstampa(fondo, s));
  const llana = useMemo(() => (fondo ? imagenLlana(fondo, s) : s), [fondo, s]);
  return <img className={mini ? 'estampa mini' : 'estampa'} src={foto ?? llana} alt="" />;
}
