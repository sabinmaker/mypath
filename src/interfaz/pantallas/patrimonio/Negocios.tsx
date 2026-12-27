import { Minus, Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NOMBRE_ATRIBUTO } from '../../../datos/caracter';
import { negocioPorId, NEGOCIOS, REPARTOS, SECTORES_NEGOCIO, type Reparto, type SectorNegocio } from '../../../datos/negocios';
import { ciudadPorId, PAISES } from '../../../datos/paises';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import {
  abrirNegocio, agrupar, ajustarNegocio, amortizarEmpresa, ampliarNegocio, aportarNegocio, cederParte, cerrarNegocio, comprarEmpresa, comprarParteSocio, crearGrupo, dirigirNegocio, prestamoEmpresa, reducirNegocio, traspasarCaja, venderNegocio,
} from '../../../sistemas';
import {
  alCerrar as quedaAlCerrar, atencion, aTuCargo, ciudadesDe, costeAmpliar, costeDespido, costeEmpleado, cuentasEmpresa, cuentasGrupo, interesEmpresa, mandas, motivoNoAbrir, motivoNoAmpliar, motivoNoAportar, motivoNoCeder, motivoNoComprarEmpresa, motivoNoDirigir, motivoNoPrestarle, motivoNoRecomprar, motivoNoReducir,
  negocioEn, ofertaEmpresa, parteEmpresa, posiblesSocios, precioParte, sueldoDirector, topeEmpresa, valorEmpresas, valorTuParte, type Director, type Empresa, type EnVenta,
  costeRefundar, motivoNoRefundar,
} from '../../../sistemas/empresas';
import { refundarNegocio } from '../../../sistemas';
import { enMoneda } from '../../../sistemas/textos';
import { etiqueta } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { GraficoAnual } from '../../GraficoSaldo';
import { Medidor, palabra } from '../../Medidor';
import { Opciones } from '../../Opciones';
import { CampoDinero, Datos, Fila, partePorCiento, porcentaje, propio, type PropsPatrimonio } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_NEGOCIO } from '../../estampas/tablas';
import { COCINAS, type Cocina } from '../../../datos/cocina';
import { Encargos, Equipo, Jugadas, Oferta } from './Empresa';
import { Anuncios, Calidad, Competencia, Local, Por, Precios as TusPrecios, Prevision } from './Gestion';
import { NORMAL, TAMANOS } from '../../../datos/gestion';

