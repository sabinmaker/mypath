import { useState } from 'react';
import { DEFENSAS, DEMANDAS, TIPOS_DEMANDA } from '../../../datos/demandas';
import type { Mundo } from '../../../motor/tipos';
import { resolverDemanda } from '../../../sistemas';
import { acuerdoPor, costeDefensa, motivoNoDemanda, probabilidadGanar, type Demanda } from '../../../sistemas/demandas';
import { enMoneda } from '../../../sistemas/textos';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';

const FIN = { ganada: 'Ganaste el juicio', perdida: 'Perdiste el juicio', pactada: 'Llegasteis a un acuerdo' };
const opciones = (p: number) => (p >= 0.7 ? 'Lo tienes bastante a favor' : p >= 0.45 ? 'Está en el aire' : 'Lo tienes difícil');

function Juicio({ mundo, d, alCambiar, alCerrar }: { mundo: Mundo; d: Demanda; alCambiar: (mundo: Mundo) => void; alCerrar: () => void }) {
  const [defensa, setDefensa] = useState('0'), i = Number(defensa), coste = costeDefensa(mundo, i), no = coste && mundo.datos.dinero.efectivo < coste ? 'No puedes pagarlo' : null;
  return (
    <Dialogo titulo={`Demandar: ${d.contra}`} alCerrar={alCerrar}>
      <p>Pides {enMoneda(mundo, d.pide)}. Si pierdes, no cobras nada y pagas unos {enMoneda(mundo, Math.round(d.pide * DEMANDAS.gastos))} de gastos.</p>
      <Opciones nombre="Quién te defiende" valor={defensa} opciones={DEFENSAS.map((x, n): [string, string] => [String(n), x.nombre])} alElegir={setDefensa} />
      <p className="tranquilo antes">{coste ? `Cuesta ${enMoneda(mundo, coste)}, ganes o pierdas. ` : 'No cuesta nada. '}{opciones(probabilidadGanar(d, i))}.</p>
      {no && <p className="falta">{no}</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!no} onClick={() => { alCerrar(); alCambiar(resolverDemanda(mundo, d.id, 'juicio', i)); }}>Ir a juicio</button>
        <button className="boton suave" onClick={alCerrar}>Cancelar</button>
      </div>
    </Dialogo>
  );
}

export function Demandas({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void }) {
  const d = mundo.datos.demandas, [elegida, setElegida] = useState<Demanda | null>(null);
  return (
    <>
      <section>
        <h2>Lo que puedes reclamar</h2>
        {d.tuyas.length ? <p className="tranquilo">Puedes dejarlo pasar, pactar una cantidad o ir a juicio. Tienes dos años desde que ocurrió.</p>
          : <p className="tranquilo">Ahora mismo no tienes nada que reclamar. Si una empresa, un hospital o alguien de tu edificio te perjudica, aparecerá aquí.</p>}
        {d.tuyas.length > 0 && (
          <ul className="listado">
            {d.tuyas.map((x) => {
              const noPacta = motivoNoDemanda(mundo, x, 'pactar'), noJuicio = motivoNoDemanda(mundo, x, 'juicio');
              return (
                <li key={x.id}>
                  <span><strong>{x.contra}: {TIPOS_DEMANDA[x.tipo].nombre.toLowerCase()}</strong><small>{TIPOS_DEMANDA[x.tipo].texto} En {x.anio}. {opciones(probabilidadGanar(x, 1))}</small>{(noPacta ?? noJuicio) && <small className="falta">{noPacta ?? noJuicio}</small>}</span>
                  <span className="cifra"><b>{enMoneda(mundo, x.pide)}</b></span>
                  <span className="opciones">
                    <button className="boton" disabled={!!noJuicio} onClick={() => setElegida(x)}>Ir a juicio</button>
                    <button className="boton" disabled={!!noPacta} onClick={() => alCambiar(resolverDemanda(mundo, x.id, 'pactar'))}>Pactar por {enMoneda(mundo, acuerdoPor(mundo, x))}</button>
                    <button className="boton suave" onClick={() => alCambiar(resolverDemanda(mundo, x.id, 'dejar'))}>Dejarlo pasar</button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      {d.historial.length > 0 && <section><h2>Demandas anteriores</h2><ul className="listado">{d.historial.toReversed().slice(0, 12).map((x, i) => <li key={i}><span><strong>{x.aTi ? `${x.contra} te demandó` : `Demandaste: ${x.contra}`}</strong><small>{FIN[x.resultado]}{x.importe ? `. ${x.importe > 0 ? 'Cobraste' : 'Pagaste'} ${enMoneda(mundo, Math.abs(x.importe))}` : ''}</small></span><span className="cifra"><b>{x.anio}</b></span></li>)}</ul></section>}
      {elegida && <Juicio mundo={mundo} d={elegida} alCambiar={alCambiar} alCerrar={() => setElegida(null)} />}
    </>
  );
}
