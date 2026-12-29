import { useState, type ReactNode } from 'react';
import { CALIDADES, CLASES_ACCESORIO, enLaJoyeria, enLaTienda, enLaTiendaDe, GRUPOS_OBJETO, objetoPorId, type ClaseObjeto, type FichaObjeto, type GrupoObjeto } from '../../../datos/objetos';
import { FAMILIAS, paraPracticar } from '../../../datos/material';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { CUIDADOS_OBJETO, tratoDe, type CuidadoObjeto } from '../../../datos/cuidados';
import type { Medio } from '../../../datos/vehiculos';
import { comprarObjeto, cuidarObjeto, guardarObjeto, pedirMatrimonio, practicar, regalarObjeto, tirarObjeto, venderObjeto } from '../../../sistemas';
import { alVenderObjeto, aniosEnFamilia, aQuienRegalar, costeCuidadoObjeto, motivoNoCuidarObjeto, motivoNoObjeto, objetoEn, valorObjeto, type Objeto } from '../../../sistemas/bienes';
import { costeEnergia } from '../../../sistemas/energia';
import { motivoNoAficion, nivelDe, reqAficion } from '../../../sistemas/ocio';
import { enMoneda } from '../../../sistemas/textos';
import { Gasto } from './piezas';
import { accionesCon, esMiPareja, etiqueta } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Dibujo } from '../../escenas/Escenario';
import { dibujoObjeto, LUCES_OBJETO, VISTA_OBJETO } from '../../escenas/objetos';
import { Medidor } from '../../Medidor';
import { Datos, palabraEstado } from '../patrimonio/piezas';
import { Cuidado, TiendaVehiculos } from '../patrimonio/Vehiculos';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
export const Articulo = ({ ficha }: { ficha: FichaObjeto }) => <Dibujo clase="articulo" vista={VISTA_OBJETO} corte="xMidYMid slice" s={dibujoObjeto(ficha)} bulto={LUCES_OBJETO} />;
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
export const deDonde = (mundo: Mundo, o: Objeto) => { const f = objetoPorId(o.ficha); return [f.grupo === 'Recuerdos' ? `${f.detalle}. ${o.de ? `Era de ${o.de}. ` : ''}No se vende en ninguna tienda` : o.regalo === 'antes' ? 'Ya lo tenías' : o.regalo ? `Te lo compraron en casa en ${o.desde}` : o.de ? `Era de ${o.de}. Lo tienes desde ${o.desde}` : `Costó ${enMoneda(mundo, o.compra)} en ${o.desde}`, paraPracticar(f) ? 'Practicar lo gasta un poco' : f.aficion && 'Ayuda a practicar', f.dura && 'Se estropea si no lo regalas este año'].filter(Boolean).join('. '); };

