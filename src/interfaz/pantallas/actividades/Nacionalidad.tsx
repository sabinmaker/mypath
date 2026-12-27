import { useMemo, useState } from 'react';
import { paisPorId } from '../../../datos/paises';
import { VIAS } from '../../../datos/residencia';
import { protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { pedirNacionalidad } from '../../../sistemas';
import { aniosNacionalidad, examenPais, paisesNacionalidad, renunciarias, viasNacionalidad, type OpcionNacional } from '../../../sistemas/nacionalidad';
import { enMoneda } from '../../../sistemas/textos';
import { Bandera } from '../../Bandera';
import { Preguntas } from '../Preguntas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
const sinTildes = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const DE_ENTRADA = 8;

/** Todo lo que pide un país para darte su nacionalidad. */
function Uno({ mundo, alCambiar, paisId, alVolver }: Props & { paisId: string; alVolver: () => void }) {
  const [examen, setExamen] = useState<OpcionNacional | null>(null), pais = paisPorId(paisId), vias = viasNacionalidad(mundo, paisId);
  const tuya = mundo.datos.residencia.nacionalidades.includes(paisId), comun = vias.every((v) => v.motivo === vias[0]!.motivo) ? vias[0]!.motivo : null;
  const pedir = (v: OpcionNacional) => (v.examen ? setExamen(v) : alCambiar(pedirNacionalidad(mundo, paisId, v.via)));
  return (
    <section>
      <button className="boton suave" onClick={alVolver}>Volver a los países</button>
      <h2><Bandera pais={paisId} /> Nacionalidad de {pais.nombre}</h2>
      {tuya ? <p className="situacion">Ya la tienes.</p> : <>
        {comun && <p className="situacion">{comun}.</p>}
        {renunciarias(mundo, paisId) && <p className="tranquilo">Si te la dan, tendrás que renunciar a la que tienes. Podrás pensártelo al final.</p>}
        <ul className="listado antes">
          {vias.map((v) => (
            <li key={v.via}>
              <span><strong>{v.nombre}</strong><small>{v.detalle}</small>{!comun && <small className={v.motivo ? 'falta' : 'bien'}>{v.motivo ?? 'Cumples lo que piden'}</small>}</span>
              <span className="cifra"><b>{enMoneda(mundo, v.coste)}</b></span>
              <button className="boton" disabled={!!v.motivo} onClick={() => pedir(v)} aria-label={`Pedir la nacionalidad: ${v.nombre.toLowerCase()}`}>Pedirla</button>
            </li>
          ))}
        </ul>
        <p className="tranquilo antes">El examen son tres preguntas fáciles sobre el país y se aprueba con dos. Contestan en uno o dos años.</p>
      </>}
      {examen && <Preguntas titulo={`Examen de ${pais.nombre}`} preguntas={examenPais(mundo, paisId)} alCerrar={() => setExamen(null)} alTerminar={(r) => { const { via } = examen; setExamen(null); alCambiar(pedirNacionalidad(mundo, paisId, via, r)); }} />}
    </section>
  );
}

/** Tus nacionalidades, tu permiso y lo que te falta para tener la de cualquier país. */
export function Nacionalidad({ mundo, alCambiar }: Props) {
  const [elegido, setElegido] = useState<string | null>(null), [buscado, setBuscado] = useState(''), [todos, setTodos] = useState(false);
  const yo = protagonista(mundo), { nacionalidades, permiso, tramite } = mundo.datos.residencia, lista = useMemo(() => paisesNacionalidad(mundo), [mundo]);
  if (elegido) return <Uno mundo={mundo} alCambiar={alCambiar} paisId={elegido} alVolver={() => setElegido(null)} />;
  const texto = sinTildes(buscado.trim()), otros = lista.filter((x) => !x.tuya), hallados = texto ? otros.filter((x) => sinTildes(x.pais.nombre).includes(texto)) : otros;
  // El país en el que vives va siempre delante, y después los que ya puedes pedir.
  const orden = texto ? hallados : [...hallados].sort((a, b) => Number(b.pais.id === yo.paisId) - Number(a.pais.id === yo.paisId)), vista = todos || texto ? orden : orden.slice(0, Math.max(DE_ENTRADA, orden.filter((x) => x.puedes).length));
  const falta = (id: string) => { const suya = viasNacionalidad(mundo, id).find((v) => v.via === 'anios')!; return id === yo.paisId ? suya.motivo! : `${aniosNacionalidad(mundo, paisPorId(id))} años viviendo allí`; };
  return (
    <>
      <section>
        <h2>Tus papeles</h2>
        <dl className="datos">
          <div><dt>Nacionalidad</dt><dd>{nacionalidades.map((x) => <span className="con-bandera" key={x}><Bandera pais={x} />{paisPorId(x).nombre}</span>)}</dd></div>
          {!nacionalidades.includes(yo.paisId) && <div><dt>Tu permiso en {paisPorId(yo.paisId).nombre}</dt><dd>{permiso ? VIAS[permiso.via].nombre : 'No lo necesitas'}{permiso && <small>{VIAS[permiso.via].explica}</small>}</dd></div>}
          {tramite && <div><dt>Has pedido</dt><dd>La de {paisPorId(tramite.paisId).nombre}<small>Contestan en {tramite.responden}</small></dd></div>}
        </dl>
      </section>
      <section>
        <h2>Pedir otra nacionalidad</h2>
        <label className="campo"><span>Buscar un país</span><input type="search" value={buscado} onChange={(e) => setBuscado(e.target.value)} /></label>
        <ul className="listado antes">
          {vista.map(({ pais, puedes }) => (
            <li key={pais.id}>
              <span><strong className="con-bandera"><Bandera pais={pais.id} />{pais.nombre}</strong><small className={puedes ? 'bien' : undefined}>{puedes ? 'Ya puedes pedirla' : falta(pais.id)}</small></span>
              <button className="boton" onClick={() => setElegido(pais.id)} aria-label={`Ver lo que pide ${pais.nombre}`}>Ver</button>
            </li>
          ))}
        </ul>
        {!hallados.length && <p className="tranquilo">Ningún país se llama así.</p>}
        {!texto && orden.length > vista.length && <button className="enlace ver-todos" onClick={() => setTodos(true)}>Ver los {orden.length} países</button>}
      </section>
    </>
  );
}
