import { useState, type ReactNode } from 'react';
import { TRATO_VEHICULO } from '../../../datos/cuidados';
import { CARNETS, CARNETS_DE, elCarnet, medioDe, vehiculoPorId, type Carnet, type Medio, type Seguro } from '../../../datos/vehiculos';
import { persona, protagonista } from '../../../motor/consultas';
import { asegurarVehiculo, comprarVehiculo, cuidarVehiculo, examinarse, pasearVehiculo, revisarVehiculo, venderVehiculo } from '../../../sistemas';
import {
  alVenderVehiculo, apruebaTeorico, callePractico, conQuienPasear, costeCarnet, costeCuidadoVehiculo, costePaseo, costeRevision, costeSeguro, costeVehiculo, examenTeorico, motivoNoCuidarVehiculo, motivoNoExamen, motivoNoPaseo, motivoNoRevisar, motivoNoVehiculo, probabilidadExamen,
  sabeLlevarlo, tiendasDe, vehiculoEn, type Usado, type Vehiculo,
} from '../../../sistemas/bienes';
import { PLAZOS_VEHICULO } from '../../../datos/precios';
import type { IdTienda } from '../../../datos/concesionarios';
import { cuotaDe, interesPrestamo } from '../../../sistemas/dinero';
import { enMoneda } from '../../../sistemas/textos';
import { etiqueta } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Medidor } from '../../Medidor';
import { Opciones } from '../../Opciones';
import { Preguntas } from '../Preguntas';
import { Practico } from './Practico';
import { Datos, Fila, palabraEstado, propio, type PropsPatrimonio } from './piezas';
import { Dibujo } from '../../escenas/Escenario';
import { BULTO } from '../../escenas/realce';
import { escaparate } from '../../escenas/escaparates';
import { DibujoVehiculo } from '../../escenas/Vehiculo';
import { Estampa } from '../../Estampa';
import { DE_CARNET } from '../../estampas/tablas';

/** Los que se examinan en la calle; barcos y aviones tienen su propio práctico. */
const POR_CALLE = new Set<Carnet>(['AM', 'A', 'B']);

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

/** Algo que se le puede hacer a una cosa tuya. Debajo pone lo que cuesta o por qué no se puede. */
export function Cuidado({ nombre, de, coste, motivo, principal, alPulsar }: { nombre: ReactNode; de?: string; coste?: string | null; motivo: string | null; principal?: boolean; alPulsar: () => void }) {
  const bajo = propio(motivo) ?? coste;
  return <button className={`boton${principal ? ' principal' : ''}`} disabled={!!motivo} onClick={alPulsar} aria-label={de && `${String(nombre)}: ${de}${bajo ? `, ${bajo}` : ''}`}>{nombre}{bajo && <small>{bajo}</small>}</button>;
}

/** Con quién sales: a solas o con alguien cercano. */
function Pasear({ mundo, alCambiar, v, alCerrar }: PropsPatrimonio & { v: Vehiculo; alCerrar: () => void }) {
  const [con, setCon] = useState(''), gente = conQuienPasear(mundo, v), motivo = motivoNoPaseo(mundo, v, con || null), t = TRATO_VEHICULO[vehiculoPorId(v.modelo).tipo], coste = costePaseo(mundo, v);
  return (
    <Dialogo titulo={t.salir} alCerrar={alCerrar}>
      <DibujoVehiculo de={v.modelo} />
      <label className="campo"><span>Con quién</span>
        <select value={con} onChange={(e) => setCon(e.target.value)}><option value="">A solas</option>{gente.map((id) => <option key={id} value={id}>{persona(mundo, id).nombre}, tu {etiqueta(mundo, id)}</option>)}</select>
      </label>
      <p className="tranquilo antes">{con ? 'Salir con alguien no gasta energía y os une más.' : 'A solas gasta 4 de energía.'}{coste ? ` Cuesta ${enMoneda(mundo, coste)}.` : ''}</p>
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCerrar(); alCambiar(pasearVehiculo(mundo, v.id, con || null)); }}>Salir</button>
        <button className="boton suave" onClick={alCerrar}>Volver</button>
      </div>
    </Dialogo>
  );
}

