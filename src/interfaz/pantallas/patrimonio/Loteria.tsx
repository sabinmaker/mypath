import { useState } from 'react';
import { PRECIO_BOLETO, PREMIOS } from '../../../datos/loteria';
import { edadDe, protagonista } from '../../../motor/consultas';
import { jugarLoteria } from '../../../sistemas';
import { motivoNoJugar, totalPremios } from '../../../sistemas/loteria';
import { enMoneda } from '../../../sistemas/textos';
import { Datos, propio, type PropsPatrimonio } from './piezas';
import { Estampa } from '../../Estampa';

const numero = (n: number) => n.toLocaleString('es-ES', { useGrouping: 'always' });
const enBoletos = (n: number) => `${numero(n)} ${n === 1 ? 'boleto' : 'boletos'}`;

export function Loteria({ mundo, alCambiar }: PropsPatrimonio) {
  const [cuantos, setCuantos] = useState(1);
  const { boletos, ganado, ultimo } = mundo.datos.loteria, yo = protagonista(mundo), gastado = boletos * PRECIO_BOLETO, motivo = motivoNoJugar(mundo, cuantos);
  const premio = ultimo ? totalPremios(ultimo.premios) : 0;
  return (
    <>
      {!yo.fallecimiento && (
        <section>
          <h2 className="con-mini"><Estampa de={'boleto'} />Jugar a la lotería</h2>
          {edadDe(mundo, yo) < 18 ? <p className="tranquilo">Podrás jugar a los 18 años.</p> : (
            <>
              <p className="situacion">Cada boleto cuesta {enMoneda(mundo, PRECIO_BOLETO)} y se sortea al momento. Tienes {enMoneda(mundo, mundo.datos.dinero.efectivo)}.</p>
              <label className="campo"><span>Cuántos boletos</span><input inputMode="numeric" value={cuantos || ''} placeholder="0" maxLength={4} onChange={(e) => setCuantos(Number(e.target.value.replace(/\D/g, '')) || 0)} /></label>
              <div className="fichas">{[1, 5, 10, 50, 100].map((n) => <button key={n} aria-pressed={cuantos === n} disabled={!!motivoNoJugar(mundo, n)} onClick={() => setCuantos(n)}>{n}</button>)}</div>
              {propio(motivo) && <p className="impide">{motivo}.</p>}
              <div className="acciones"><button className="boton principal" disabled={!!motivo} onClick={() => alCambiar(jugarLoteria(mundo, cuantos))}>{cuantos ? `Comprar ${enBoletos(cuantos)} por ${enMoneda(mundo, cuantos * PRECIO_BOLETO)}` : 'Comprar boletos'}</button></div>
            </>
          )}
        </section>
      )}
      {ultimo && (
        <section className="sorteo" aria-live="polite">
          <h2>{premio ? `Te han tocado ${enMoneda(mundo, premio)}` : 'No te ha tocado nada'}</h2>
          <p className="situacion">Has jugado {enBoletos(ultimo.boletos)}, que te han costado {enMoneda(mundo, ultimo.boletos * PRECIO_BOLETO)}.</p>
          {premio > 0 && <Datos datos={PREMIOS.flatMap((p, i) => (ultimo.premios[i] ? [[ultimo.premios[i]! > 1 ? `${p.nombre}, ${numero(ultimo.premios[i]!)} veces` : p.nombre, enMoneda(mundo, p.importe * ultimo.premios[i]!)] as [string, string]] : []))} />}
        </section>
      )}
      <section>
        <h2>Los premios</h2>
        <ul className="listado">
          {PREMIOS.map((p) => <li key={p.nombre}><span><strong>{p.nombre}</strong><small>Le toca a 1 de cada {numero(p.cada)} boletos</small></span><span className="cifra"><b>{enMoneda(mundo, p.importe)}</b></span></li>)}
        </ul>
        <p className="tranquilo">De cada {enMoneda(mundo, 100)} que se juegan, vuelven unos {enMoneda(mundo, Math.round(PREMIOS.reduce((n, p) => n + p.importe / p.cada, 0) / PRECIO_BOLETO * 100))} en premios.</p>
      </section>
      {boletos > 0 && (
        <section>
          <h2>Toda tu vida</h2>
          <Datos datos={[['Boletos comprados', numero(boletos)], ['Has gastado', enMoneda(mundo, gastado)], ['Has ganado', enMoneda(mundo, ganado)], [ganado >= gastado ? 'Vas ganando' : 'Vas perdiendo', enMoneda(mundo, Math.abs(ganado - gastado))]]} />
        </section>
      )}
    </>
  );
}
