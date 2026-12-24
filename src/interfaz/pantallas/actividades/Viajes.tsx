import { useState } from 'react';
import { CONTINENTES, PAISES, paisPorId } from '../../../datos/paises';
import { ALOJAMIENTOS, alojamientoPorId, CLASES, NOTAS, TRANSPORTES, type Clase, type Transporte } from '../../../datos/viajes';
import { edadDe, nombreCompleto, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { viajar } from '../../../sistemas';
import { conQuien } from '../../../sistemas/ocio';
import { enMoneda } from '../../../sistemas/textos';
import { EDAD_VIAJAR, energiaViaje, motivoNoClase, motivoNoTransporte, motivoNoViajar, paisesVisitados, presupuestoViaje, viajeros, type Compania, type PlanViaje } from '../../../sistemas/viajes';
import { Bandera } from '../../Bandera';
import { MapaMundo } from '../../MapaMundo';
import { Gasto } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_ALOJAMIENTO, DE_TRANSPORTE } from '../../estampas/tablas';

export function Viajes({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void }) {
  const yo = protagonista(mundo), { viajes } = mundo.datos.ocio, visitados = paisesVisitados(mundo);
  const [paisId, setPais] = useState(yo.paisId), [con, setCon] = useState('solo'), [transporte, setTransporte] = useState<Transporte>('avion'), [clase, setClase] = useState<Clase>('economica'), [alojamiento, setAlojamiento] = useState('estandar');
  const pareja = viajeros(mundo, 'pareja')[0], amigos = conQuien(mundo).filter((id) => id !== pareja && viajeros(mundo, { amigo: id }).length), grupo = viajeros(mundo, 'amigos');
  const compania: Compania = con === 'solo' || con === 'pareja' || con === 'familia' || con === 'amigos' ? con : { amigo: con };
  const valida: Compania = compania === 'solo' || viajeros(mundo, compania).length ? compania : 'solo';
  const plan: PlanViaje = { paisId, con: valida, transporte, ...(transporte === 'avion' && { clase: motivoNoClase(mundo, paisId, clase) ? 'economica' as const : clase }), alojamiento };
  const cuesta = presupuestoViaje(mundo, plan), motivo = motivoNoViajar(mundo, plan);
  return (
    <>
      {!yo.fallecimiento && (edadDe(mundo, yo) < EDAD_VIAJAR ? <p className="tranquilo">Podrás organizar tus propios viajes a partir de los {EDAD_VIAJAR} años.</p> : (
        <section className="viajar">
          <h2>Organizar un viaje</h2>
          <div className="formulario">
            <label className="campo"><span>País de destino<Bandera pais={paisId} /></span>
              <select value={paisId} onChange={(e) => setPais(e.target.value)}>
                {CONTINENTES.map((c) => <optgroup key={c} label={c}>{PAISES.filter((p) => p.continente === c).map((p) => <option key={p.id} value={p.id}>{p.nombre}{visitados.has(p.id) ? ' (ya has estado)' : p.id === yo.paisId ? ' (sin salir del país)' : ''}</option>)}</optgroup>)}
              </select>
            </label>
            <label className="campo"><span>Compañía</span>
              <select value={valida === 'solo' ? 'solo' : con} onChange={(e) => setCon(e.target.value)}>
                <option value="solo">Por tu cuenta</option>
                {pareja && <option value="pareja">Con {persona(mundo, pareja).nombre}, tu pareja</option>}
                {viajeros(mundo, 'familia').length > 0 && <option value="familia">En familia, con tus hijos</option>}
                {grupo.length > 0 && <option value="amigos">Con tus amistades ({grupo.map((x) => persona(mundo, x).nombre).join(', ')})</option>}
                {amigos.map((id) => <option key={id} value={id}>Con {nombreCompleto(persona(mundo, id))}</option>)}
              </select>
            </label>
            <div role="group" aria-label="Transporte">
              <h3>Transporte</h3>
              <div className="fichas">{(Object.keys(TRANSPORTES) as Transporte[]).map((t) => <button key={t} aria-pressed={transporte === t} onClick={() => setTransporte(t)}><Estampa de={DE_TRANSPORTE[t]!} mini />{TRANSPORTES[t].nombre}</button>)}</div>
              {motivoNoTransporte(mundo, plan) && <small className="falta">{motivoNoTransporte(mundo, plan)}</small>}
            </div>
            {transporte === 'avion' && (
              <div role="group" aria-label="Clase del vuelo">
                <h3>Clase del vuelo</h3>
                <div className="fichas">{(Object.keys(CLASES) as Clase[]).map((c) => <button key={c} disabled={!!motivoNoClase(mundo, paisId, c)} aria-pressed={plan.clase === c} onClick={() => setClase(c)}>{CLASES[c].nombre}</button>)}</div>
              </div>
            )}
            <div className="campo-dibujo"><Estampa de={DE_ALOJAMIENTO[alojamiento]!} /><label className="campo"><span>Alojamiento</span>
              <select value={alojamiento} onChange={(e) => setAlojamiento(e.target.value)}>{ALOJAMIENTOS.map((a) => <option key={a.id} value={a.id}>{a.nombre}: {enMoneda(mundo, presupuestoViaje(mundo, { ...plan, alojamiento: a.id }).alojamiento)}</option>)}</select>
              <small>{alojamientoPorId(alojamiento).detalle}</small>
            </label></div>
          </div>
          <dl className="cuentas-breves">
            <div><dt>Duración</dt><dd>{cuesta.dias} días</dd></div>
            <div><dt>Transporte</dt><dd>{enMoneda(mundo, cuesta.transporte)}</dd></div>
            <div><dt>Alojamiento</dt><dd>{enMoneda(mundo, cuesta.alojamiento)}</dd></div>
            <div><dt>En total</dt><dd>{enMoneda(mundo, cuesta.total)}</dd></div>
          </dl>
          {motivo && <p className="impide">{motivo}.</p>}
          <button className="boton principal" disabled={!!motivo} onClick={() => alCambiar(viajar(mundo, plan))}>Viajar <Gasto mundo={mundo} energia={energiaViaje(mundo, plan)} /></button>
        </section>
      ))}
      <MapaMundo mundo={mundo} postales />
      {viajes.length > 0 && (
        <section>
          <h2>{visitados.size === 1 ? 'Tus viajes' : `Tus viajes por ${visitados.size} países`}</h2>
          <ul className="listado">
            {viajes.slice(-12).reverse().map((v, i) => (
              <li key={i}><span><strong>{v.lugar}<Bandera pais={v.paisId} /></strong><small>{[v.lugar !== paisPorId(v.paisId).nombre && paisPorId(v.paisId).nombre, v.dias && `${v.dias} días`, v.alojamiento && alojamientoPorId(v.alojamiento).nombre.toLowerCase()].filter(Boolean).join(', ')}</small></span><span className="cifra"><b>{v.anio}</b>{v.nota && <small>{NOTAS[v.nota]}</small>}</span></li>
            ))}
          </ul>
          {viajes.length > 12 && <p className="nota">Y {viajes.length - 12} más, de años anteriores.</p>}
        </section>
      )}
    </>
  );
}