/** Pasearlo, cuidarlo, el seguro y la venta de uno de tus vehículos. */
export function AccionesVehiculo({ mundo, alCambiar, v }: PropsPatrimonio & { v: Vehiculo }) {
  const [paseo, setPaseo] = useState(false), quieto = !!mundo.datos.sucesos.pendiente, f = vehiculoPorId(v.modelo), t = TRATO_VEHICULO[f.tipo];
  return (
    <>
      <div className="desgaste"><Medidor nombre="Estado" valor={v.estado} texto={palabraEstado(v.estado)} /></div>
      <div className="opciones">
        <Cuidado principal nombre={t.salir} de={f.nombre} motivo={motivoNoPaseo(mundo, v)} alPulsar={() => setPaseo(true)} />
        <Cuidado nombre={t.lavar} de={f.nombre} coste={enMoneda(mundo, costeCuidadoVehiculo(mundo, v, 'lavar'))} motivo={motivoNoCuidarVehiculo(mundo, v, 'lavar')} alPulsar={() => alCambiar(cuidarVehiculo(mundo, v.id, 'lavar'))} />
        <Cuidado nombre={t.mantener} de={f.nombre} coste={enMoneda(mundo, costeCuidadoVehiculo(mundo, v, 'mantener'))} motivo={motivoNoCuidarVehiculo(mundo, v, 'mantener')} alPulsar={() => alCambiar(cuidarVehiculo(mundo, v.id, 'mantener'))} />
        <Cuidado nombre={t.reparar} de={f.nombre} coste={enMoneda(mundo, costeRevision(mundo, v))} motivo={v.estado > 82 ? 'No lo necesita' : motivoNoRevisar(mundo, v)} alPulsar={() => alCambiar(revisarVehiculo(mundo, v.id))} />
      </div>
      <div className="opciones">
        <button className="boton" disabled={quieto} onClick={() => alCambiar(asegurarVehiculo(mundo, v.id, v.seguro === 'todo' ? 'terceros' : 'todo'))}>{v.seguro === 'todo' ? 'Pasar a terceros' : 'Pasar a todo riesgo'}<small>{enMoneda(mundo, costeSeguro(mundo, v.modelo, v.seguro === 'todo' ? 'terceros' : 'todo'))}</small></button>
        <button className="boton suave" disabled={quieto} onClick={() => alCambiar(venderVehiculo(mundo, v.id))}>Vender por {enMoneda(mundo, alVenderVehiculo(mundo, v))}</button>
      </div>
      {paseo && <Pasear mundo={mundo} alCambiar={alCambiar} v={v} alCerrar={() => setPaseo(false)} />}
    </>
  );
}
export const comoVaVehiculo = (mundo: PropsPatrimonio['mundo'], v: Vehiculo) => `${anios(v.edad)}. Cuesta ${enMoneda(mundo, costeVehiculo(mundo, v))} al año, con seguro ${v.seguro === 'todo' ? 'a todo riesgo' : 'a terceros'}.${v.revisado ? ' Este año ya ha pasado la revisión.' : ''}`;

