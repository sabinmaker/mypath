import { useState } from 'react';
import { CALIDADES, CLASES_ACCESORIO, enLaJoyeria, GRUPOS_OBJETO, objetoPorId, OBJETOS, type ClaseObjeto, type FichaObjeto, type GrupoObjeto } from '../../../datos/objetos';
import { aparecido } from '../../../datos/epocas';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { comprarObjeto, pedirMatrimonio, regalarObjeto, venderObjeto } from '../../../sistemas';
import { alVenderObjeto, aQuienRegalar, motivoNoObjeto, objetoEn, type Objeto } from '../../../sistemas/bienes';
import { enMoneda } from '../../../sistemas/textos';
import { accionesCon, esMiPareja, etiqueta } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Dibujo } from '../../escenas/Escenario';
import { dibujoObjeto, VISTA_OBJETO } from '../../escenas/objetos';
import { Fila } from '../patrimonio/piezas';
import { TiendaVehiculos } from '../patrimonio/Vehiculos';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
export const Articulo = ({ ficha }: { ficha: FichaObjeto }) => <Dibujo clase="articulo" vista={VISTA_OBJETO} s={dibujoObjeto(ficha)} />;
export const conMarca = (f: FichaObjeto) => (f.marca ? `${f.nombre}, de ${f.marca}`.replace('de Sin marca', 'sin marca') : f.nombre);

function Regalar({ mundo, alCambiar, objeto, alCerrar }: Props & { objeto: Objeto; alCerrar: () => void }) {
  const gente = aQuienRegalar(mundo), [para, setPara] = useState(gente[0] ?? '');
  return (
    <Dialogo titulo={`Regalar: ${objetoPorId(objeto.ficha).nombre.toLowerCase()}`} alCerrar={alCerrar}>
      <label className="campo"><span>Para</span>
        <select value={para} onChange={(e) => setPara(e.target.value)}>{gente.map((id) => <option key={id} value={id}>{persona(mundo, id).nombre}, tu {etiqueta(mundo, id)}</option>)}</select>
      </label>
      <div className="acciones">
        <button className="boton principal" onClick={() => { alCambiar(regalarObjeto(mundo, objeto.id, para)); alCerrar(); }}>Regalar</button>
        <button className="boton suave" onClick={alCerrar}>Cancelar</button>
      </div>
    </Dialogo>
  );
}

/** De dónde salió y para qué vale. */
export const deDonde = (mundo: Mundo, o: Objeto) => { const f = objetoPorId(o.ficha); return [o.de ? `Era de ${o.de}. Lo tienes desde ${o.desde}` : `Costó ${enMoneda(mundo, o.compra)} en ${o.desde}`, f.aficion && 'Ayuda a practicar', f.dura && 'Se estropea si no lo regalas este año'].filter(Boolean).join('. '); };

/** Lo que se puede hacer con algo tuyo: pedir matrimonio, regalarlo o venderlo. */
export function AccionesObjeto({ mundo, alCambiar, o }: Props & { o: Objeto }) {
  const [regalando, setRegalando] = useState(false), f = objetoPorId(o.ficha), quieto = !!mundo.datos.sucesos.pendiente;
  const pareja = Object.keys(mundo.datos.vinculos.con).find((id) => esMiPareja(mundo, id) && accionesCon(mundo, id).some((a) => a.id === 'casarse' && !a.falta));
  return (
    <>
      {f.clase === 'anillo' && pareja && <button className="boton principal" onClick={() => alCambiar(pedirMatrimonio(mundo, pareja, o.id))} aria-label={`Pedir matrimonio a ${persona(mundo, pareja).nombre} con ${f.nombre}`}>Pedir matrimonio</button>}
      {aQuienRegalar(mundo).length > 0 && <button className="boton" disabled={quieto} onClick={() => setRegalando(true)} aria-label={`Regalar ${f.nombre}`}>Regalar</button>}
      <button className="boton suave" disabled={quieto} onClick={() => alCambiar(venderObjeto(mundo, o.id))} aria-label={`Vender ${f.nombre}`}>Vender por {enMoneda(mundo, alVenderObjeto(o))}</button>
      {regalando && <Regalar mundo={mundo} alCambiar={alCambiar} objeto={o} alCerrar={() => setRegalando(false)} />}
    </>
  );
}

