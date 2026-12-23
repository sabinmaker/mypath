import { TIPOS_VECINO } from '../../datos/vecinos';
import { persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { tratarVecino } from '../../sistemas';
import { enPrision } from '../../sistemas/ausencia';
import { enMoneda } from '../../sistemas/textos';
import { accionesVecino, tusVecinos } from '../../sistemas/vecinos';
import { vinculoCon } from '../../sistemas/vinculos';
import { Tarjeta } from '../Tarjeta';

/** Quién vive en tu edificio y lo que puedes hacer con cada uno. */
export function Vecinos({ mundo, alCambiar, alElegir }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alElegir: (id: string) => void }) {
  const ids = tusVecinos(mundo);
  if (!ids.length || protagonista(mundo).fallecimiento || enPrision(mundo)) return null;
  return (
    <section>
      <div className="cabecera-grupo"><h2>Vecinos<small>{ids.length}</small></h2></div>
      <ul className="vecindad">
        {ids.map((id) => {
          const x = mundo.datos.vecinos.de[id]!, { nombre } = persona(mundo, id), acciones = accionesVecino(mundo, id), motivos = [...new Set(acciones.map((a) => a.motivo))];
          return (
            <li key={id}>
              <Tarjeta mundo={mundo} id={id} alAbrir={alElegir} fila />
              <p className="nota">{x.presentado || x.molesta ? `${TIPOS_VECINO[x.tipo].es}.` : 'Todavía no os habéis presentado.'}{x.molesta ? ' Este año te está dando guerra.' : ''}{vinculoCon(mundo, id)!.enemistad ? ' No os habláis.' : ''}{motivos.length === 1 && motivos[0] ? ` ${motivos[0]}.` : ''}</p>
              <div className="opciones">{acciones.map((a) => <button key={a.que} className="boton pequeno" disabled={!!a.motivo} title={a.motivo ?? undefined} aria-label={`${a.nombre}: ${nombre}`} onClick={() => alCambiar(tratarVecino(mundo, id, a.que))}>{a.nombre}{a.coste > 0 && `, ${enMoneda(mundo, a.coste)}`}</button>)}</div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
