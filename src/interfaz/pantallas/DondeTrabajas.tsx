import type { Mundo } from '../../motor/tipos';
import { pedirTraslado, trabajarDesde } from '../../sistemas';
import { modoCasa, motivoNoCasa, motivoNoTraslado, probabilidadCasa, probabilidadTraslado } from '../../sistemas/destinos';
import { probable } from './Empleo';

/** Trabajar desde casa y pedir que te manden a otro sitio. */
export function DondeTrabajas({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (m: Mundo) => void }) {
  const e = mundo.datos.trabajo.empleo!, modo = modoCasa(e), traslado = motivoNoTraslado(mundo);
  const casa = ([['casa', 'Pedir días desde casa', 'Menos prisas por la mañana'], ['remoto', 'Pedir trabajar siempre desde casa', 'Podrías vivir donde quieras, aunque tratarás menos con tus compañeros'], ['oficina', 'Volver a la oficina', 'Ves a la gente todos los días']] as const).filter(([id]) => id !== modo && (id !== 'casa' || modo === 'oficina') && (id !== 'oficina' || modo !== 'oficina'));
  return (
    <div className="ajuste">
      <h3>Dónde trabajas</h3>
      <p className="tranquilo">{{ oficina: 'Vas todos los días a tu puesto.', casa: 'Trabajas varios días a la semana desde casa.', remoto: 'Trabajas siempre desde casa. Si te mudas, el empleo se va contigo.' }[modo]}</p>
      <div className="peticiones">
        {casa.map(([id, texto, detalle]) => { const no = motivoNoCasa(mundo, id); return <div key={id}><button className="boton" disabled={!!no} onClick={() => alCambiar(trabajarDesde(mundo, id))}>{texto}</button><p>{no ?? `${detalle}.${id === 'oficina' ? '' : ` ${probable(probabilidadCasa(mundo, id))}`}`}</p></div>; })}
        <div><button className="boton" disabled={!!traslado} onClick={() => alCambiar(pedirTraslado(mundo))}>Pedir un traslado</button><p>{traslado ?? `Otra ciudad u otro país, con más sueldo y la mudanza pagada. ${probable(probabilidadTraslado(mundo))}`}</p></div>
      </div>
    </div>
  );
}
