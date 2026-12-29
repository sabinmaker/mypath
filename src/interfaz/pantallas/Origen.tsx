import { Plegable } from '../Plegable';
import type { Mundo } from '../../motor/tipos';
import { edadDe, persona } from '../../motor/consultas';
import { estudiosDe, nacimientoDe } from '../../sistemas/procedencias';
import { Bandera } from '../Bandera';

/** Dónde nació alguien. */
export function DondeNacio({ mundo, id }: { mundo: Mundo; id: string }) {
  const o = nacimientoDe(mundo, id);
  return (
    <Plegable titulo="Lugar de nacimiento" nivel="h3">
      <p><Bandera pais={o.paisId} /> {o.nacio}</p>
    </Plegable>
  );
}

/** Dónde y qué ha estudiado. */
export function SusEstudios({ mundo, id }: { mundo: Mundo; id: string }) {
  const lista = estudiosDe(mundo, id), p = persona(mundo, id);
  return (
    <Plegable titulo="Sus estudios" nivel="h3">
      {lista.length ? (
        <ul className="listado estudios-de">
          {lista.toReversed().map((x) => (
            <li key={x.que}><div><strong>{x.que}</strong><small>{[x.donde, x.dejado ? 'Lo dejó sin terminar' : x.hasta === null ? 'Estudiando ahora' : null].filter(Boolean).join('. ')}</small></div><small>{x.desde} – {x.hasta ?? 'hoy'}</small></li>
          ))}
        </ul>
      ) : <p className="tranquilo">{edadDe(mundo, p) < 7 && !p.fallecimiento ? 'Todavía no ha empezado el colegio.' : 'No llegó a ir al colegio.'}</p>}
    </Plegable>
  );
}