const capaz = (n: number) => palabra(n, ['Muy alta', 'Alta', 'Normal', 'Baja']).toLowerCase();
const comoEs = (d: Director) => `Gestión ${capaz(d.gestion)}, experiencia ${capaz(d.experiencia)}, fiabilidad ${capaz(d.fiabilidad)}`;
const situacion = (e: Empresa) => {
  const dos = e.historial.slice(-2), suma = dos.reduce((n, h) => n + h.beneficio, 0);
  return e.caja < 0 ? 'En apuros' : !dos.length ? 'Acaba de abrir' : dos.length === 2 && suma < 0 ? 'Pierde dinero' : dos.length === 2 && dos[1]!.ventas > dos[0]!.ventas * 1.08 ? 'Creciendo' : dos.at(-1)!.beneficio >= 0 ? 'Estable' : 'Un año malo';
};
const resultado = (mundo: Mundo, n: number) => `${n >= 0 ? 'Gana' : 'Pierde'} ${enMoneda(mundo, Math.abs(n))}`;
/** Una elección de ciudad: primero el país y luego la ciudad. */
function Lugar({ valor, alElegir }: { valor: string; alElegir: (ciudadId: string) => void }) {
  const { paisId } = ciudadPorId(valor), ciudades = ciudadesDe(paisId);
  return (
    <div className="dos">
      <label className="campo"><span>País</span><select value={paisId} onChange={(e) => alElegir(ciudadesDe(e.target.value)[0]!.id)}>{PAISES.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}</select></label>
      <label className="campo"><span>Ciudad</span><select value={valor} onChange={(e) => alElegir(e.target.value)}>{!ciudades.some((c) => c.id === valor) && <option value={valor}>{ciudadPorId(valor).nombre}</option>}{ciudades.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
    </div>
  );
}

function Abrir({ mundo, alCambiar, tipo, alCerrar }: PropsPatrimonio & { tipo: string; alCerrar: () => void }) {
  const yo = protagonista(mundo), { tuyas, pasadas, candidatos } = mundo.datos.empresas;
  const [ciudadId, setCiudad] = useState(yo.ciudadId), [director, setDirector] = useState(''), [partes, setPartes] = useState<Record<string, number>>({}), [extra, setExtra] = useState(0), [cocina, setCocina] = useState<Cocina>('mediterranea'), [tamano, setTamano] = useState<number>(NORMAL);
  const f = negocioEn(mundo, tipo, ciudadId, tamano), [nombre, setNombre] = useState(() => f.nombres.find((n) => ![...tuyas, ...pasadas].some((x) => x.nombre === n)) ?? f.nombres[0]!);
  const gente = posiblesSocios(mundo, tipo, 0.1, tamano).slice(0, 6), socios = Object.entries(partes).filter(([, p]) => p).map(([id, parte]) => ({ id, parte })), suya = socios.reduce((n, s) => n + s.parte, 0);
  const motivo = suya > 0.9 ? 'Tienes que quedarte al menos con el 10 %' : motivoNoAbrir(mundo, tipo, suya, { director: director !== '', ciudadId, extra, tamano });
  return (
    <Dialogo titulo={`Abrir: ${f.nombre.toLowerCase()}`} alCerrar={alCerrar}>
      <p>{f.detalle} Nadie sabe si habrá clientes hasta que abres: más de la mitad cierra antes de cinco años.{director === '' && atencion(mundo, aTuCargo(mundo).length + 1) < 0.8 ? ' Con lo que ya haces, solo podrás atenderlo a ratos.' : ''}</p>
      <div className="formulario">
        <label className="campo"><span>Nombre</span><input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} /></label>
        {tipo === 'restaurante' && <label className="campo"><span>Tipo de cocina</span><select value={cocina} onChange={(e) => setCocina(e.target.value as Cocina)}>{(Object.keys(COCINAS) as Cocina[]).map((c) => <option key={c} value={c}>{COCINAS[c].nombre}</option>)}</select><small>{COCINAS[cocina].detalle}. Luego eliges los platos de la carta.</small></label>}
        <div><h3>Tamaño del local</h3><Opciones nombre="Tamaño del local" valor={String(tamano)} opciones={TAMANOS.map((t, i) => [String(i), t.nombre])} alElegir={(t) => setTamano(Number(t))} /><p className="tranquilo">{TAMANOS[tamano]!.detalle}. {enMoneda(mundo, f.inversion)}, y luego podrás hacer obra.</p></div>
        <Lugar valor={ciudadId} alElegir={setCiudad} />
        <label className="campo"><span>Quién lo lleva</span>
          <select value={director} onChange={(e) => setDirector(e.target.value)}><option value="">Tú</option>{candidatos.map((d, i) => <option key={i} value={i}>{d.nombre}, {enMoneda(mundo, sueldoDirector(mundo, d, { tipo, ciudadId, locales: 1 }))} al año</option>)}</select>
          {director !== '' && <small>{comoEs(candidatos[Number(director)]!)}.{sueldoDirector(mundo, candidatos[Number(director)]!, { tipo, ciudadId, locales: 1 }) > f.mercado * 0.2 && ' Un negocio tan pequeño rara vez da para pagar a alguien que lo lleve.'}</small>}
        </label>
        {gente.length > 0 && <div><h3>Socios</h3>{gente.map((id) => (
          <label className="campo" key={id}><span>{persona(mundo, id).nombre}, tu {etiqueta(mundo, id)}</span>
            <select value={partes[id] ?? 0} onChange={(e) => setPartes({ ...partes, [id]: Number(e.target.value) })}><option value={0}>No entra</option>{[0.1, 0.15, 0.25, 0.4, 0.5].filter((p) => posiblesSocios(mundo, tipo, p, tamano).includes(id)).map((p) => <option key={p} value={p}>Pone el {partePorCiento(p)}: {enMoneda(mundo, f.inversion * p)}</option>)}</select>
          </label>
        ))}</div>}
        <CampoDinero texto="Dinero de más para empezar con holgura" valor={extra} alCambiar={setExtra} />
      </div>
      <Datos datos={[['Pones', enMoneda(mundo, f.inversion * (1 - suya) + extra)], ...(suya ? [['Será tuyo', partePorCiento(1 - suya)] as [string, string]] : []), ['Gastos fijos', `${enMoneda(mundo, f.fijos)} al año`], ...(director === '' ? [['Se nota tu', NOMBRE_ATRIBUTO[f.atributo].toLowerCase()] as [string, string]] : [])]} />
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(abrirNegocio(mundo, tipo, nombre, socios, { director: director === '' ? null : Number(director), ciudadId, extra, tamano, ...(tipo === 'restaurante' && { cocina }) })); alCerrar(); }}>Abrir el negocio</button>
        <button className="boton suave" onClick={alCerrar}>Volver</button>
      </div>
    </Dialogo>
  );
}

