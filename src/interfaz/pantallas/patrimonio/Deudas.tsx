import { useState } from 'react';
import { PLAZOS_PRESTAMO } from '../../../datos/precios';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import { amortizarPrestamo, cancelarPrestamo, declararseEnQuiebra, moverDinero, pedirPrestamo } from '../../../sistemas';
import { cuotaDe, deudaTotal, importesPrestamo, interesPrestamo, motivoNoPrestamo, motivoNoQuiebra, puedePedir } from '../../../sistemas/dinero';
import { motivoNoDinero, paraDinero } from '../../../sistemas/propuestas';
import { enMoneda } from '../../../sistemas/textos';
import { etiqueta } from '../../../sistemas/vinculos';
import { describirCasa } from '../../../sistemas/viviendas';
import { Dialogo } from '../../Dialogo';
import { Medidor, palabra } from '../../Medidor';
import { Opciones } from '../../Opciones';
import { CampoDinero, Datos, porcentaje, type PropsPatrimonio } from './piezas';

const interes = (n: number) => porcentaje(n).replace('+', '');

function Pedir({ mundo, alCambiar }: PropsPatrimonio) {
  const [importe, setImporte] = useState(importesPrestamo(mundo)[0]!), [plazo, setPlazo] = useState(5);
  const motivo = motivoNoPrestamo(mundo, importe, plazo), tipo = interesPrestamo(mundo), cuota = cuotaDe(importe, plazo, tipo);
  return (
    <section>
      <h2>Pedir un préstamo</h2>
      {puedePedir(mundo) ? <p className="tranquilo">{puedePedir(mundo)}.</p> : (
        <div className="formulario">
          <CampoDinero texto="Cuánto necesitas" valor={importe} alCambiar={setImporte} />
          <div className="fichas">{importesPrestamo(mundo).map((n) => <button key={n} aria-pressed={n === importe} onClick={() => setImporte(n)}>{enMoneda(mundo, n)}</button>)}</div>
          <div><h3>En cuánto tiempo</h3><Opciones nombre="Plazo" valor={String(plazo)} opciones={PLAZOS_PRESTAMO.map((n) => [String(n), `${n} años`])} alElegir={(n) => setPlazo(Number(n))} /></div>
          {importe > 0 && <Datos datos={[['Interés', interes(tipo)], ['Pagarías', `${enMoneda(mundo, cuota)} al año`], ['En total devolverías', enMoneda(mundo, cuota * plazo)]]} />}
          {motivo && <p className="impide">{motivo}.</p>}
          <button className="boton principal" disabled={!!motivo} onClick={() => alCambiar(pedirPrestamo(mundo, importe, plazo))}>Pedir {enMoneda(mundo, importe)}</button>
        </div>
      )}
    </section>
  );
}

const TRATOS = { dar: 'Dar', prestar: 'Prestar', pedir: 'Pedir' } as const;
function EntreConocidos({ mundo, alCambiar }: PropsPatrimonio) {
  const gente = paraDinero(mundo), [que, setQue] = useState<keyof typeof TRATOS>('dar'), [elegida, setId] = useState(''), [importe, setImporte] = useState(0);
  const id = gente.includes(elegida) ? elegida : gente[0];
  const { enCurso } = mundo.datos.propuestas, deben = enCurso.filter((x) => x.tipo === 'dinero' && mundo.personas[x.personaId]);
  if (!id) return null;
  const motivo = motivoNoDinero(mundo, que, id, importe);
  return (
    <section>
      <h2>Entre conocidos</h2>
      {deben.length > 0 && <ul className="huellas">{deben.map((x) => <li key={x.personaId}>{persona(mundo, x.personaId).nombre} te debe {enMoneda(mundo, x.importe)}</li>)}</ul>}
      <div className="formulario">
        <Opciones nombre="Dar, prestar o pedir dinero" valor={que} opciones={Object.entries(TRATOS) as [keyof typeof TRATOS, string][]} alElegir={setQue} />
        <label className="campo"><span>{que === 'pedir' ? 'A quién se lo pides' : 'Para quién es'}</span><select value={id} onChange={(e) => setId(e.target.value)}>{gente.map((x) => <option key={x} value={x}>{persona(mundo, x).nombre}, tu {etiqueta(mundo, x)}</option>)}</select></label>
        <CampoDinero texto="Cuánto" valor={importe} alCambiar={setImporte} />
        <p className="tranquilo">{que === 'dar' ? 'Es un regalo: no te lo devolverá.' : que === 'prestar' ? 'Lo normal es que te lo devuelva en unos años. Lo normal.' : 'Hay quien te lo da y hay quien te lo presta: lo decide esa persona. Tus padres casi nunca lo cuentan como deuda.'}</p>
        {motivo && importe > 0 && <p className="impide">{motivo}.</p>}
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(moverDinero(mundo, que, id, importe)); setImporte(0); }}>{TRATOS[que]} {importe > 0 && enMoneda(mundo, importe)}</button>
      </div>
    </section>
  );
}