/** Lo que se puede hacer con algo tuyo: cuidarlo, lucirlo, guardarlo, pedir matrimonio, regalarlo o venderlo. */
export function AccionesObjeto({ mundo, alCambiar, o }: Props & { o: Objeto }) {
  const [regalando, setRegalando] = useState(false), [tirando, setTirando] = useState(false), f = objetoPorId(o.ficha), quieto = !!mundo.datos.sucesos.pendiente, p = paraPracticar(f), modo = p && { ...(p.estilo && { estilo: p.estilo }), como: 'cuenta' as const, objeto: o.id }, sinPracticar = p && motivoNoAficion(mundo, p.aficion, modo!), nino = edadDe(mundo, protagonista(mundo)) < 14;
  const pareja = Object.keys(mundo.datos.vinculos.con).find((id) => esMiPareja(mundo, id) && accionesCon(mundo, id).some((a) => a.id === 'casarse' && !a.falta));
  const cuidados = CUIDADOS_OBJETO[tratoDe(f)];
  return (
    <>
      {!f.dura && <>
        <div className="desgaste"><Medidor nombre="Estado" valor={o.estado} texto={palabraEstado(o.estado)} /></div>
        {p && <><div className="desgaste"><Medidor nombre="Tu nivel" valor={Math.round(nivelDe(mundo, p.aficion, p.estilo))} texto="" /></div><div className="opciones"><button className="boton principal" disabled={!!sinPracticar} onClick={() => alCambiar(practicar(mundo, p.aficion, modo!))}>Practicar<Gasto mundo={mundo} energia={costeEnergia(mundo, reqAficion(mundo, p.aficion, modo!))} /></button></div>{sinPracticar && <p className="tranquilo">{sinPracticar}</p>}</>}
        <div className="opciones">
          {((p ? ['limpiar', 'restaurar'] : ['disfrutar', 'limpiar', 'restaurar']) as CuidadoObjeto[]).map((que) => <Cuidado key={que} nombre={cuidados[que][0]} de={f.nombre} coste={costeCuidadoObjeto(mundo, o, que) ? enMoneda(mundo, costeCuidadoObjeto(mundo, o, que)) : null} motivo={motivoNoCuidarObjeto(mundo, o, que)} alPulsar={() => alCambiar(cuidarObjeto(mundo, o.id, que))} />)}
          <button className="boton" disabled={quieto || nino} onClick={() => alCambiar(guardarObjeto(mundo, o.id))}>{o.guardado ? 'Volver a sacar' : cuidados.guardar}<small>{o.guardado ? 'Para poder usarlo' : 'Se gasta mucho menos'}</small></button>
        </div>
      </>}
      <div className="opciones">
      {f.clase === 'anillo' && pareja && <button className="boton principal" onClick={() => alCambiar(pedirMatrimonio(mundo, pareja, o.id))} aria-label={`Pedir matrimonio a ${persona(mundo, pareja).nombre} con ${f.nombre}`}>Pedir matrimonio</button>}
      {!nino && aQuienRegalar(mundo).length > 0 && <button className="boton" disabled={quieto} onClick={() => setRegalando(true)} aria-label={`Regalar ${f.nombre}`}>Regalar</button>}
      <button className="boton suave" disabled={quieto || nino} onClick={() => alCambiar(venderObjeto(mundo, o.id))} aria-label={`Vender ${f.nombre}`}>{nino ? 'Podrás venderlo a los 14 años' : `Vender por ${enMoneda(mundo, alVenderObjeto(o))}`}</button>
      <button className={tirando ? 'boton peligro' : 'boton suave'} disabled={quieto} onClick={() => (tirando ? alCambiar(tirarObjeto(mundo, o.id)) : setTirando(true))} aria-label={`${tirando ? 'Confirmar que quieres tirar' : 'Tirar'} ${f.nombre}`}>{tirando ? 'Sí, tirarlo' : 'Tirar'}</button>
      </div>
      {regalando && <Regalar mundo={mundo} alCambiar={alCambiar} objeto={o} alCerrar={() => setRegalando(false)} />}
    </>
  );
}

/** Lo que ya es tuyo. Sale en Compras y en Patrimonio. */
export function TusCosas({ mundo, alCambiar }: Props) {
  const [abierto, setAbierto] = useState<number | null>(null), { objetos } = mundo.datos.bienes, elegido = objetos.find((o) => o.id === abierto), viva = !protagonista(mundo).fallecimiento;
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
              <span><strong>{conMarca(f)}</strong><small>{palabraEstado(o.estado)}. {deDonde(mundo, o)}</small></span>
              <span className="cifra"><b>{enMoneda(mundo, valorObjeto(o))}</b></span>
              {viva && <button className="boton" aria-label={`Ver ${f.nombre}`} onClick={() => setAbierto(o.id)}>Ver</button>}
            </li>
          );
        })}
      </ul>
      {elegido && viva && (
        <Dialogo titulo={conMarca(objetoPorId(elegido.ficha))} alCerrar={() => setAbierto(null)}>
          <div className="de-cerca"><Articulo ficha={objetoPorId(elegido.ficha)} /></div>
          <p>{deDonde(mundo, elegido)}.</p>
          <Datos datos={[['Años en familia', aniosEnFamilia(mundo, elegido)]]} />
          <p className="total"><span>Vale ahora</span><b>{enMoneda(mundo, valorObjeto(elegido))}</b></p>
          <div className="de-cerca-acciones"><AccionesObjeto mundo={mundo} alCambiar={alCambiar} o={elegido} /></div>
          <div className="acciones"><button className="boton suave" onClick={() => setAbierto(null)}>Cerrar</button></div>
        </Dialogo>
      )}
    </section>
  );
}

/** Una cosa del escaparate: el dibujo grande, y debajo qué es y cuánto cuesta. */
function Producto({ dibujo, titulo, detalle, precio, motivo, boton, etiqueta, alPulsar }: { dibujo: ReactNode; titulo: string; detalle: string; precio: string; motivo: string | null; boton: string; etiqueta: string; alPulsar: () => void }) {
  return (
    <li>
      {dibujo}
      <p className="nombre-y-precio"><strong>{titulo}</strong><b>{precio}</b></p>
      <small>{detalle}.</small>
      <button className="boton" disabled={!!motivo} onClick={alPulsar} aria-label={etiqueta}>{boton}</button>
      {motivo && <small className="falta">{motivo}</small>}
    </li>
  );
}

