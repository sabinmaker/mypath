import { useMemo } from 'react';
import { imagenEstampa, imagenLlana } from './escenas/realce';
import { useFoto } from './escenas/revelado';
import { estampa, type NombreEstampa } from './estampas/tablas';

/** El dibujo que acompaña a cada cosa. Solo adorna: el nombre va siempre escrito al lado. */
export function Estampa({ de, mini = false }: { de: NombreEstampa; mini?: boolean }) {
  const [fondo, s] = estampa(de), foto = useFoto(fondo ? `${fondo}|${s}` : null, () => imagenEstampa(fondo, s));
  const llana = useMemo(() => (fondo ? imagenLlana(fondo, s) : s), [fondo, s]);
  return <img className={mini ? 'estampa mini' : 'estampa'} src={foto ?? llana} alt="" />;
}