/** Lo que ya es tuyo. Sale en Compras y en Patrimonio. */
export function TusCosas({ mundo, alCambiar }: Props) {
  const { objetos } = mundo.datos.bienes, viva = !protagonista(mundo).fallecimiento;
  if (!objetos.length) return null;
  return (
    <section>
      <h2>Tus cosas</h2>
      <ul className="listado">
        {objetos.map((o) => {
          const f = objetoPorId(o.ficha);
          return (
            <li key={o.id} className="con-dibujo">
              <Articulo ficha={f} />
              <span><strong>{conMarca(f)}</strong><small>{deDonde(mundo, o)}</small></span>
              <span className="cifra"><b>{enMoneda(mundo, o.valor)}</b></span>
              {viva && <span className="opciones">
                <AccionesObjeto mundo={mundo} alCambiar={alCambiar} o={o} />
              </span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Compras({ mundo, alCambiar }: Props) {
  const [grupo, setGrupo] = useState<GrupoObjeto | 'Vehiculos'>('Accesorios'), [clase, setClase] = useState<ClaseObjeto>('anillo'), yo = protagonista(mundo);
  const lista = (grupo === 'Accesorios' ? enLaJoyeria(clase, mundo.anio, mundo.semilla) : OBJETOS.filter((o) => o.grupo === grupo && aparecido('objeto', o.id, mundo.anio))).map((o) => objetoEn(mundo, o.id));
  const uso = (o: FichaObjeto) => (o.clase === 'anillo' ? 'Sirve para pedir matrimonio' : o.aficion ? 'Ayuda a practicar' : o.para === 'ninos' ? 'Para los más pequeños' : o.para === 'pareja' ? 'Ideal para tu pareja' : o.dura ? 'Regálalo pronto' : o.grupo === 'Regalos' ? null : o.tendencia > 0.01 ? 'Puede ganar valor' : o.tendencia < -0.02 ? 'Pierde valor' : 'Mantiene el valor');
  return (
    <>
      {!yo.fallecimiento && (edadDe(mundo, yo) < 14 ? <p className="tranquilo">Podrás ir de compras por tu cuenta a partir de los 14 años.</p> : (
        <section>
          <h2>De compras</h2>
          <div className="fichas" role="group" aria-label="Tipo de tienda">{([...GRUPOS_OBJETO, ['Vehiculos', 'Coches y motos']] as [GrupoObjeto | 'Vehiculos', string][]).map(([g, nombre]) => <button key={g} aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{nombre}</button>)}</div>
          {grupo === 'Accesorios' && <div className="fichas menores" role="group" aria-label="Tipo de accesorio">{CLASES_ACCESORIO.map(([c, nombre]) => <button key={c} aria-pressed={clase === c} onClick={() => setClase(c)}>{nombre}</button>)}</div>}
          {grupo !== 'Vehiculos' && <><ul className="listado">
            {lista.map((o) => <Fila key={o.id} dibujo={<Articulo ficha={o} />} titulo={conMarca(o)} detalle={[o.detalle, CALIDADES[o.calidad], uso(o)].filter(Boolean).join('. ')} precio={enMoneda(mundo, o.precio)} motivo={motivoNoObjeto(mundo, o.id)} boton="Comprar" etiqueta={`Comprar ${o.nombre.toLowerCase()}`} alPulsar={() => alCambiar(comprarObjeto(mundo, o.id))} />)}
          </ul>
          <p className="tranquilo antes">{grupo === 'Accesorios' ? 'La joyería cambia sus piezas cada año. ' : ''}Lo que compres se guarda en «Patrimonio». Al revenderlo te darán menos de lo que vale.</p></>}
        </section>
      ))}
      {grupo === 'Vehiculos' && <TiendaVehiculos mundo={mundo} alCambiar={alCambiar} />}
      <TusCosas mundo={mundo} alCambiar={alCambiar} />
    </>
  );
}