/** Que un juez cancele lo que no puedes pagar. */
function Quiebra({ mundo, alCambiar }: PropsPatrimonio) {
  const [abierto, setAbierto] = useState(false), no = motivoNoQuiebra(mundo);
  return (
    <section>
      <h2>Declararte en quiebra</h2>
      <p className="tranquilo">Se vende lo que tengas, un juez cancela el resto y empiezas de cero.</p>
      {no && <p className="impide">{no}.</p>}
      <div className="acciones"><button className="boton delicado" disabled={!!no} onClick={() => setAbierto(true)}>Declararte en quiebra</button></div>
      {abierto && <Dialogo titulo="¿Declararte en quiebra?" alCerrar={() => setAbierto(false)}>
        <p>Perderás tus ahorros, tus inversiones, tus vehículos y, si no alcanza, tu casa. Los bancos no te prestarán en años. A cambio, dejarás de deber dinero.</p>
        <div className="acciones"><button className="boton principal" onClick={() => { setAbierto(false); alCambiar(declararseEnQuiebra(mundo)); }}>Empezar de cero</button><button className="boton suave" onClick={() => setAbierto(false)}>Cancelar</button></div>
      </Dialogo>}
    </section>
  );
}

export function Deudas(props: PropsPatrimonio) {
  const { mundo, alCambiar } = props, yo = protagonista(mundo), { prestamos, efectivo, credito } = mundo.datos.dinero, viva = !yo.fallecimiento, casas = mundo.datos.viviendas.tuyas.filter((v) => v.hipoteca), total = deudaTotal(mundo);
  if (edadDe(mundo, yo) < 18) return <section><h2>Préstamos</h2><p className="tranquilo">Podrás pedir y prestar dinero a los 18 años.</p></section>;
  return (
    <>
      <section>
        <h2>{total ? 'Lo que debes' : 'No debes nada'}</h2>
        {total > 0 && <p className="dinero">{enMoneda(mundo, total)}</p>}
        <Medidor nombre="Tu historial de pagos" valor={credito} texto={palabra(credito, ['Excelente', 'Bueno', 'Regular', 'Malo'])} />
        <ul className="listado">
          {casas.map((v) => <li key={`h${v.id}`}><span><strong>Hipoteca</strong><small>{describirCasa(v)}. {enMoneda(mundo, v.hipoteca!.cuota)} al año, al {interes(v.hipoteca!.interes)}. Se cancela en «Actividades», en «Tu casa».</small></span><span className="cifra"><b>{enMoneda(mundo, v.hipoteca!.pendiente)}</b></span></li>)}
          {prestamos.map((p) => {
            const parte = Math.round(p.pendiente * 0.25);
            return (
              <li key={p.id}>
                <span><strong>{p.a ? `Le debes a ${p.a}` : p.vehiculo !== undefined ? 'Vehículo a plazos' : 'Préstamo'}</strong><small>{enMoneda(mundo, p.cuota)} al año{p.interes ? `, al ${interes(p.interes)}` : ', sin intereses'}. Eran {enMoneda(mundo, p.inicial)}.</small>{!!p.retraso && <small className="falta">{p.retraso === 1 ? 'No pudiste pagar la última cuota. Si vuelve a pasar, te pueden embargar.' : 'Lo ha reclamado un juez.'}</small>}</span>
                <span className="cifra"><b>{enMoneda(mundo, p.pendiente)}</b></span>
                {viva && <span className="opciones">
                  <button className="boton" disabled={efectivo < parte} onClick={() => alCambiar(amortizarPrestamo(mundo, p.id, parte))}>Adelantar {enMoneda(mundo, parte)}</button>
                  <button className="boton suave" disabled={efectivo < p.pendiente} onClick={() => alCambiar(cancelarPrestamo(mundo, p.id))}>Pagarlo entero</button>
                </span>}
              </li>
            );
          })}
        </ul>
      </section>
      {viva && <Pedir {...props} />}
      {viva && <EntreConocidos {...props} />}
      {viva && total > 0 && <Quiebra {...props} />}
    </>
  );
}
