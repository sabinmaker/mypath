import { useEffect, useRef } from 'react';
import type { Mundo } from '../motor/tipos';
import { Escenario, figura } from './escenas/Escenario';
import type { Momento } from './momentos';
import { Equipacion, Escudo } from './Equipacion';
import { TEMAS, type Tema } from './temas';

export const Cinta = ({ tema }: { tema: Tema }) => <span className="cinta" style={{ '--t': TEMAS[tema] } as React.CSSProperties}>{tema}</span>;

/** Algo importante que acaba de pasar, con su dibujo y sus datos. */
export function CuadroMomento({ mundo, momento: x, quedan, alSeguir }: { mundo: Mundo; momento: Momento; quedan: number; alSeguir: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} className="cuadro" aria-labelledby="momento" aria-describedby="momento-frase" onCancel={(e) => { e.preventDefault(); alSeguir(); }}>
      <div className="arriba">
        {x.club ? <div className="vestuario"><Equipacion club={x.club} /><Escudo club={x.club} grande /></div> : <Escenario lugar={x.lugar} gente={x.gente.map((id) => figura(mundo, id))} />}
        <Cinta tema={x.tema} />
      </div>
      <h2 id="momento">{x.titulo}</h2>
      <p id="momento-frase">{x.frase}</p>
      {x.datos.length > 0 && <dl className="papel">{x.datos.map(([a, b], i) => <div key={i}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
      <button className="boton principal" onClick={alSeguir}>{quedan ? 'Siguiente' : 'Seguir'}</button>
    </dialog>
  );
}
