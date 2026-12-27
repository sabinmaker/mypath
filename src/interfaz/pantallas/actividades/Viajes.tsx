import { useState } from 'react';
import { CAMAROTES, cruceroPorId, CRUCEROS, type Camarote } from '../../../datos/cruceros';
import { CONTINENTES, PAISES, paisPorId } from '../../../datos/paises';
import { ALOJAMIENTOS, alojamientoPorId, CLASES, NOTAS, TRANSPORTES, type Clase, type Transporte } from '../../../datos/viajes';
import { edadDe, nombreCompleto, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { viajar } from '../../../sistemas';
import { conQuien } from '../../../sistemas/ocio';
import { enMoneda } from '../../../sistemas/textos';
import { EDAD_VIAJAR, energiaViaje, motivoNoClase, motivoNoTransporte, motivoNoViajar, paisesVisitados, planCrucero, presupuestoViaje, viajeros, type Compania, type PlanViaje } from '../../../sistemas/viajes';
import { Bandera } from '../../Bandera';
import { destinoPais } from '../../escenas/destino';
import { figura } from '../../escenas/Escenario';
import { Lugar } from '../../escenas/Lugar';
import { Postales } from '../../Postales';
import { Opciones } from '../../Opciones';
import { Gasto } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_ALOJAMIENTO, DE_TRANSPORTE } from '../../estampas/tablas';

