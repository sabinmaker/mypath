import { useEffect, useRef } from 'react';
import type { Mundo } from '../motor/tipos';
import type { Cambios } from './cambios';
import { Escenario, figura } from './escenas/Escenario';
import type { Momento } from './momentos';
import { Equipacion, Escudo } from './Equipacion';
import { DibujoVehiculo } from './escenas/Vehiculo';
import { Retrato } from './Retrato';
import { TEMAS, type Tema } from './temas';

export const Cinta = ({ tema }: { tema: Tema }) => <span className="cinta" style={{ '--t': TEMAS[tema] } as React.CSSProperties}>{tema}</span>;

/** Algo importante que acaba de pasar, con su dibujo y sus datos. */
export function CuadroMomento({ mundo, momento: x, cambios, quedan, alSeguir }: { mundo: Mundo; momento: Momento; cambios: Cambios | null; quedan: number; alSeguir: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  /** Cada uno pone la cara de lo que acaba de pasar; si ha sido con todos a la vez, la misma. */
  const conCara = (id: string) => { const f = figura(mundo, id); return f && cambios && !f.ausente ? { ...f, gesto: id === mundo.protagonistaId ? cambios.tuyo : id === cambios.quien || cambios.quien === mundo.protagonistaId ? cambios.gesto : null } : f; };
  return (
    <dialog ref={ref} className="cuadro" aria-labelledby="momento" aria-describedby="momento-frase" onCancel={(e) => { e.preventDefault(); alSeguir(); }}>
      <div className="arriba">
        {x.vehiculo ? <div className="de-paseo"><DibujoVehiculo de={x.vehiculo} sinLogo /><span className="pasaje">{x.gente.map((id) => <Retrato key={id} mundo={mundo} id={id} tamano="pequena" />)}</span></div> : x.club ? <div className="vestuario"><Equipacion club={x.club} /><Escudo club={x.club} grande /></div> : <Escenario lugar={x.lugar} gente={x.gente.map(conCara)} />}
        <Cinta tema={x.tema} />
      </div>
      <h2 id="momento">{x.titulo}</h2>
      <p id="momento-frase">{x.frase}</p>
      {x.datos.length > 0 && <dl className="papel">{x.datos.map(([a, b], i) => <div key={i}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
      <button className="boton principal" onClick={alSeguir}>{quedan ? 'Siguiente' : 'Seguir'}</button>
    </dialog>
  );
}
