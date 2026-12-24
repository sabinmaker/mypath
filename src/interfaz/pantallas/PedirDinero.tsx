import { useState } from 'react';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { moverDinero } from '../../sistemas';
import { aqui } from '../../sistemas/lugar';
import { motivoNoDinero } from '../../sistemas/propuestas';
import { enMoneda } from '../../sistemas/textos';
import { tuPersona } from '../../sistemas/vinculos';
import { Dialogo } from '../Dialogo';
import { CampoDinero } from './patrimonio/piezas';

/** Pedirle dinero a alguien. Si es un regalo o un préstamo lo decide la otra persona, y lo cuenta el cuadro. */
export function PedirDinero({ mundo, id, alCambiar, alCerrar }: { mundo: Mundo; id: string; alCambiar: (mundo: Mundo) => void; alCerrar: () => void }) {
  const menor = edadDe(mundo, protagonista(mundo)) < 18, cantidades = (menor ? [10, 20, 50] : [100, 500, 2000, 10_000]).map((n) => Number(aqui(mundo, n).toPrecision(2)));
  const [importe, setImporte] = useState(cantidades[1]!), motivo = motivoNoDinero(mundo, 'pedir', id, importe), { nombre } = persona(mundo, id);
  return (
    <Dialogo titulo={`Pedir dinero a ${tuPersona(mundo, id)}`} alCerrar={alCerrar}>
      <div className="formulario">
        <CampoDinero texto="Cuánto" valor={importe} alCambiar={setImporte} />
        <div className="fichas">{cantidades.map((n) => <button key={n} aria-pressed={n === importe} onClick={() => setImporte(n)}>{enMoneda(mundo, n)}</button>)}</div>
        <p className="nota">{menor ? 'Lo que te dé es tuyo: a tu edad no se debe nada en casa.' : `${nombre} decidirá si te lo da o si te lo presta. Cuanto más pidas, más fácil es que quiera que se lo devuelvas.`}</p>
        {motivo && importe > 0 && <p className="impide">{motivo}.</p>}
      </div>
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCerrar(); alCambiar(moverDinero(mundo, 'pedir', id, importe)); }}>Pedir {importe > 0 && enMoneda(mundo, importe)}</button>
        <button className="boton suave" onClick={alCerrar}>Cancelar</button>
      </div>
    </Dialogo>
  );
}
