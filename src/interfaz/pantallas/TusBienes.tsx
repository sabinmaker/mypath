import { useState, type ReactNode } from 'react';
import { PIEZAS } from '../../datos/coleccion';
import { ciudadPorId } from '../../datos/paises';
import { GRUPOS_OBJETO, objetoPorId, type GrupoObjeto } from '../../datos/objetos';
import { medioDe, vehiculoPorId } from '../../datos/vehiculos';
import { protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { valorObjeto, valorVehiculo } from '../../sistemas/bienes';
import { valorPieza } from '../../sistemas/coleccion';
import { deudaTotal, loQueTienes, patrimonioNeto } from '../../sistemas/dinero';
import { enMoneda } from '../../sistemas/textos';
import { antiguedad, describirCasa, valorCasa } from '../../sistemas/viviendas';
import { Dialogo } from '../Dialogo';
import { fachada } from '../escenas/casas';
import { Dibujo } from '../escenas/Escenario';
import { BULTO } from '../escenas/realce';
import { DibujoVehiculo } from '../escenas/Vehiculo';
import { DibujoPieza } from '../escenas/Sala';
import { AccionesObjeto, Articulo, conMarca, deDonde } from './actividades/Compras';
import type { SitioDinero } from './Patrimonio';
import { Estado } from './patrimonio/piezas';
import { AccionesVehiculo, comoVaVehiculo } from './patrimonio/Vehiculos';

interface Cosa { clave: string; nombre: string; valor: number; dibujo: ReactNode; detalle: string; estado?: number; acciones: ReactNode }
const NOMBRE_GRUPO: Partial<Record<GrupoObjeto, string>> = { ...Object.fromEntries(GRUPOS_OBJETO), Antiguos: 'Recuerdos y antigüedades' };

/** Todo lo que es tuyo, a la vista y en un solo sitio. Al tocar algo se abre con lo que puedes hacer. */
export function TusBienes({ mundo, alCambiar, alDinero, alComprar }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alDinero: (p: SitioDinero) => void; alComprar: () => void }) {
  const [clave, setClave] = useState<string | null>(null);
  const viva = !protagonista(mundo).fallecimiento, { bienes, viviendas, coleccion, dinero } = mundo.datos, partes = loQueTienes(mundo), debes = deudaTotal(mundo);
  const enlace = (texto: string, p: SitioDinero) => <button className="boton principal" onClick={() => alDinero(p)}>{texto}</button>;
  const grupos: [string, Cosa[]][] = [
    ['Casas', viviendas.tuyas.map((v) => ({
      clave: `casa${v.id}`, nombre: describirCasa(v), valor: valorCasa(mundo, v), dibujo: <Dibujo clase="casa-dibujo" vista="0 0 320 200" corte="xMidYMax slice" s={fachada(v)} bulto={BULTO.casa} />,
      detalle: `En ${ciudadPorId(v.ciudadId).nombre}. ${v.uso === 'hogar' ? 'Vives en ella' : v.uso === 'alquilada' ? 'La tienes alquilada' : 'Está vacía'}. ${antiguedad(mundo, v)}. ${v.heredada ? 'La heredaste' : 'Es tuya'} desde ${v.desde}.`, estado: v.estado, acciones: enlace('Alquilar, reformar o vender', 'casa'),
    }))],
    ...([['tierra', 'Vehículos'], ['agua', 'Barcos'], ['aire', 'Helicópteros y aviones']] as const).map(([medio, nombre]): [string, Cosa[]] => [nombre, bienes.vehiculos.filter((v) => medioDe(v.modelo) === medio).map((v) => ({
      clave: `vehiculo${v.id}`, nombre: vehiculoPorId(v.modelo).nombre, valor: valorVehiculo(mundo, v), dibujo: <DibujoVehiculo de={v.modelo} />, detalle: `${vehiculoPorId(v.modelo).que}. ${comoVaVehiculo(mundo, v)}`, acciones: <AccionesVehiculo mundo={mundo} alCambiar={alCambiar} v={v} />,
    }))]),
    ...(['Accesorios', 'Lujo', 'Coleccionables', 'Instrumentos', 'Antiguos', 'Regalos'] as GrupoObjeto[]).map((g): [string, Cosa[]] => [NOMBRE_GRUPO[g]!, bienes.objetos.filter((o) => objetoPorId(o.ficha).grupo === g).map((o) => ({
      clave: `objeto${o.id}`, nombre: conMarca(objetoPorId(o.ficha)), valor: valorObjeto(o), dibujo: <Articulo ficha={objetoPorId(o.ficha)} />, detalle: `${deDonde(mundo, o)}.`, acciones: <AccionesObjeto mundo={mundo} alCambiar={alCambiar} o={o} />,
    }))]),
    ['Piezas de subasta', coleccion.piezas.map((p) => ({
      clave: `pieza${p.id}`, nombre: p.nombre, valor: valorPieza(p), dibujo: <DibujoPieza tipo={p.tipo} />, detalle: `${PIEZAS[p.tipo].nombre}, ${p.epoca}. Pagaste ${enMoneda(mundo, p.compra)}.${p.sabido ? (p.falsa ? ' Es una copia.' : ' Es auténtica.') : ''}`, acciones: enlace('Vender, comprobar o exponer', 'subastas'),
    }))],
  ];
  const llenos = grupos.filter(([, l]) => l.length), elegida = llenos.flatMap(([, l]) => l).find((c) => c.clave === clave);
  const resumen: [string, number, SitioDinero][] = [['Dinero', dinero.efectivo, 'cuentas'], ['Empresas', partes.negocios, 'empresas'], ['Inversiones', partes.inversiones, 'inversiones'], ['Deudas', -debes, 'deudas']];
  return (
    <div className="lista tus-bienes">
      <section>
        <h2>Todo lo que tienes</h2>
        <p className={`dinero ${patrimonioNeto(mundo) < 0 ? 'rojo' : ''}`}>{enMoneda(mundo, patrimonioNeto(mundo))}</p>
        <div className="resumen-dinero">
          {resumen.filter(([n, x]) => n === 'Dinero' || x).map(([n, x, p]) => <button key={n} onClick={() => alDinero(p)}><small>{n}</small><b>{enMoneda(mundo, x)}</b></button>)}
        </div>
      </section>
      {llenos.map(([nombre, lista]) => (
        <section key={nombre}>
          <h2>{nombre}<small>{lista.length}</small></h2>
          <div className="tesoros">
            {lista.map((c) => <button key={c.clave} onClick={() => setClave(c.clave)}>{c.dibujo}<strong>{c.nombre}</strong><small>{enMoneda(mundo, c.valor)}</small></button>)}
          </div>
        </section>
      ))}
      {!llenos.length && <p className="tranquilo">Todavía no tienes nada tuyo. Lo que compres, te regalen o heredes aparecerá aquí con su imagen.</p>}
      {viva && (
        <div className="opciones">
          <button className="boton" onClick={alComprar}>Ir de compras</button>
          <button className="boton" onClick={() => alDinero('casa')}>Buscar casa</button>
        </div>
      )}
      {elegida && (
        <Dialogo titulo={elegida.nombre} alCerrar={() => setClave(null)}>
          <div className="de-cerca">{elegida.dibujo}</div>
          <p>{elegida.detalle}</p>
          {elegida.estado !== undefined && <Estado n={elegida.estado} />}
          <p className="total"><span>Vale ahora</span><b>{enMoneda(mundo, elegida.valor)}</b></p>
          {viva && <div className="de-cerca-acciones">{elegida.acciones}</div>}
          <div className="acciones"><button className="boton suave" onClick={() => setClave(null)}>Cerrar</button></div>
        </Dialogo>
      )}
    </div>
  );
}
