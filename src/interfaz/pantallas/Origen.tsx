import { Plegable } from '../Plegable';
import type { Mundo } from '../../motor/tipos';
import { edadDe, persona } from '../../motor/consultas';
import { estudiosDe, origenDePersona } from '../../sistemas/procedencias';
import { Bandera } from '../Bandera';

/** De dónde viene alguien. */
export function DeDondeEs({ mundo, id }: { mundo: Mundo; id: string }) {
  const o = origenDePersona(mundo, id);
  return (
    <Plegable titulo="Su origen" nivel="h3">
      {o.lejos && <p>{o.lejos}.</p>}
      <dl className="datos">
        <div><dt>Nació en</dt><dd><Bandera pais={o.paisId} /> {o.nacio}</dd></div>
        <div><dt>Sus antepasados</dt><dd>{o.raices.length === 1 ? o.raices[0]!.nombre : o.raices.map((r) => `${r.nombre}, ${r.parte}\u00a0%`).join('; ')}</dd></div>
      </dl>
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
