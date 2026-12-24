import { examenTeorico } from '../../../sistemas/bienes';
import { Preguntas } from '../Preguntas';
import { useState } from 'react';
import { CARNETS, CLASES_COCHE, VEHICULOS, vehiculoPorId, type Carnet, type Seguro } from '../../../datos/vehiculos';
import { aparecido } from '../../../datos/epocas';
import { protagonista } from '../../../motor/consultas';
import { asegurarVehiculo, comprarVehiculo, examinarse, revisarVehiculo, venderVehiculo } from '../../../sistemas';
import {
  alVenderVehiculo, costeCarnet, costeRevision, costeSeguro, costeVehiculo, motivoNoExamen, motivoNoRevisar, motivoNoVehiculo, probabilidadExamen, vehiculoEn, type Usado, type Vehiculo,
} from '../../../sistemas/bienes';
import { PLAZOS_VEHICULO } from '../../../datos/precios';
import { cuotaDe, interesPrestamo } from '../../../sistemas/dinero';
import { enMoneda } from '../../../sistemas/textos';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';
import { Datos, Fila, palabraEstado, type PropsPatrimonio } from './piezas';
import { DibujoVehiculo } from '../../escenas/Vehiculo';
import { Estampa } from '../../Estampa';
import { DE_CARNET, DE_GRUPO_VEHICULO } from '../../estampas/tablas';

const GRUPOS = ['Coches', 'Motos', 'Furgonetas', 'Ligeros'] as const;
export const anios = (n: number) => (n === 0 ? 'Recién estrenado' : n === 1 ? '1 año' : `${n} años`);
interface Eleccion { modelo: string; usado: Usado | null }

function ComprarVehiculo({ mundo, alCambiar, eleccion: { modelo, usado }, alCerrar }: PropsPatrimonio & { eleccion: Eleccion; alCerrar: () => void }) {
  const [seguro, setSeguro] = useState<Seguro>('terceros'), [plazo, setPlazo] = useState(0);
  const f = vehiculoEn(mundo, modelo), precio = usado?.precio ?? f.precio, presta = Math.round(precio * 0.8), financia = plazo ? { importe: presta, plazo } : undefined, motivo = motivoNoVehiculo(mundo, modelo, precio, financia);
  return (
    <Dialogo titulo={f.nombre} alCerrar={alCerrar}>
      <DibujoVehiculo de={modelo} />
      <p>{f.que}. {usado ? `Tiene ${anios(usado.edad).toLowerCase()}. ${palabraEstado(usado.estado)}.` : f.clasico ? 'Un clásico: no pierde valor, pero pide mimos.' : 'Nuevo. Perderá buena parte de su valor los primeros años.'}</p>
      <div className="formulario"><div><h3>Seguro</h3><Opciones nombre="Seguro" valor={seguro} opciones={[['terceros', 'A terceros'], ['todo', 'A todo riesgo']]} alElegir={setSeguro} /></div>
        <div><h3>Cómo lo pagas</h3><Opciones nombre="Cómo lo pagas" valor={String(plazo)} opciones={[['0', 'De una vez'], ...PLAZOS_VEHICULO.map((n): [string, string] => [String(n), `${n} años`])]} alElegir={(n) => setPlazo(Number(n))} /></div></div>
      <Datos datos={[['Precio', enMoneda(mundo, precio)], ...(plazo ? [['Al recogerlo', enMoneda(mundo, precio - presta)], ['Cuota', `${enMoneda(mundo, cuotaDe(presta, plazo, interesPrestamo(mundo, true)))} al año`]] as [string, string][] : []), ['Seguro', `${enMoneda(mundo, costeSeguro(mundo, modelo, seguro))} al año`], ['En total, moverlo cuesta', `${enMoneda(mundo, costeVehiculo(mundo, { modelo, seguro }))} al año`]]} />
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(comprarVehiculo(mundo, modelo, usado?.id ?? null, seguro, financia)); alCerrar(); }}>Comprar</button>
        <button className="boton suave" onClick={alCerrar}>Volver</button>
      </div>
    </Dialogo>
  );
}

/** Taller, seguro y venta de uno de tus vehículos. */
export function AccionesVehiculo({ mundo, alCambiar, v }: PropsPatrimonio & { v: Vehiculo }) {
  const quieto = !!mundo.datos.sucesos.pendiente;
  return (
    <div className="opciones">
      <button className="boton" disabled={!!motivoNoRevisar(mundo, v)} onClick={() => alCambiar(revisarVehiculo(mundo, v.id))}>{v.estado > 82 ? 'No necesita taller' : <>Llevarlo al taller<small>{enMoneda(mundo, costeRevision(mundo, v))}</small></>}</button>
      <button className="boton" disabled={quieto} onClick={() => alCambiar(asegurarVehiculo(mundo, v.id, v.seguro === 'todo' ? 'terceros' : 'todo'))}>{v.seguro === 'todo' ? 'Pasar a terceros' : 'Pasar a todo riesgo'}<small>{enMoneda(mundo, costeSeguro(mundo, v.modelo, v.seguro === 'todo' ? 'terceros' : 'todo'))}</small></button>
      <button className="boton suave" disabled={quieto} onClick={() => alCambiar(venderVehiculo(mundo, v.id))}>Vender por {enMoneda(mundo, alVenderVehiculo(mundo, v))}</button>
    </div>
  );
}
export const comoVaVehiculo = (mundo: PropsPatrimonio['mundo'], v: Vehiculo) => `${anios(v.edad)}. ${palabraEstado(v.estado)}. Cuesta ${enMoneda(mundo, costeVehiculo(mundo, v))} al año, con seguro ${v.seguro === 'todo' ? 'a todo riesgo' : 'a terceros'}.`;