const COMPRAR: Record<Medio, string> = { tierra: 'Comprar un vehículo', agua: 'Comprar un barco', aire: 'Comprar un helicóptero o un avión' };
/** Los concesionarios de este año, los anuncios de segunda mano y los carnés. Sale en Compras y en Dinero. */
export function TiendaVehiculos({ mundo, alCambiar, medio = 'tierra' }: PropsPatrimonio & { medio?: Medio }) {
  const suyas = tiendasDe(mundo).filter((t) => t.medio === medio);
  const [donde, setDonde] = useState<IdTienda | 'usados'>(suyas[0]!.id), [clase, setClase] = useState(''), [examen, setExamen] = useState<Carnet | null>(null), [practico, setPractico] = useState<{ carnet: Carnet; respuestas: number[] } | null>(null), [eleccion, setEleccion] = useState<Eleccion | null>(null);
  const viva = !protagonista(mundo).fallecimiento, { carnets } = mundo.datos.bienes, usados = mundo.datos.bienes.usados.filter((u) => medioDe(u.modelo) === medio), facil = probabilidadExamen(mundo);
  const tienda = suyas.find((t) => t.id === donde), modelos = (tienda?.modelos ?? []).map((id) => vehiculoEn(mundo, id)), clases = [...new Set(modelos.map((v) => v.clase as string))], vista = clases.includes(clase) ? clase : clases[0];
  const falta = (modelo: string) => { const f = vehiculoPorId(modelo); return sabeLlevarlo(mundo, f) ? null : `Necesitas ${elCarnet(f.carnet!)}`; };
  const luce = (modelosDe: string[]) => [...modelosDe].sort((a, b) => vehiculoPorId(b).animo - vehiculoPorId(a).animo)[mundo.anio % 3] ?? modelosDe[0];
  if (!viva) return null;
  return (
    <>
      <section>
        <h2>{COMPRAR[medio]}</h2>
        <div className="concesionarios" role="group" aria-label="Dónde comprar">
          {suyas.map((t) => <button key={t.id} aria-pressed={donde === t.id} onClick={() => setDonde(t.id)}><Dibujo vista="0 0 160 100" corte="xMidYMid slice" s={escaparate(t.id, luce(t.modelos))} bulto={BULTO.vehiculo} /><strong>{t.nombre}</strong><small>{t.que}</small></button>)}
          <button aria-pressed={donde === 'usados'} onClick={() => setDonde('usados')}><Dibujo vista="0 0 160 100" corte="xMidYMid slice" s={escaparate('usados', usados[0]?.modelo)} bulto={BULTO.vehiculo} /><strong>Segunda mano</strong><small>{usados.length ? `${usados.length} anuncios este año` : 'Sin anuncios todavía'}</small></button>
        </div>
        {tienda && clases.length > 1 && <div className="fichas antes" role="group" aria-label="Qué buscas">{clases.map((c) => <button key={c} aria-pressed={vista === c} onClick={() => setClase(c)}>{c}</button>)}</div>}
        <ul className="listado antes">
          {tienda
            ? modelos.filter((v) => v.clase === vista).map((v) => <Fila key={v.id} dibujo={<DibujoVehiculo de={v.id} />} titulo={v.nombre} detalle={[v.que, falta(v.id)].filter(Boolean).join('. ')} precio={enMoneda(mundo, v.precio)} boton="Ver" etiqueta={`Ver ${v.nombre}`} alPulsar={() => setEleccion({ modelo: v.id, usado: null })} />)
            : usados.map((u) => <Fila key={u.id} dibujo={<DibujoVehiculo de={u.modelo} />} titulo={vehiculoPorId(u.modelo).nombre} detalle={[vehiculoPorId(u.modelo).que, anios(u.edad), palabraEstado(u.estado), falta(u.modelo)].filter(Boolean).join('. ')} precio={enMoneda(mundo, u.precio)} boton="Ver" etiqueta={`Ver ${vehiculoPorId(u.modelo).nombre}, ${anios(u.edad)}`} alPulsar={() => setEleccion({ modelo: u.modelo, usado: u })} />)}
        </ul>
        <p className="tranquilo antes">{tienda ? 'Cada año cambian los modelos expuestos. Si hoy no está el que buscas, puede llegar otro año.' : usados.length ? 'Los anuncios se renuevan cada año.' : 'Los anuncios de segunda mano llegarán el año que viene.'}</p>
      </section>
      <section>
        <h2>{medio === 'tierra' ? 'Carnés' : 'Carnés y licencias'}</h2>
        <p className="tranquilo">Prepararse y examinarse gasta 12 de energía. Primero hay cinco preguntas: con cuatro aciertos pasas al práctico, y con cinco vas con ventaja. {facil >= 0.7 ? 'Se te dará bien.' : facil >= 0.5 ? 'Tienes buenas posibilidades de aprobar.' : 'Es probable que necesites más de un intento.'}</p>
        <ul className="listado">
          {CARNETS_DE[medio].map((c) => carnets.includes(c)
            ? <Fila key={c} dibujo={<Estampa de={DE_CARNET[c]!} />} titulo={CARNETS[c].nombre} detalle="Lo tienes" />
            : <Fila key={c} dibujo={<Estampa de={DE_CARNET[c]!} />} titulo={CARNETS[c].nombre} detalle={CARNETS[c].detalle} precio={enMoneda(mundo, costeCarnet(mundo, c))} motivo={motivoNoExamen(mundo, c)} boton="Examinarte" etiqueta={`Examinarte: ${CARNETS[c].nombre.toLowerCase()}`} alPulsar={() => setExamen(c)} />)}
        </ul>
      </section>
      {eleccion && <ComprarVehiculo mundo={mundo} alCambiar={alCambiar} eleccion={eleccion} alCerrar={() => setEleccion(null)} />}
      {examen && <Preguntas titulo={`Examen teórico: ${CARNETS[examen].nombre.toLowerCase()}`} preguntas={examenTeorico(mundo, examen)} alCerrar={() => setExamen(null)} alTerminar={(r) => { setExamen(null); if (POR_CALLE.has(examen) && apruebaTeorico(mundo, examen, r)) setPractico({ carnet: examen, respuestas: r }); else alCambiar(examinarse(mundo, examen, r)); }} />}
      {practico && <Practico calle={callePractico(mundo, practico.carnet)} alCerrar={() => setPractico(null)} alTerminar={(n) => { setPractico(null); alCambiar(examinarse(mundo, practico.carnet, practico.respuestas, n)); }} />}
    </>
  );
}
