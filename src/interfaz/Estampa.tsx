import { estampa, type NombreEstampa } from './estampas/tablas';
import { Dibujo } from './escenas/Escenario';

/** El dibujo que acompaña a cada cosa. Solo adorna: el nombre va siempre escrito al lado. */
export function Estampa({ de, mini = false }: { de: NombreEstampa; mini?: boolean }) {
  const [fondo, s] = estampa(de);
  return <Dibujo clase={mini ? 'estampa mini' : 'estampa'} vista="0 0 64 64" s={`<rect width="64" height="64" fill="${fondo}"/>${s}`} />;
}