export function Viajes({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void }) {
  const yo = protagonista(mundo), { viajes } = mundo.datos.ocio, visitados = paisesVisitados(mundo);
  const [paisId, setPais] = useState(yo.paisId), [con, setCon] = useState('solo'), [transporte, setTransporte] = useState<Transporte>('avion'), [clase, setClase] = useState<Clase>('economica'), [alojamiento, setAlojamiento] = useState('estandar'), [invito, setInvito] = useState(false);
  const [tipo, setTipo] = useState<'viaje' | 'crucero'>('viaje'), [ruta, setRuta] = useState(CRUCEROS[0]!.id), [camarote, setCamarote] = useState<Camarote>('interior'), mar = tipo === 'crucero', barco = cruceroPorId(ruta);
  const pareja = viajeros(mundo, 'pareja')[0], amigos = conQuien(mundo).filter((id) => id !== pareja && viajeros(mundo, { amigo: id }).length), grupo = viajeros(mundo, 'amigos'), parientes = viajeros(mundo, 'parientes');
  const compania: Compania = con === 'solo' || con === 'pareja' || con === 'familia' || con === 'parientes' || con === 'amigos' ? con : { amigo: con };
  const valida: Compania = compania === 'solo' || viajeros(mundo, compania).length ? compania : 'solo';
  const adultos = viajeros(mundo, valida).filter((id) => edadDe(mundo, persona(mundo, id)) >= 18 || !persona(mundo, id).progenitores.includes(yo.id));
  const paga = invito && adultos.length > 0 && { invita: adultos };
  const plan: PlanViaje = mar ? { ...planCrucero({ id: ruta, camarote }, valida), ...paga } : { paisId, con: valida, transporte, ...(transporte === 'avion' && { clase: motivoNoClase(mundo, paisId, clase) ? 'economica' as const : clase }), alojamiento, ...paga };
  const cuesta = presupuestoViaje(mundo, plan), motivo = motivoNoViajar(mundo, plan);
  return (
    <>
      {!yo.fallecimiento && (edadDe(mundo, yo) < EDAD_VIAJAR ? <p className="tranquilo">Podrás organizar tus propios viajes a partir de los {EDAD_VIAJAR} años.</p> : (
        <section className="viajar">
          <h2>Organizar un viaje</h2>
          <Opciones nombre="Tipo de viaje" valor={tipo} opciones={[['viaje', 'A un país'], ['crucero', 'De crucero']]} alElegir={setTipo} />
          <Lugar clase="a-donde" lugar={mar ? 'crucero' : 'ciudad'} destino={mar ? undefined : destinoPais(paisId, mundo.anio)} gente={[yo.id, ...viajeros(mundo, valida)].slice(0, 4).map((id) => figura(mundo, id))} />
          <div className="formulario">
            {mar ? <div>
              <h3>Crucero</h3>
              <div className="fichas" role="group" aria-label="Crucero">{CRUCEROS.map((x) => <button key={x.id} aria-pressed={x.id === ruta} onClick={() => setRuta(x.id)}>{x.nombre}</button>)}</div>
              <p className="tranquilo escalas">{barco.dias} días, con paradas en {barco.paises.map((x) => paisPorId(x).nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')}.</p>
            </div> : <label className="campo"><span>País de destino<Bandera pais={paisId} /></span>
              <select value={paisId} onChange={(e) => setPais(e.target.value)}>
                {CONTINENTES.map((c) => <optgroup key={c} label={c}>{PAISES.filter((p) => p.continente === c).map((p) => <option key={p.id} value={p.id}>{p.nombre}{visitados.has(p.id) ? ' (ya has estado)' : p.id === yo.paisId ? ' (sin salir del país)' : ''}</option>)}</optgroup>)}
              </select>
            </label>}
            <label className="campo"><span>Compañía</span>
              <select value={valida === 'solo' ? 'solo' : con} onChange={(e) => setCon(e.target.value)}>
                <option value="solo">Por tu cuenta</option>
                {pareja && <option value="pareja">Con {persona(mundo, pareja).nombre}, tu pareja</option>}
                {viajeros(mundo, 'familia').length > 0 && <option value="familia">En familia, con tus hijos</option>}
                {parientes.length > viajeros(mundo, 'familia').length && parientes.length > 1 && <option value="parientes">Con toda tu familia ({parientes.map((x) => persona(mundo, x).nombre).join(', ')})</option>}
                {grupo.length > 0 && <option value="amigos">Con tus amistades ({grupo.map((x) => persona(mundo, x).nombre).join(', ')})</option>}
                {amigos.map((id) => <option key={id} value={id}>Con {nombreCompleto(persona(mundo, id))}</option>)}
              </select>
            </label>
            {adultos.length > 0 && <label className="casilla"><input type="checkbox" checked={invito} onChange={(e) => setInvito(e.target.checked)} />Invito yo</label>}
            {mar ? <div>
              <h3>Camarote</h3>
              <div className="camarotes" role="group" aria-label="Camarote">{(Object.keys(CAMAROTES) as Camarote[]).map((k) => <button key={k} aria-pressed={k === camarote} onClick={() => setCamarote(k)}><strong>{CAMAROTES[k].nombre}</strong><b>{enMoneda(mundo, presupuestoViaje(mundo, { ...plan, crucero: { id: ruta, camarote: k } }).total)}</b><small>{CAMAROTES[k].detalle}</small></button>)}</div>
            </div> : <><div role="group" aria-label="Transporte">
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
            </label></div></>}
          </div>
          <dl className="cuentas-breves">
            <div><dt>Duración</dt><dd>{cuesta.dias} días</dd></div>
            {!mar && <><div><dt>Transporte</dt><dd>{enMoneda(mundo, cuesta.transporte)}</dd></div>
            <div><dt>Alojamiento</dt><dd>{enMoneda(mundo, cuesta.alojamiento)}</dd></div></>}
            <div><dt>{adultos.length > 0 && !invito ? 'Tu parte' : 'En total'}</dt><dd>{enMoneda(mundo, cuesta.total)}</dd></div>
          </dl>
          {motivo && <p className="impide">{motivo}.</p>}
          <button className="boton principal" disabled={!!motivo} onClick={() => alCambiar(viajar(mundo, plan))}>{mar ? 'Embarcar' : 'Viajar'} <Gasto mundo={mundo} energia={energiaViaje(mundo, plan)} /></button>
        </section>
      ))}
      {viajes.length > 0 && (
        <section>
          <h2>{visitados.size === 1 ? 'Tus viajes' : `Tus viajes por ${visitados.size} países`}</h2>
          <Postales mundo={mundo} />
          <ul className="listado">
            {viajes.slice(-12).reverse().map((v, i) => (
              <li key={i}><span><strong>{v.lugar}{!v.crucero && <Bandera pais={v.paisId} />}</strong><small>{v.crucero ? `${v.dias} días, ${CAMAROTES[v.crucero.camarote].nombre.toLowerCase()}` : [v.lugar !== paisPorId(v.paisId).nombre && paisPorId(v.paisId).nombre, v.dias && `${v.dias} días`, v.alojamiento && alojamientoPorId(v.alojamiento).nombre.toLowerCase()].filter(Boolean).join(', ')}</small></span><span className="cifra"><b>{v.anio}</b>{v.nota && <small>{NOTAS[v.nota]}</small>}</span></li>
            ))}
          </ul>
          {viajes.length > 12 && <p className="nota">Y {viajes.length - 12} más, de años anteriores.</p>}
        </section>
      )}
    </>
  );
}
