import { REGIMENES } from '../../../datos/familia';
import { useState } from 'react';
import { edadDe, nombreCompleto, persona, protagonista } from '../../../motor/consultas';
import { hacerTestamento } from '../../../sistemas';
import { patrimonioNeto } from '../../../sistemas/dinero';
import { costeTestamento, legado, motivoNoTestar } from '../../../sistemas/herencias';
import { hijosDe } from '../../../sistemas/parentesco';
import { enMoneda } from '../../../sistemas/textos';
import { etiqueta } from '../../../sistemas/vinculos';
import type { PropsPatrimonio } from './piezas';

export function Herencia({ mundo, alCambiar }: PropsPatrimonio) {
  const { testamento, recibido, matrimonio, dejado } = mundo.datos.herencias, { con } = mundo.datos.vinculos;
  const yo = protagonista(mundo), viva = !yo.fallecimiento;
  const gente = Object.keys(con).filter((id) => !persona(mundo, id).fallecimiento).sort((a, b) => con[b]!.cercania - con[a]!.cercania);
  const [para, setPara] = useState(testamento?.para ?? gente[0] ?? 'ong');
  const reparto = dejado ?? legado(mundo), motivo = motivoNoTestar(mundo), hijos = hijosDe(mundo, yo.id).some((h) => !h.fallecimiento);
  const quien = (id: string) => (id === 'ong' ? 'obras benéficas' : persona(mundo, id).nombre);
  return (
    <>
      <section>
        <h2>{viva ? 'Si murieras hoy' : 'A quién le quedó'}</h2>
        {viva && patrimonioNeto(mundo) <= 0 ? <p className="tranquilo">No tienes nada que dejar.</p> : (
          <ul className="listado">{reparto.map((x) => <li key={x.nombre + x.id}><span><strong>{x.nombre}</strong>{x.id && mundo.datos.vinculos.con[x.id] && <small>Tu {etiqueta(mundo, x.id)}</small>}</span><span className="cifra"><b>{enMoneda(mundo, x.importe)}</b></span></li>)}</ul>
        )}
      </section>
      {viva && (
        <section>
          <h2>Testamento</h2>
          {edadDe(mundo, yo) < 18 ? <p className="tranquilo">Podrás hacerlo a los 18 años.</p> : (
            <>
              <p className="tranquilo">{testamento ? `Dejas a ${quien(testamento.para)} todo lo que la ley te permite. Lo firmaste en ${testamento.anio}.` : 'No tienes testamento: decide la ley.'} {hijos ? 'Con hijos, solo puedes elegir a quién va un tercio.' : 'Sin hijos, puedes dejarlo todo a quien quieras.'}</p>
              <label className="campo con-quien antes"><span>Dejárselo a</span>
                <select value={para} onChange={(e) => setPara(e.target.value)}>
                  {gente.map((id) => <option key={id} value={id}>{nombreCompleto(persona(mundo, id))}, tu {etiqueta(mundo, id)}</option>)}
                  <option value="ong">Obras benéficas</option>
                </select>
              </label>
              <div className="opciones">
                <button className="boton principal" disabled={!!motivo || testamento?.para === para} onClick={() => alCambiar(hacerTestamento(mundo, para))}>{testamento ? 'Cambiar el testamento' : 'Hacer testamento'}, {enMoneda(mundo, costeTestamento(mundo))}</button>
                {testamento && <button className="boton suave" disabled={!!motivo} onClick={() => alCambiar(hacerTestamento(mundo, null))}>Anularlo</button>}
              </div>
              {motivo && <p className="tranquilo antes">{motivo}.</p>}
            </>
          )}
        </section>
      )}
      {matrimonio && viva && (
        <section><h2>Tu matrimonio</h2><p className="situacion">{REGIMENES[matrimonio.regimen].nombre}. {REGIMENES[matrimonio.regimen].detalle}</p></section>
      )}
      {recibido.length > 0 && (
        <section><h2>Lo que has heredado</h2>
          <ul className="listado">{recibido.map((x, i) => <li key={i}><span><strong>{mundo.personas[x.de] ? nombreCompleto(persona(mundo, x.de)) : 'Un familiar'}</strong><small>{x.anio}</small></span><span className="cifra"><b>{x.importe > 0 ? enMoneda(mundo, x.importe) : 'Una casa'}</b></span></li>)}</ul>
        </section>
      )}
    </>
  );
}
