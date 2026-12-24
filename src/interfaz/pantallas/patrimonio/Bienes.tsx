import { examenTeorico } from '../../../sistemas/bienes';
import { Preguntas } from '../Preguntas';
import { useState } from 'react';
import { CARNETS, VEHICULOS, vehiculoPorId, type Carnet, type Seguro } from '../../../datos/vehiculos';
import { aparecido } from '../../../datos/epocas';
import { protagonista } from '../../../motor/consultas';
import { asegurarVehiculo, comprarVehiculo, examinarse, revisarVehiculo, venderVehiculo } from '../../../sistemas';
import {
  alVenderVehiculo, costeCarnet, costeRevision, costeSeguro, costeVehiculo, motivoNoExamen, motivoNoRevisar, motivoNoVehiculo, probabilidadExamen, valorVehiculo, vehiculoEn, type Usado,
} from '../../../sistemas/bienes';
import { PLAZOS_VEHICULO } from '../../../datos/precios';
import { cuotaDe, interesPrestamo } from '../../../sistemas/dinero';
import { enMoneda } from '../../../sistemas/textos';
import { TusCosas } from '../actividades/Compras';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';
import { Datos, Fila, palabraEstado, type PropsPatrimonio } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_CARNET, DE_GRUPO_VEHICULO, DE_VEHICULO } from '../../estampas/tablas';

const GRUPOS = ['Coches', 'Motos', 'Furgonetas', 'Ligeros'] as const;
const anios = (n: number) => (n === 0 ? 'Recién estrenado' : n === 1 ? '1 año' : `${n} años`);
interface Eleccion { modelo: string; usado: Usado | null }

function ComprarVehiculo({ mundo, alCambiar, eleccion: { modelo, usado }, alCerrar }: PropsPatrimonio & { eleccion: Eleccion; alCerrar: () => void }) {
  const [seguro, setSeguro] = useState<Seguro>('terceros'), [plazo, setPlazo] = useState(0);
  const f = vehiculoEn(mundo, modelo), precio = usado?.precio ?? f.precio, presta = Math.round(precio * 0.8), financia = plazo ? { importe: presta, plazo } : undefined, motivo = motivoNoVehiculo(mundo, modelo, precio, financia);
  return (
    <Dialogo titulo={f.nombre} alCerrar={alCerrar}>
      <p>{usado ? `Tiene ${anios(usado.edad).toLowerCase()}. ${palabraEstado(usado.estado)}.` : f.clasico ? 'Un clásico: no pierde valor, pero pide mimos.' : 'Nuevo. Perderá buena parte de su valor los primeros años.'}</p>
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

export function Bienes({ mundo, alCambiar }: PropsPatrimonio) {
  const [grupo, setGrupo] = useState<(typeof GRUPOS)[number] | 'Usados'>('Usados');
  const [examen, setExamen] = useState<Carnet | null>(null);
  const [eleccion, setEleccion] = useState<Eleccion | null>(null);
  const yo = protagonista(mundo), viva = !yo.fallecimiento, { vehiculos, usados, carnets } = mundo.datos.bienes;
  const quieto = !!mundo.datos.sucesos.pendiente, facil = probabilidadExamen(mundo);
  return (
    <>
      {vehiculos.length > 0 && (
        <section>
          <h2>En el garaje</h2>
          <div className="propiedades">
            {vehiculos.map((v) => (
              <article key={v.id}>
                <header><Estampa de={DE_VEHICULO(v.modelo)} /><h3>{vehiculoPorId(v.modelo).nombre}</h3><b>{enMoneda(mundo, valorVehiculo(mundo, v))}</b></header>
                <p>{anios(v.edad)}. {palabraEstado(v.estado)}. Cuesta {enMoneda(mundo, costeVehiculo(mundo, v))} al año, con seguro {v.seguro === 'todo' ? 'a todo riesgo' : 'a terceros'}.</p>
                {viva && (
                  <div className="opciones">
                    <button className="boton" disabled={!!motivoNoRevisar(mundo, v)} onClick={() => alCambiar(revisarVehiculo(mundo, v.id))}>{v.estado > 82 ? 'No necesita taller' : <>Llevarlo al taller<small>{enMoneda(mundo, costeRevision(mundo, v))}</small></>}</button>
                    <button className="boton" disabled={quieto} onClick={() => alCambiar(asegurarVehiculo(mundo, v.id, v.seguro === 'todo' ? 'terceros' : 'todo'))}>{v.seguro === 'todo' ? 'Pasar a terceros' : 'Pasar a todo riesgo'}<small>{enMoneda(mundo, costeSeguro(mundo, v.modelo, v.seguro === 'todo' ? 'terceros' : 'todo'))}</small></button>
                    <button className="boton suave" disabled={quieto} onClick={() => alCambiar(venderVehiculo(mundo, v.id))}>Vender por {enMoneda(mundo, alVenderVehiculo(mundo, v))}</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
      <TusCosas mundo={mundo} alCambiar={alCambiar} />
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
      {viva && (
        <section>
          <h2>Comprar un vehículo</h2>
          <div className="fichas" role="group" aria-label="Tipo de vehículo">
            {(['Usados', ...GRUPOS] as const).map((g) => <button key={g} aria-pressed={grupo === g} onClick={() => setGrupo(g)}><Estampa de={DE_GRUPO_VEHICULO[g]!} mini />{g === 'Usados' ? 'Segunda mano' : g}</button>)}
          </div>
          <ul className="listado">
            {grupo === 'Usados'
              ? usados.map((u) => <Fila key={u.id} dibujo={<Estampa de={DE_VEHICULO(u.modelo)} />} titulo={vehiculoPorId(u.modelo).nombre} detalle={`${anios(u.edad)}. ${palabraEstado(u.estado)}`} precio={enMoneda(mundo, u.precio)} boton="Ver" etiqueta={`Ver ${vehiculoPorId(u.modelo).nombre}, ${anios(u.edad)}`} alPulsar={() => setEleccion({ modelo: u.modelo, usado: u })} />)
              : VEHICULOS.filter((v) => v.grupo === grupo && aparecido('vehiculo', v.id, mundo.anio)).map((v) => vehiculoEn(mundo, v.id)).map((v) => <Fila key={v.id} dibujo={<Estampa de={DE_VEHICULO(v.id)} />} titulo={v.nombre} detalle={v.carnet && !carnets.includes(v.carnet) ? `Necesitas el ${CARNETS[v.carnet].nombre.toLowerCase()}` : v.clasico ? 'Clásico' : undefined} precio={enMoneda(mundo, v.precio)} boton="Ver" etiqueta={`Ver ${v.nombre}`} alPulsar={() => setEleccion({ modelo: v.id, usado: null })} />)}
          </ul>
          {grupo === 'Usados' && !usados.length && <p className="tranquilo antes">Los anuncios de segunda mano llegarán el año que viene.</p>}
        </section>
      )}
      {eleccion && <ComprarVehiculo mundo={mundo} alCambiar={alCambiar} eleccion={eleccion} alCerrar={() => setEleccion(null)} />}
      {examen && <Preguntas titulo={`Examen teórico: ${CARNETS[examen].nombre.toLowerCase()}`} preguntas={examenTeorico(mundo, examen)} alCerrar={() => setExamen(null)} alTerminar={(r) => { setExamen(null); alCambiar(examinarse(mundo, examen, r)); }} />}
    </>
  );
}
