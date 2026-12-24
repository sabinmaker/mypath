import { useState } from 'react';
import type { Mundo } from '../../motor/tipos';

/** Lo que ha pasado desde que se abrió esta parte. Para que empiece de cero en otra, dale una `key`. */
export function LoUltimo({ mundo }: { mundo: Mundo }) {
  const { diario } = mundo.datos, [desde] = useState(diario.length), ultimas = diario.slice(desde).slice(-2);
  return ultimas.length > 0 ? <section className="lo-ultimo" aria-live="polite">{ultimas.map((e, i) => <p key={`${desde}-${i}`}>{e.texto}</p>)}</section> : null;
}
/** Con una decisión a medias no se mueve dinero: se dice una vez, arriba. */
export const AvisoPendiente = ({ mundo }: { mundo: Mundo }) => (mundo.datos.sucesos.pendiente ? <p className="tranquilo">Tienes una decisión pendiente en «Este año». Tómala antes de mover dinero.</p> : null);
