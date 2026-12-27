import { imagenConLuces, imagenEstampa, imagenLlana } from './escenas/realce';
import { useFoto } from './escenas/revelado';
import type { Estampa as Plato } from './estampas/base';
import { estampa, type NombreEstampa } from './estampas/tablas';

/** Mientras se revela la foto se ve un fondo liso: pintar el dibujo entero de golpe pararía el juego. */
const HUECO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#cfd8df"/></svg>');
/** El dibujo que acompaña a cada cosa. Solo adorna: el nombre va siempre escrito al lado. */
export function Estampa({ de, mini = false }: { de: NombreEstampa | Plato; mini?: boolean }) {
  const foto = useFoto(typeof de === 'string' ? `estampa:${de}` : de.join('|'), () => {
    if (typeof de !== 'string') return imagenEstampa(...de);
    const { vista, hacer } = estampa(de);
    return imagenConLuces(vista, hacer(), { luces: '', foto: 384 });
  });
  return <img className={mini ? 'estampa mini' : 'estampa'} src={foto ?? (typeof de === 'string' ? HUECO : imagenLlana(...de))} alt="" />;
}
