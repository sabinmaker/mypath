import { imagenEstampa } from './escenas/realce';
import { estampa, type NombreEstampa } from './estampas/tablas';

/** El dibujo que acompaña a cada cosa. Solo adorna: el nombre va siempre escrito al lado. */
export function Estampa({ de, mini = false }: { de: NombreEstampa; mini?: boolean }) {
  const [fondo, s] = estampa(de);
  return <img className={mini ? 'estampa mini' : 'estampa'} src={fondo ? imagenEstampa(fondo, s) : s} alt="" />;
}