type Ventana = 'vender' | 'cerrar' | 'director' | 'ampliar' | 'ceder' | 'prestamo' | 'aportar' | 'traspasar';

function Acciones({ mundo, alCambiar, e, ventana, alCerrar }: PropsPatrimonio & { e: Empresa; ventana: Ventana; alCerrar: () => void }) {
  const { candidatos, tuyas } = mundo.datos.empresas, hermanas = tuyas.filter((x) => x !== e && x.grupo !== null && x.grupo === e.grupo && !x.socios.length);
  const [ciudadId, setCiudad] = useState(e.ciudadId), [importe, setImporte] = useState(ventana === 'prestamo' ? topeEmpresa(mundo, e) : 0), [parte, setParte] = useState(0.1), [otra, setOtra] = useState(hermanas[0]?.id ?? 0);
  const vender = ofertaEmpresa(mundo, e), cerrar = quedaAlCerrar(mundo, e), mia = parteEmpresa(e), hacer = (nuevo: Mundo) => { alCambiar(nuevo); alCerrar(); };
  const marco = (titulo: string, cuerpo: ReactNode, boton?: { texto: string; motivo: string | null; al: () => Mundo }) => (
    <Dialogo titulo={titulo} alCerrar={alCerrar}>
      {cuerpo}
      {boton?.motivo && <p className="impide">{boton.motivo}.</p>}
      <div className="acciones">
        {boton && <button className="boton principal" disabled={!!boton.motivo} onClick={() => hacer(boton.al())}>{boton.texto}</button>}
        <button className="boton suave" onClick={alCerrar}>Volver</button>
      </div>
    </Dialogo>
  );
  switch (ventana) {
    case 'vender': {
      const entera = !e.socios.length || mandas(e), cobra = entera ? vender * 0.97 * mia : precioParte(mundo, e, mia);
      return marco(entera ? `¿Vender ${e.nombre}?` : `¿Vender tu parte de ${e.nombre}?`, <p>{entera ? `Te ofrecen ${enMoneda(mundo, vender)} por la empresa entera.` : 'La empresa seguirá sin ti.'} Te llevarías {enMoneda(mundo, cobra)}. No hay vuelta atrás.</p>, { texto: entera ? 'Vender la empresa' : 'Vender tu parte', motivo: null, al: () => venderNegocio(mundo, e.id) });
    }
    case 'cerrar': return marco(`¿Cerrar ${e.nombre}?`, <p>{cerrar >= 0 ? `Vendiendo las máquinas y pagando lo que se debe quedarían ${enMoneda(mundo, cerrar)}.` : `Al cerrar quedarían ${enMoneda(mundo, -cerrar)} de deudas.`} Tu parte {cerrar < 0 ? 'a pagar ' : ''}son {enMoneda(mundo, Math.abs(cerrar * mia))}. No hay vuelta atrás.</p>, { texto: 'Cerrar el negocio', motivo: null, al: () => cerrarNegocio(mundo, e.id) });
    case 'director': return marco(e.director ? 'Cambiar de director' : 'Nombrar un director', (
      <>
        <p>Un buen director cobra más y suele ganarlo de sobra. Con uno malo, mejor llevarlo tú.{e.director && ` Despedir a ${e.director.nombre} cuesta ${enMoneda(mundo, e.director.sueldo * 0.25)}.`}</p>
        <ul className="listado">
          {candidatos.map((d, i) => <Fila key={i} titulo={d.nombre} detalle={`${mundo.anio - d.nacido} años. ${comoEs(d)}.`} precio={enMoneda(mundo, sueldoDirector(mundo, d, e))} bajo="al año" boton="Contratar" etiqueta={`Contratar a ${d.nombre}`} motivo={motivoNoDirigir(mundo, e)} alPulsar={() => hacer(dirigirNegocio(mundo, e.id, i))} />)}
          {e.director && <Fila titulo="Llevarla tú" detalle="Te quitará energía y tiempo, pero no cobra nadie." boton="Llevarla" motivo={motivoNoDirigir(mundo, e, true)} alPulsar={() => hacer(dirigirNegocio(mundo, e.id, null))} />}
        </ul>
      </>
    ));
    case 'ampliar': return marco(`Ampliar ${e.nombre}`, <><p>Otro local, aquí o en otro sitio. Se paga con el dinero de la empresa: tiene {enMoneda(mundo, e.caja)}.</p><Lugar valor={ciudadId} alElegir={setCiudad} /><Datos datos={[['Cuesta', enMoneda(mundo, costeAmpliar(mundo, e, ciudadId))]]} /></>, { texto: 'Abrir otro local', motivo: motivoNoAmpliar(mundo, e, ciudadId), al: () => ampliarNegocio(mundo, e.id, ciudadId) });
    case 'ceder': return marco('Vender una parte', <><p>Un inversor te compra una parte. El dinero es para ti, no para la empresa.</p><div className="fichas">{[0.1, 0.2, 0.25, 0.4].filter((p) => p < mia).map((p) => <button key={p} aria-pressed={p === parte} onClick={() => setParte(p)}>{partePorCiento(p)}</button>)}</div><Datos datos={[['Cobrarías', enMoneda(mundo, precioParte(mundo, e, parte))], ['Te quedaría', partePorCiento(mia - parte)]]} />{mia - parte < 0.5 && <p className="tranquilo antes">Con menos de la mitad dejas de decidir tú.</p>}</>, { texto: 'Vender esa parte', motivo: motivoNoCeder(mundo, e, parte), al: () => cederParte(mundo, e.id, parte) });
    case 'prestamo': return marco('Préstamo para la empresa', <><p>Lo devuelve la empresa, no tú: siete años al {porcentaje(interesEmpresa(mundo)).replace('+', '')}. Como mucho le prestan {enMoneda(mundo, topeEmpresa(mundo, e))}.</p><CampoDinero texto="Cuánto pide" valor={importe} alCambiar={setImporte} /></>, { texto: 'Pedirlo', motivo: motivoNoPrestarle(mundo, e, importe), al: () => prestamoEmpresa(mundo, e.id, importe) });
    case 'aportar': return marco('Poner dinero tuyo', <><p>Pasa de tu cuenta a la de la empresa. Tienes {enMoneda(mundo, mundo.datos.dinero.efectivo)}.</p><CampoDinero texto="Cuánto pones" valor={importe} alCambiar={setImporte} /></>, { texto: 'Ponerlo', motivo: motivoNoAportar(mundo, importe, e), al: () => aportarNegocio(mundo, e.id, importe) });
    case 'traspasar': return marco('Mover dinero dentro del grupo', <><p>{e.nombre} tiene {enMoneda(mundo, e.caja)}.</p><label className="campo"><span>A qué empresa</span><select value={otra} onChange={(x) => setOtra(Number(x.target.value))}>{hermanas.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label><CampoDinero texto="Cuánto" valor={importe} alCambiar={setImporte} /></>, { texto: 'Moverlo', motivo: !importe || importe > e.caja ? 'No tiene tanto en caja' : null, al: () => traspasarCaja(mundo, e.id, otra, importe) });
  }
}

function Negocio({ mundo, alCambiar, e }: PropsPatrimonio & { e: Empresa }) {
  const [ventana, setVentana] = useState<Ventana | null>(null);
  const f = negocioPorId(e.tipo), c = cuentasEmpresa(mundo, e), quieto = !!mundo.datos.sucesos.pendiente, viva = !protagonista(mundo).fallecimiento, manda = mandas(e), mia = parteEmpresa(e), { grupos, tuyas } = mundo.datos.empresas;
  const ajustar = (x: Parameters<typeof ajustarNegocio>[2]) => alCambiar(ajustarNegocio(mundo, e.id, x)), lleva = manda && !(e.director && e.delega);
  return (
    <div className="negocio">
      <p className="situacion">{f.nombre} en {ciudadPorId(e.ciudadId).nombre}, desde {e.desde}.{e.locales > 1 ? ` Son ${e.locales} locales${e.otras.length ? `, también en ${e.otras.map((o) => ciudadPorId(o.ciudadId).nombre).join(', ')}` : ''}.` : ''}{e.contrato ? ` Tiene un contrato grande hasta ${e.contrato.hasta}.` : ''}</p>
      <Por mundo={mundo} e={e} />
      <div className="dos antes">
        <div>
          <Medidor nombre="Reputación" valor={e.fama} texto={palabra(e.fama, ['Excelente', 'Buena', 'Regular', 'Mala'])} />
          <Datos datos={[['La empresa vale', enMoneda(mundo, Math.max(0, ofertaEmpresa(mundo, e)))], ['Tuyo', `${partePorCiento(mia)}, ${enMoneda(mundo, valorTuParte(mundo, e))}`], ['En su caja', enMoneda(mundo, e.caja)], ...(e.deuda ? [['Debe', enMoneda(mundo, e.deuda.pendiente)] as [string, string]] : []), ['Te llegó el último año', enMoneda(mundo, e.cobrado)], ['Empezó con', enMoneda(mundo, e.capital)], ['Local', TAMANOS[e.tamano ?? NORMAL]!.nombre], ['Competencia', palabra(e.rivales, ['Muchísima', 'Mucha', 'Normal', 'Poca'])], ['La dirige', e.director ? `${e.director.nombre}, por ${enMoneda(mundo, e.director.sueldo)}` : 'Tú']]} />
          {e.director && <p className="tranquilo">{comoEs(e.director)}.</p>}
        </div>
        <table className="cuentas">
          <caption>Un año corriente de la empresa</caption>
          <tbody>
            <tr className="entra"><th scope="row">Ventas</th><td>{enMoneda(mundo, c.ventas)}</td></tr>
            {([['Género y materiales', c.genero], ['Empleados', c.sueldos], ['Dirección', c.direccion], ['Local y gastos fijos', c.fijos], ['Publicidad', c.publicidad], ['Intereses', c.intereses]] as [string, number][]).filter(([, n]) => n).map(([t, n]) => <tr key={t}><th scope="row">{t}</th><td>{enMoneda(mundo, -n)}</td></tr>)}
          </tbody>
          <tfoot><tr><th scope="row">{c.beneficio >= 0 ? 'Beneficio' : 'Pérdida'}</th><td>{enMoneda(mundo, c.beneficio)}</td></tr></tfoot>
        </table>
      </div>
      {e.historial.length > 2 && <GraficoAnual puntos={e.historial.map((h) => ({ anio: h.anio, valor: h.beneficio }))} nombre={`Resultados de ${e.nombre}`} cuenta={(p) => ({ antes: p.valor >= 0 ? `En ${p.anio} ganó` : `En ${p.anio} perdió`, valor: enMoneda(mundo, Math.abs(p.valor)) })} />}
      {viva && e.socios.length > 0 && (
        <><h3 className="antes">Socios</h3><ul className="listado">{e.socios.map((s, i) => <Fila key={i} titulo={s.nombre} detalle={s.id && mundo.personas[s.id] ? `Tu ${etiqueta(mundo, s.id)}` : 'Inversor'} precio={partePorCiento(s.parte)} boton={`Comprárselo por ${enMoneda(mundo, precioParte(mundo, e, s.parte, 1.12))}`} motivo={motivoNoRecomprar(mundo, e, i)} alPulsar={() => alCambiar(comprarParteSocio(mundo, e.id, i))} />)}</ul></>
      )}
      {viva && manda && (
        <div className="plegables">
          {lleva && <Prevision mundo={mundo} e={e} />}
          <Oferta mundo={mundo} alCambiar={alCambiar} e={e} />
          {lleva && <TusPrecios mundo={mundo} alCambiar={alCambiar} e={e} />}
          {lleva && <Calidad mundo={mundo} alCambiar={alCambiar} e={e} />}
          {lleva && <Anuncios mundo={mundo} alCambiar={alCambiar} e={e} />}
          <Local mundo={mundo} alCambiar={alCambiar} e={e} />
          <Competencia mundo={mundo} alCambiar={alCambiar} e={e} />
          <Equipo mundo={mundo} alCambiar={alCambiar} e={e} />
          <Jugadas mundo={mundo} alCambiar={alCambiar} e={e} />
          <Encargos mundo={mundo} alCambiar={alCambiar} e={e} />
        </div>
      )}
      {viva && (
        <div className="formulario">
          {!manda && <p className="tranquilo">Tienes menos de la mitad: deciden los demás socios. Tú cobras tu parte.</p>}
          {manda && e.director && <div><h3>Quién decide el día a día</h3><Opciones nombre="Quién decide" valor={e.delega ? 'director' : 'tu'} opciones={[['tu', 'Tú'], ['director', e.director.nombre]]} alElegir={(p) => !quieto && ajustar({ delega: p === 'director' })} /></div>}
          {lleva && <>
            <div><h3>Empleados</h3>
              <div className="contador">
                <button className="boton" aria-label="Despedir a alguien" disabled={quieto || !e.empleados} onClick={() => ajustar({ empleados: e.empleados - 1 })}><Minus aria-hidden size={18} /></button>
                <output aria-label="Empleados">{e.empleados}</output>
                <button className="boton" aria-label="Contratar a alguien" disabled={quieto} onClick={() => ajustar({ empleados: e.empleados + 1 })}><Plus aria-hidden size={18} /></button>
                <p className="tranquilo">{c.faltanManos ? 'Hay clientes a los que no se llega a atender.' : 'Se llega a todo.'} Cada persona cuesta {enMoneda(mundo, costeEmpleado(mundo, e))} al año; despedir, {enMoneda(mundo, costeDespido(mundo, e))}.</p>
              </div>
            </div>
          </>}
          {manda && <div><h3>Los beneficios</h3><Opciones nombre="Los beneficios" valor={e.reparto} opciones={(Object.keys(REPARTOS) as Reparto[]).map((p) => [p, REPARTOS[p].nombre])} alElegir={(p) => !quieto && ajustar({ reparto: p })} /></div>}
          {manda && grupos.length > 0 && <label className="campo"><span>Grupo</span><select value={e.grupo ?? ''} disabled={quieto} onChange={(x) => alCambiar(agrupar(mundo, e.id, x.target.value ? Number(x.target.value) : null))}><option value="">Ninguno</option>{grupos.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}</select></label>}
          <div className="opciones">
            {manda && <button className="boton" disabled={quieto} onClick={() => setVentana('ampliar')}>Ampliar<small>{propio(motivoNoAmpliar(mundo, e)) ?? enMoneda(mundo, costeAmpliar(mundo, e))}</small></button>}
            {manda && e.locales > 1 && <button className="boton" disabled={!!motivoNoReducir(mundo, e)} onClick={() => alCambiar(reducirNegocio(mundo, e.id))}>Cerrar un local</button>}
            {manda && <button className="boton" disabled={quieto} onClick={() => setVentana('director')}>{e.director ? 'Cambiar de director' : 'Nombrar un director'}</button>}
            {!e.socios.length && <button className="boton" disabled={quieto} onClick={() => setVentana('aportar')}>Poner dinero</button>}
            {manda && <button className="boton" disabled={quieto || topeEmpresa(mundo, e) < 100} onClick={() => setVentana('prestamo')}>Pedir un préstamo{topeEmpresa(mundo, e) < 100 && <small>Antes tiene que dar beneficios</small>}</button>}
            {manda && e.deuda && <button className="boton" disabled={quieto || e.caja < e.deuda.pendiente} onClick={() => alCambiar(amortizarEmpresa(mundo, e.id))}>Pagar su deuda</button>}
            {manda && !e.socios.length && tuyas.some((x) => x !== e && x.grupo !== null && x.grupo === e.grupo && !x.socios.length) && <button className="boton" disabled={quieto || e.caja <= 0} onClick={() => setVentana('traspasar')}>Mover dinero en el grupo</button>}
            {mia > 0.1 && <button className="boton" disabled={quieto} onClick={() => setVentana('ceder')}>Vender una parte</button>}
            <button className="boton suave" disabled={quieto} onClick={() => setVentana('vender')}>{manda ? 'Vender' : 'Vender tu parte'}</button>
            {manda && <button className="boton suave" disabled={quieto} onClick={() => setVentana('cerrar')}>Cerrar</button>}
          </div>
        </div>
      )}
      {ventana && <Acciones mundo={mundo} alCambiar={alCambiar} e={e} ventana={ventana} alCerrar={() => setVentana(null)} />}
    </div>
  );
}

function Grupos({ mundo, alCambiar }: PropsPatrimonio) {
  const [nombre, setNombre] = useState(''), { grupos, tuyas } = mundo.datos.empresas, quieto = !!mundo.datos.sucesos.pendiente || !!protagonista(mundo).fallecimiento;
  if (!grupos.length && tuyas.length < 2) return null;
  return (
    <section>
      <h2>Grupos de empresas</h2>
      {grupos.map((g) => { const c = cuentasGrupo(mundo, g.id); return (
        <div key={g.id} className="antes"><h3>{g.nombre}</h3>
          {c.empresas.length ? <><p className="tranquilo">{c.empresas.map((e) => e.nombre).join(', ')}.</p><Datos datos={[['Vale', enMoneda(mundo, c.valor)], ['Tuyo', enMoneda(mundo, c.tuyo)], ['Ventas del último año', enMoneda(mundo, c.ventas)], [c.beneficio >= 0 ? 'Beneficio' : 'Pérdida', enMoneda(mundo, Math.abs(c.beneficio))], ['Empleados', String(c.empleados)], ['En caja', enMoneda(mundo, c.caja)], ...(c.deuda ? [['Debe', enMoneda(mundo, c.deuda)] as [string, string]] : [])]} /></> : <p className="tranquilo">Todavía no tiene empresas. Se añaden desde cada una.</p>}
        </div>
      ); })}
      <form className="formulario" onSubmit={(x) => { x.preventDefault(); alCambiar(crearGrupo(mundo, nombre)); setNombre(''); }}>
        <p className="tranquilo">Un grupo reúne varias empresas: comparten gastos y puedes ver sus cuentas juntas.</p>
        <label className="campo"><span>Nombre del grupo</span><input value={nombre} maxLength={30} onChange={(x) => setNombre(x.target.value)} /></label>
        <button className="boton" disabled={quieto || !nombre.trim()}>Crear el grupo</button>
      </form>
    </section>
  );
}

function Comprar({ mundo, alCambiar, oferta: o, alCerrar }: PropsPatrimonio & { oferta: EnVenta; alCerrar: () => void }) {
  const motivo = motivoNoComprarEmpresa(mundo, o), { e } = o;
  return (
    <Dialogo titulo={e.nombre} alCerrar={alCerrar}>
      <p>{negocioPorId(e.tipo).detalle} {o.parte < 1 ? `Se vende el ${partePorCiento(o.parte)}; el resto seguirá siendo de ${e.socios.map((s) => s.nombre).join(', ')}.` : 'Se vende entera, con su gente y su director.'}</p>
      <Datos datos={[['Precio', enMoneda(mundo, o.precio)], ['Dónde', ciudadPorId(e.ciudadId).nombre], ['Locales y empleados', `${e.locales} y ${e.empleados}`], ['Reputación', palabra(e.fama, ['Excelente', 'Buena', 'Regular', 'Mala'])], ...(e.deuda ? [['Debe', enMoneda(mundo, e.deuda.pendiente)] as [string, string]] : []), ...e.historial.map((h) => [`En ${h.anio}`, resultado(mundo, h.beneficio).replace('Gana', 'Ganó').replace('Pierde', 'Perdió')] as [string, string])]} />
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(comprarEmpresa(mundo, o.id)); alCerrar(); }}>{o.parte < 1 ? 'Comprar esa parte' : 'Comprar la empresa'}</button>
        <button className="boton suave" onClick={alCerrar}>Volver</button>
      </div>
    </Dialogo>
  );
}