/** Dónde se compran los vehículos y se saca el carné. Sale en Compras y en Dinero. */
export function TiendaVehiculos({ mundo, alCambiar }: PropsPatrimonio) {
  const [grupo, setGrupo] = useState<(typeof GRUPOS)[number] | 'Usados'>('Usados');
  const [clase, setClase] = useState<(typeof CLASES_COCHE)[number]>('Urbanos');
  const [examen, setExamen] = useState<Carnet | null>(null);
  const [eleccion, setEleccion] = useState<Eleccion | null>(null);
  const viva = !protagonista(mundo).fallecimiento, { usados, carnets } = mundo.datos.bienes, facil = probabilidadExamen(mundo);
  return (
    <>
      {viva && (
        <section>
          <h2>Comprar un vehículo</h2>
          <div className="fichas" role="group" aria-label="Tipo de vehículo">
            {(['Usados', ...GRUPOS] as const).map((g) => <button key={g} aria-pressed={grupo === g} onClick={() => setGrupo(g)}><Estampa de={DE_GRUPO_VEHICULO[g]!} mini />{g === 'Usados' ? 'Segunda mano' : g}</button>)}
          </div>
          {grupo === 'Coches' && <div className="fichas menores" role="group" aria-label="Clase de coche">{CLASES_COCHE.map((c) => <button key={c} aria-pressed={clase === c} onClick={() => setClase(c)}>{c}</button>)}</div>}
          <ul className="listado">
            {grupo === 'Usados'
              ? usados.map((u) => <Fila key={u.id} dibujo={<DibujoVehiculo de={u.modelo} />} titulo={vehiculoPorId(u.modelo).nombre} detalle={`${vehiculoPorId(u.modelo).que}. ${anios(u.edad)}. ${palabraEstado(u.estado)}`} precio={enMoneda(mundo, u.precio)} boton="Ver" etiqueta={`Ver ${vehiculoPorId(u.modelo).nombre}, ${anios(u.edad)}`} alPulsar={() => setEleccion({ modelo: u.modelo, usado: u })} />)
              : VEHICULOS.filter((v) => v.grupo === grupo && (grupo !== 'Coches' || v.clase === clase) && aparecido('vehiculo', v.id, mundo.anio)).map((v) => vehiculoEn(mundo, v.id)).map((v) => <Fila key={v.id} dibujo={<DibujoVehiculo de={v.id} />} titulo={v.nombre} detalle={[v.que, v.carnet && !carnets.includes(v.carnet) && `necesitas el ${CARNETS[v.carnet].nombre.toLowerCase()}`].filter(Boolean).join('. ').replace('. n', '. N')} precio={enMoneda(mundo, v.precio)} boton="Ver" etiqueta={`Ver ${v.nombre}`} alPulsar={() => setEleccion({ modelo: v.id, usado: null })} />)}
          </ul>
          {grupo === 'Usados' && !usados.length && <p className="tranquilo antes">Los anuncios de segunda mano llegarán el año que viene.</p>}
        </section>
      )}
      {viva && (
        <section>
          <h2>Carnés</h2>
          <p className="tranquilo">Prepararse y examinarse gasta 12 de energía. Primero hay cinco preguntas: con cuatro aciertos pasas al práctico, y con cinco vas con ventaja. {facil >= 0.7 ? 'Se te dará bien.' : facil >= 0.5 ? 'Tienes buenas posibilidades de aprobar.' : 'Es probable que necesites más de un intento.'}</p>
          <ul className="listado">
            {(Object.keys(CARNETS) as Carnet[]).map((c) => carnets.includes(c)
              ? <Fila key={c} dibujo={<Estampa de={DE_CARNET[c]!} />} titulo={CARNETS[c].nombre} detalle="Lo tienes" />
              : <Fila key={c} dibujo={<Estampa de={DE_CARNET[c]!} />} titulo={CARNETS[c].nombre} detalle={CARNETS[c].detalle} precio={enMoneda(mundo, costeCarnet(mundo, c))} motivo={motivoNoExamen(mundo, c)} boton="Examinarte" etiqueta={`Examinarte del ${CARNETS[c].nombre.toLowerCase()}`} alPulsar={() => setExamen(c)} />)}
          </ul>
        </section>
      )}
      {eleccion && <ComprarVehiculo mundo={mundo} alCambiar={alCambiar} eleccion={eleccion} alCerrar={() => setEleccion(null)} />}
      {examen && <Preguntas titulo={`Examen teórico: ${CARNETS[examen].nombre.toLowerCase()}`} preguntas={examenTeorico(mundo, examen)} alCerrar={() => setExamen(null)} alTerminar={(r) => { setExamen(null); alCambiar(examinarse(mundo, examen, r)); }} />}
    </>
  );
}
