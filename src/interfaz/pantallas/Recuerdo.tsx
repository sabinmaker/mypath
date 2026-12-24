import { VISITAS, type Visita } from '../../datos/despedidas';
import { persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { visitarTumba } from '../../sistemas';
import { dondeDescansa, motivoNoVisitar, tumbaDe } from '../../sistemas/despedidas';

/** Dónde está alguien que ha muerto, y lo que puedes hacer allí. */
export function Recuerdo({ mundo, id, alCambiar }: { mundo: Mundo; id: string; alCambiar: (mundo: Mundo) => void }) {
  if (!tumbaDe(mundo, id)) return null;
  const motivo = motivoNoVisitar(mundo, id), { nombre } = persona(mundo, id);
  return (
    <section>
      <h3>Ir a ver a {nombre}</h3>
      <p className="situacion">{dondeDescansa(mundo, id)}.</p>
      {protagonista(mundo).fallecimiento ? null : motivo ? <p className="tranquilo">{motivo}.</p> : (
        <div className="opciones">
          {(Object.keys(VISITAS) as Visita[]).map((v) => <button key={v} className="boton" onClick={() => alCambiar(visitarTumba(mundo, id, v))}>{VISITAS[v].nombre}</button>)}
        </div>
      )}
    </section>
  );
}