type Tienda = GrupoObjeto | Medio;
const VEHICULOS: [Tienda, string][] = [['tierra', 'Coches y motos'], ['agua', 'Barcos'], ['aire', 'Helicópteros y aviones']];
export function Compras({ mundo, alCambiar, inicio = 'Accesorios' }: Props & { inicio?: GrupoObjeto }) {
  const [grupo, setGrupo] = useState<Tienda>(inicio), [clase, setClase] = useState<ClaseObjeto>('anillo'), yo = protagonista(mundo), practica = grupo === 'Instrumentos' || grupo === 'Material' ? FAMILIAS[grupo] : null, [familia, setFamilia] = useState(''), deCual = practica?.find(([f]) => f === familia) ?? practica?.[0], medio = grupo === 'tierra' || grupo === 'agua' || grupo === 'aire' ? grupo : null;
  const lista = (grupo === 'Accesorios' ? enLaJoyeria(clase, mundo.anio, mundo.semilla) : deCual ? enLaTiendaDe(deCual[2], mundo.anio, mundo.semilla) : medio ? [] : enLaTienda(grupo as GrupoObjeto, mundo.anio, mundo.semilla)).map((o) => objetoEn(mundo, o.id));
  const uso = (o: FichaObjeto) => (o.clase === 'anillo' ? 'Sirve para pedir matrimonio' : paraPracticar(o) ? 'Hace falta para practicar' : o.aficion ? 'Ayuda a practicar' : o.para === 'ninos' ? 'Para los más pequeños' : o.para === 'pareja' ? 'Ideal para tu pareja' : o.dura ? 'Regálalo pronto' : o.grupo === 'Regalos' ? null : o.tendencia > 0.01 ? 'Puede ganar valor' : o.tendencia < -0.02 ? 'Pierde valor' : 'Mantiene el valor');
  const tienes = (o: FichaObjeto) => { const n = mundo.datos.bienes.objetos.filter((x) => x.ficha === o.id).length; return n > 1 ? `Ya tienes ${n}` : n ? 'Ya tienes uno igual' : null; };
  return (
    <>
      {!yo.fallecimiento && (edadDe(mundo, yo) < 14 ? <p className="tranquilo">Podrás ir de compras por tu cuenta a partir de los 14 años.</p> : (
        <section>
          <h2>De compras</h2>
          <div className="fichas" role="group" aria-label="Tipo de tienda">{[...(GRUPOS_OBJETO as [Tienda, string][]), ...VEHICULOS].map(([g, nombre]) => <button key={g} aria-pressed={grupo === g} onClick={() => setGrupo(g)}>{nombre}</button>)}</div>
          {grupo === 'Accesorios' && <div className="fichas menores" role="group" aria-label="Tipo de accesorio">{CLASES_ACCESORIO.map(([c, nombre]) => <button key={c} aria-pressed={clase === c} onClick={() => setClase(c)}>{nombre}</button>)}</div>}
          {practica && deCual && <div className="fichas menores" role="group" aria-label={grupo === 'Material' ? 'Tipo de material' : 'Tipo de instrumento'}>{practica.map(([f, nombre]) => <button key={f} aria-pressed={deCual[0] === f} onClick={() => setFamilia(f)}>{nombre}</button>)}</div>}
          {!medio && <><ul className="listado escaparate">
            {lista.map((o) => <Producto key={o.id} dibujo={<Articulo ficha={o} />} titulo={conMarca(o)} detalle={[o.detalle, CALIDADES[o.calidad], uso(o), tienes(o)].filter(Boolean).join('. ')} precio={enMoneda(mundo, o.precio)} motivo={motivoNoObjeto(mundo, o.id)} boton="Comprar" etiqueta={`Comprar ${o.nombre.toLowerCase()}`} alPulsar={() => alCambiar(comprarObjeto(mundo, o.id))} />)}
          </ul>
          <p className="tranquilo antes">Cada año hay cosas distintas, y puedes comprar más de una igual. Lo que compres se guarda en «Patrimonio». Con los años se desgasta: cuídalo desde allí. Al revenderlo te darán menos de lo que vale.</p></>}
        </section>
      ))}
      {medio && <TiendaVehiculos key={medio} mundo={mundo} alCambiar={alCambiar} medio={medio} />}
      <TusCosas mundo={mundo} alCambiar={alCambiar} />
    </>
  );
}
