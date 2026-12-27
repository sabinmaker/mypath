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

/** Pedirle dinero a alguien, o dárselo. Si es un regalo o un préstamo lo decide la otra persona, y lo cuenta el cuadro. */
export function PedirDinero({ mundo, id, que = 'pedir', alCambiar, alCerrar }: { mundo: Mundo; id: string; que?: 'pedir' | 'dar'; alCambiar: (mundo: Mundo) => void; alCerrar: () => void }) {
  const menor = edadDe(mundo, protagonista(mundo)) < 18, cantidades = (menor ? [10, 20, 50] : [100, 500, 2000, 10_000]).map((n) => Number(aqui(mundo, n).toPrecision(2)));
  const [importe, setImporte] = useState(cantidades[1]!), motivo = motivoNoDinero(mundo, que, id, importe), { nombre } = persona(mundo, id);
  return (
    <Dialogo titulo={`${que === 'dar' ? 'Dar' : 'Pedir'} dinero a ${tuPersona(mundo, id)}`} alCerrar={alCerrar}>
      <div className="formulario">
        <CampoDinero texto="Cuánto" valor={importe} alCambiar={setImporte} />
        <div className="fichas">{cantidades.map((n) => <button key={n} aria-pressed={n === importe} onClick={() => setImporte(n)}>{enMoneda(mundo, n)}</button>)}</div>
        <p className="nota">{que === 'dar' ? `Es un regalo: no te lo devolverá. Tienes ${enMoneda(mundo, mundo.datos.dinero.efectivo)}.` : menor ? 'Lo que te dé es tuyo: a tu edad no se debe nada en casa.' : `${nombre} decidirá si te lo da o si te lo presta. Cuanto más pidas, más fácil es que quiera que se lo devuelvas.`}</p>
        {motivo && importe > 0 && <p className="impide">{motivo}.</p>}
      </div>
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCerrar(); alCambiar(moverDinero(mundo, que, id, importe)); }}>{que === 'dar' ? 'Dar' : 'Pedir'} {importe > 0 && enMoneda(mundo, importe)}</button>
        <button className="boton suave" onClick={alCerrar}>Cancelar</button>
      </div>
    </Dialogo>
  );
}