const FINALES = { venta: 'vendido', cierre: 'cerrado', quiebra: 'en quiebra' };

export function Negocios({ mundo, alCambiar }: PropsPatrimonio) {
  const { tuyas, pasadas, venta } = mundo.datos.empresas, yo = protagonista(mundo), viva = !yo.fallecimiento, mayor = edadDe(mundo, yo) >= 18;
  const [tipo, setTipo] = useState<string | null>(null), [compra, setCompra] = useState<number | null>(null), [abierta, setAbierta] = useState<number | null>(tuyas.length === 1 ? tuyas[0]!.id : null);
  const [lista, setLista] = useState(!tuyas.length), [sector, setSector] = useState<SectorNegocio | ''>('');
  const ultimo = tuyas.reduce((n, e) => n + (e.historial.at(-1)?.beneficio ?? 0), 0), oferta = venta.find((x) => x.id === compra);
  return (
    <>
      {tuyas.length > 0 && (
        <section>
          <h2>{tuyas.length === 1 ? 'Tu empresa' : `Tus ${tuyas.length} empresas`}</h2>
          <p className="dinero">{enMoneda(mundo, valorEmpresas(mundo))}</p>
          <p className="situacion">Es lo que vale tu parte. {ultimo >= 0 ? 'Ganaron' : 'Perdieron'} {enMoneda(mundo, Math.abs(ultimo))} el último año, y a ti te llegaron {enMoneda(mundo, tuyas.reduce((n, e) => n + e.cobrado, 0))}.</p>
          <ul className="empresas">
            {tuyas.map((e) => (
              <li key={e.id}>
                <button aria-expanded={abierta === e.id} onClick={() => setAbierta(abierta === e.id ? null : e.id)}><Estampa de={DE_NEGOCIO[e.tipo]!} /><strong>{e.nombre}</strong><small>{SECTORES_NEGOCIO[negocioPorId(e.tipo).sector]}. {situacion(e)}{parteEmpresa(e) < 1 ? `. Tuyo, el ${partePorCiento(parteEmpresa(e))}` : ''}</small><b>{e.historial.length ? resultado(mundo, e.historial.at(-1)!.beneficio) : 'Primer año'}</b></button>
                {abierta === e.id && <Negocio mundo={mundo} alCambiar={alCambiar} e={e} />}
              </li>
            ))}
          </ul>
        </section>
      )}
      <Grupos mundo={mundo} alCambiar={alCambiar} />
      {viva && (
        <section>
          <h2>{tuyas.length ? 'Abrir otro negocio' : 'Montar tu propio negocio'}</h2>
          {!mayor ? <p className="tranquilo">Podrás abrir un negocio a los 18 años.</p> : !lista ? <button className="boton" onClick={() => setLista(true)}>Ver los negocios</button> : (
            <>
              <p className="tranquilo">Si lo llevas tú, te quitará energía cada año. Si pones a alguien al frente, te costará su sueldo.</p>
              <label className="campo antes"><span>Sector</span><select value={sector} onChange={(e) => setSector(e.target.value as SectorNegocio | '')}><option value="">Todos</option>{Object.entries(SECTORES_NEGOCIO).map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></label>
              <ul className="listado">
                {NEGOCIOS.filter((n) => !sector || n.sector === sector).map((n) => negocioEn(mundo, n.id)).sort((a, b) => a.inversion - b.inversion).map((n) => (
                  <Fila key={n.id} dibujo={<Estampa de={DE_NEGOCIO[n.id]!} />} titulo={n.nombre} detalle={n.detalle} precio={enMoneda(mundo, n.inversion)} bajo="para abrir" boton="Ver" etiqueta={`Ver ${n.nombre.toLowerCase()}`} alPulsar={() => setTipo(n.id)} />
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      {viva && mayor && venta.length > 0 && (
        <section>
          <h2>Empresas en venta</h2>
          <p className="tranquilo">Ya funcionan, para bien o para mal. Cada año salen otras.</p>
          <ul className="listado">{venta.map((o) => <Fila key={o.id} dibujo={<Estampa de={DE_NEGOCIO[o.e.tipo]!} />} titulo={o.e.nombre} detalle={`${negocioPorId(o.e.tipo).nombre} en ${ciudadPorId(o.e.ciudadId).nombre}. ${o.parte < 1 ? `Se vende el ${partePorCiento(o.parte)}` : 'Se vende entera'}. ${resultado(mundo, o.e.historial.at(-1)!.beneficio)} al año.`} precio={enMoneda(mundo, o.precio)} boton="Ver" etiqueta={`Ver la oferta de ${o.e.nombre}`} alPulsar={() => setCompra(o.id)} />)}</ul>
        </section>
      )}
      {pasadas.length > 0 && <section><h2>Los que tuviste</h2><ul className="listado">{pasadas.toReversed().map((p, i) => { const no = motivoNoRefundar(mundo, p.nombre), vuelve = viva && p.fin !== 'venta' && !/demasiado tiempo|recuperar/.test(no ?? ''); return (
        <li key={i} className="con-dibujo"><Estampa de={DE_NEGOCIO[p.tipo]!} /><span><strong>{p.nombre}</strong><small>{p.desde}–{p.hasta}, {FINALES[p.fin]}</small>{vuelve && no && <small className="falta">{no}</small>}</span><span className="cifra">{vuelve && <b>{enMoneda(mundo, costeRefundar(mundo, p.tipo))}</b>}</span>{vuelve && <button className="boton" disabled={!!no} onClick={() => alCambiar(refundarNegocio(mundo, p.nombre))} aria-label={`Empezar de cero: ${p.nombre}`}>Empezar de cero</button>}</li>
      ); })}</ul></section>}
      {tipo && <Abrir mundo={mundo} alCambiar={alCambiar} tipo={tipo} alCerrar={() => setTipo(null)} />}
      {oferta && <Comprar mundo={mundo} alCambiar={alCambiar} oferta={oferta} alCerrar={() => setCompra(null)} />}
    </>
  );
}
