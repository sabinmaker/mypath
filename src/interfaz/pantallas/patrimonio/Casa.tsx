import { useState } from 'react';
import { ciudadPorId } from '../../../datos/paises';
import { NOMBRE_VIVIENDA, type TipoVivienda } from '../../../datos/precios';
import { ENTRADAS, GASTOS_VENTA, PLAZOS, REFORMAS, type Reforma } from '../../../datos/viviendas';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import { alquilarCasa, cancelarHipoteca, comprarCasa, comprarSinPreguntar, consultarCasa, mudarse, reformarCasa, usarCasa, venderCasa } from '../../../sistemas';
import { conviviente, costeMudanza, costeVivienda, motivoNoMudar, padresVivos } from '../../../sistemas/dinero';
import { conQuienConsultar } from '../../../sistemas/consulta';
import { aqui as enLugar } from '../../../sistemas/lugar';
import { enMoneda } from '../../../sistemas/textos';
import {
  alquilerCasa, alVenderCasa, antiguedad, costeCasa, costeEntrarDeAlquiler, costeReforma, describirCasa, ESTADO_ALQUILABLE, motivoNoAlquilar, motivoNoAMedias, motivoNoComprar, motivoNoReformar, motivoNoUsar, motivoNoVenderCasa, pisoAlquilado, presupuesto, tuParte, valorCasa, type OfertaCasa, type Vivienda,
} from '../../../sistemas/viviendas';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';
import { fachada } from '../../escenas/casas';
import { Dibujo } from '../../escenas/Escenario';
import { BULTO } from '../../escenas/realce';
import { Medidor } from '../../Medidor';
import { Datos, Fila, palabraEstado, porcentaje, propio, type PropsPatrimonio } from './piezas';

/** Cómo se ve por fuera. */
const Fachada = ({ de }: { de: Parameters<typeof fachada>[0] }) => <Dibujo clase="casa-dibujo" vista="0 0 320 200" corte="xMidYMax slice" s={fachada(de)} bulto={BULTO.casa} />;
type Trato = 'compra' | 'alquiler';
const TRATOS: [Trato, string][] = [['compra', 'Comprar'], ['alquiler', 'Vivir de alquiler']];

function Anuncio({ mundo, alCambiar, oferta, trato: primero, alCerrar }: PropsPatrimonio & { oferta: OfertaCasa; trato: Trato; alCerrar: () => void }) {
  const [trato, setTrato] = useState(primero), [entrada, setEntrada] = useState('0.2'), [plazo, setPlazo] = useState('25');
  const [uso, setUso] = useState<'hogar' | 'inversion'>('hogar'), [quien, setQuien] = useState<'solo' | 'medias'>('solo');
  const pareja = conviviente(mundo), aMedias = quien === 'medias', e = Number(entrada), renta = alquilerCasa(mundo, oferta), seAlquila = oferta.estado >= ESTADO_ALQUILABLE;
  const compra = { ofertaId: oferta.id, entrada: e, plazo: Number(plazo), uso, aMedias }, comprando = trato === 'compra';
  const p = presupuesto(mundo, oferta.precio, e, Number(plazo), aMedias), motivo = comprando ? motivoNoComprar(mundo, compra) : motivoNoAlquilar(mundo, oferta.id);
  const tuya = aMedias ? 'Tu parte de la ' : '', casados = comprando ? conQuienConsultar(mundo) : null;
  const cierra = (m: typeof mundo) => { alCambiar(m); alCerrar(); };
  return (
    <Dialogo titulo={describirCasa(oferta)} alCerrar={alCerrar}>
      <Fachada de={oferta} />
      <p>{palabraEstado(oferta.estado)}. {antiguedad(mundo, oferta)}. {seAlquila ? 'Puedes comprarla o vivir en ella de alquiler.' : 'Solo se vende: así como está, nadie puede alquilarla.'}</p>
      {seAlquila && <div className="grandes"><Opciones nombre="Comprar o alquilar" valor={trato} opciones={TRATOS} alElegir={setTrato} /></div>}
      {comprando ? (
        <>
          <div className="formulario">
            <div><h3>Entrada</h3><Opciones nombre="Entrada" valor={entrada} opciones={ENTRADAS.map((x) => [String(x), x === 1 ? 'Todo' : `${x * 100} %`])} alElegir={setEntrada} /></div>
            {e < 1 && <div><h3>Años de hipoteca</h3><Opciones nombre="Años de hipoteca" valor={plazo} opciones={PLAZOS.map((x) => [String(x), String(x)])} alElegir={setPlazo} /></div>}
            <div><h3>Cuando sea tuya</h3><Opciones nombre="Cuando sea tuya" valor={uso} opciones={[['hogar', 'Me mudo a ella'], ['inversion', 'Sigo donde vivo']]} alElegir={setUso} />{uso === 'inversion' && <p className="tranquilo">Podrás alquilársela a otros por unos {enMoneda(mundo, renta / 12)} al mes, venderla o mudarte más adelante.</p>}</div>
            {pareja && <div><h3>Quién compra</h3><Opciones nombre="Quién compra" valor={quien} opciones={[['solo', 'Solo tú'], ['medias', `A medias con ${persona(mundo, pareja).nombre}`]]} alElegir={setQuien} />{!aMedias && motivoNoAMedias(mundo, oferta.precio, e) && <p className="tranquilo">{motivoNoAMedias(mundo, oferta.precio, e)}.</p>}</div>}
          </div>
          <h3>Tu presupuesto</h3>
          <Datos datos={[
            ['Precio de la casa', enMoneda(mundo, oferta.precio)],
            [`${tuya}${tuya ? 'entrada' : 'Entrada'}`, enMoneda(mundo, p.entrada)], ['Agencia y notaría', enMoneda(mundo, p.gastos)], ['Pagas al firmar', <b key="f">{enMoneda(mundo, p.alFirmar)}</b>],
            ...(p.cuota ? [
              [`${tuya}${tuya ? 'cuota' : 'Cuota'}`, `${enMoneda(mundo, p.cuota / 12)} al mes durante ${plazo} años`],
              [`Intereses, al ${porcentaje(mundo.datos.mercado.interes).slice(1)}`, enMoneda(mundo, p.intereses)],
            ] as [string, string][] : []),
          ]} />
          <p className="total"><span>{aMedias ? 'Precio final, tu mitad' : 'Precio final'}</span><b>{enMoneda(mundo, p.total)}</b></p>
          <p className="tranquilo">Aparte, mantenerla cuesta unos {enMoneda(mundo, costeCasa(mundo, oferta))} al año.</p>
        </>
      ) : (
        <>
          <Datos datos={[['Alquiler', `${enMoneda(mundo, renta / 12)} al mes`], ['Al año', enMoneda(mundo, renta)]]} />
          <p className="total"><span>Pagas al entrar</span><b>{enMoneda(mundo, costeEntrarDeAlquiler(mundo, oferta))}</b></p>
          <p className="tranquilo">Es el primer mes y la mudanza. La casa no será tuya, pero podrás irte cuando quieras.</p>
        </>
      )}
      {motivo && <p className="impide">{motivo}.</p>}
      {casados && <p className="tranquilo">Comprar una casa es cosa de dos. {aMedias ? `A medias solo se puede si ${persona(mundo, casados).nombre} está de acuerdo.` : `Si no se lo preguntas a ${persona(mundo, casados).nombre}, puede haber bronca, sobre todo si os deja sin dinero o la casa está mal.`}</p>}
      <div className="acciones">
        {casados ? (
          <>
            <button className="boton principal" disabled={!!motivo} onClick={() => cierra(consultarCasa(mundo, compra))}>Preguntar a {persona(mundo, casados).nombre}</button>
            {!aMedias && <button className="boton" disabled={!!motivo} onClick={() => cierra(comprarSinPreguntar(mundo, compra))}>Comprar sin preguntar</button>}
          </>
        ) : <button className="boton principal" disabled={!!motivo} onClick={() => cierra(comprando ? comprarCasa(mundo, compra) : alquilarCasa(mundo, oferta.id))}>{comprando ? 'Comprar' : 'Alquilar y mudarme'}</button>}
        <button className="boton suave" onClick={alCerrar}>Volver</button>
      </div>
    </Dialogo>
  );
}

function Vender({ mundo, alCambiar, casa, alCerrar }: PropsPatrimonio & { casa: Vivienda; alCerrar: () => void }) {
  const { precio, tuyo, suyo } = alVenderCasa(mundo, casa), motivo = motivoNoVenderCasa(mundo, casa);
  return (
    <Dialogo titulo="¿Vender esta casa?" alCerrar={alCerrar}>
      <Datos datos={[
        ['Te pagan', enMoneda(mundo, precio)], ['Agencia y trámites', enMoneda(mundo, -precio * GASTOS_VENTA)], ...(casa.hipoteca ? [['Hipoteca pendiente', enMoneda(mundo, -casa.hipoteca.pendiente)]] as [string, string][] : []),
        ...(casa.con ? [[`Para ${persona(mundo, casa.con).nombre}`, enMoneda(mundo, -suyo)]] as [string, string][] : []), [tuyo < 0 ? 'Tienes que poner' : 'Te quedas con', enMoneda(mundo, Math.abs(tuyo))],
      ]} />
      {casa.uso === 'hogar' && <p>Vives en ella: te mudarás a un piso de alquiler.</p>}
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(venderCasa(mundo, casa.id)); alCerrar(); }}>Vender</button>
        <button className="boton suave" onClick={alCerrar}>Quedármela</button>
      </div>
    </Dialogo>
  );
}

/** Donde se puede vivir sin que haya una casa concreta. */
const DE_SIEMPRE = {
  familia: { id: 6, tipo: 'adosado', zona: 'barrio', estado: 70, metros: 110 }, compartido: { id: 9, tipo: 'piso', zona: 'barrio', estado: 55, metros: 90 }, alquiler: { id: 4, tipo: 'estudio', zona: 'centro', estado: 65, metros: 40 },
  pareja: { id: 12, tipo: 'piso', zona: 'centro', estado: 75, metros: 80 }, propia: { id: 1, tipo: 'piso', zona: 'barrio', estado: 70, metros: 80 },
} as const satisfies Record<TipoVivienda, Omit<Parameters<typeof fachada>[0], 'ciudadId'>>;

export function Casa({ mundo, alCambiar, alMudarse }: PropsPatrimonio) {
  const [ver, setVer] = useState<OfertaCasa | null>(null), [trato, setTrato] = useState<Trato>('compra');
  const [vender, setVender] = useState<Vivienda | null>(null);
  const yo = protagonista(mundo), viva = !yo.fallecimiento, { vivienda, efectivo } = mundo.datos.dinero, { tuyas, ofertas } = mundo.datos.viviendas;
  const { vivienda: indice, interes } = mundo.datos.mercado;
  const mercado = indice < 0.85 ? 'Las casas están baratas' : indice < 1.1 ? 'Las casas están a un precio normal' : indice < 1.3 ? 'Las casas están caras' : 'Las casas están carísimas';
  const donde = (['familia', 'compartido', 'alquiler', 'pareja', 'propia'] as TipoVivienda[]).filter((v) => v !== 'propia' && (v === vivienda || (v !== 'pareja' || !motivoNoMudar(mundo, v))));
  return (
    <>
      {viva && (
        <section>
          <h2>Dónde vives</h2>
          <div className="elecciones casas">
            {donde.map((v) => {
              const aqui = v === vivienda, no = motivoNoMudar(mundo, v), coste = costeVivienda(mundo, v), piso = v === 'alquiler' ? pisoAlquilado(mundo) : null;
              return (
                <button key={v} aria-pressed={aqui} disabled={!aqui && !!no} onClick={() => !aqui && alCambiar(mudarse(mundo, v))}>
                  <Fachada de={piso ?? { ...DE_SIEMPRE[v], ciudadId: yo.ciudadId }} />
                  <strong>{piso ? `De alquiler: ${describirCasa(piso).toLowerCase()}` : v === 'familia' && !padresVivos(mundo).length ? 'Casa familiar' : NOMBRE_VIVIENDA[v]}</strong>
                  <small>{piso ? `${antiguedad(mundo, piso)}. ` : ''}{aqui ? 'Vives aquí' : no ?? (costeMudanza(mundo, v) ? `Mudarte cuesta ${enMoneda(mundo, costeMudanza(mundo, v))}` : 'Puedes ir cuando quieras')}</small>
                  <b>{coste ? `${enMoneda(mundo, coste / 12)} al mes` : 'Sin alquiler'}</b>
                </button>
              );
            })}
            {tuyas.map((v) => {
              const aqui = v.uso === 'hogar', no = motivoNoUsar(mundo, v, 'hogar');
              return (
                <button key={v.id} aria-pressed={aqui} disabled={!aqui && !!no} onClick={() => !aqui && alCambiar(usarCasa(mundo, v.id, 'hogar'))}>
                  <Fachada de={v} />
                  <strong>Tu {describirCasa(v).toLowerCase()}</strong>
                  <small>{aqui ? 'Vives aquí' : no ?? (v.uso === 'alquilada' ? 'Tendría que irse tu inquilino' : `Mudarte cuesta ${enMoneda(mundo, enLugar(mundo, 300))}`)}</small>
                  <b>Es tuya</b>
                </button>
              );
            })}
          </div>
          {edadDe(mundo, yo) >= 18 && alMudarse && <button className="boton antes" onClick={alMudarse}>Mudarte a otra ciudad o país</button>}
        </section>
      )}
      {tuyas.length > 0 && (
        <section>
          <h2>{tuyas.length === 1 ? 'Tu casa' : 'Tus casas'}</h2>
          <div className="propiedades">
            {tuyas.map((v) => {
              const ciudad = ciudadPorId(v.ciudadId).nombre;
              const falta = v.hipoteca?.pendiente ?? 0;
              return (
                <article key={v.id}>
                  <Fachada de={v} />
                  <header><h3>{describirCasa(v)}</h3><b>{enMoneda(mundo, valorCasa(mundo, v))}</b></header>
                  <p>{ciudad}. {v.uso === 'hogar' ? 'Vives en ella' : v.uso === 'alquilada' ? `Alquilada por ${enMoneda(mundo, alquilerCasa(mundo, v) / 12)} al mes` : 'Vacía'}. {antiguedad(mundo, v)}.{v.con ? ` La mitad es de ${persona(mundo, v.con).nombre}.` : ''}</p>
                  <div className="desgaste"><Medidor nombre="Estado" valor={Math.round(v.estado)} texto={palabraEstado(v.estado)} /></div>
                  {v.hipoteca && <p>Quedan {enMoneda(mundo, falta)} de hipoteca. {v.con ? 'Tu parte son ' : 'Pagas '}{enMoneda(mundo, (v.hipoteca.cuota * tuParte(v)) / 12)} al mes.</p>}
                  {viva && (
                    <div className="opciones">
                      {v.uso !== 'hogar' && <button className="boton" disabled={!!motivoNoUsar(mundo, v, 'hogar')} onClick={() => alCambiar(usarCasa(mundo, v.id, 'hogar'))}>Vivir en ella</button>}
                      {v.uso === 'vacia' && <button className="boton" disabled={!!motivoNoUsar(mundo, v, 'alquilada')} onClick={() => alCambiar(usarCasa(mundo, v.id, 'alquilada'))}>{propio(motivoNoUsar(mundo, v, 'alquilada')) ?? `Alquilarla por ${enMoneda(mundo, alquilerCasa(mundo, v) / 12)} al mes`}</button>}
                      {v.uso === 'alquilada' && <button className="boton" disabled={!!motivoNoUsar(mundo, v, 'vacia')} onClick={() => alCambiar(usarCasa(mundo, v.id, 'vacia'))}>Dejar de alquilarla</button>}
                      {(Object.keys(REFORMAS) as Reforma[]).filter((r) => REFORMAS[r].hasta - v.estado >= 5).map((r) => (
                        <button key={r} className="boton" disabled={!!motivoNoReformar(mundo, v, r)} onClick={() => alCambiar(reformarCasa(mundo, v.id, r))}>{REFORMAS[r].nombre}<small>{enMoneda(mundo, costeReforma(mundo, v, r))}</small></button>
                      ))}
                      {v.hipoteca && !v.con && efectivo >= falta && <button className="boton" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => alCambiar(cancelarHipoteca(mundo, v.id))}>Pagar toda la hipoteca</button>}
                      <button className="boton suave" onClick={() => setVender(v)}>Vender</button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
      {viva && (
        <section>
          <h2>Casas en {ciudadPorId(yo.ciudadId).nombre}</h2>
          {edadDe(mundo, yo) < 18 ? <p className="tranquilo">Podrás comprar o alquilar una casa a los 18 años.</p> : !ofertas.length ? <p className="tranquilo">El año que viene saldrán casas.</p> : (
            <>
              <div className="grandes"><Opciones nombre="Comprar o alquilar" valor={trato} opciones={TRATOS} alElegir={setTrato} /></div>
              <p className="tranquilo">{trato === 'compra' ? `La casa será tuya. ${mercado}. Las hipotecas están al ${porcentaje(interes).slice(1)}.` : 'Pagas cada mes y te mudas ya. La casa no será tuya.'}</p>
              <ul className="listado">
                {ofertas.filter((o) => trato === 'compra' || o.estado >= ESTADO_ALQUILABLE).map((o) => (
                  <Fila key={o.id} dibujo={<Fachada de={o} />} titulo={describirCasa(o)} detalle={`${palabraEstado(o.estado)}. ${antiguedad(mundo, o)}`} precio={enMoneda(mundo, trato === 'compra' ? o.precio : alquilerCasa(mundo, o) / 12)}
                    bajo={trato === 'compra' ? `${enMoneda(mundo, o.precio / o.metros)}/m²` : 'al mes'} boton="Ver" etiqueta={`Ver ${describirCasa(o)}`} alPulsar={() => setVer(o)} />
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      {ver && <Anuncio mundo={mundo} alCambiar={alCambiar} oferta={ver} trato={trato === 'alquiler' && ver.estado >= ESTADO_ALQUILABLE ? 'alquiler' : 'compra'} alCerrar={() => setVer(null)} />}
      {vender && <Vender mundo={mundo} alCambiar={alCambiar} casa={vender} alCerrar={() => setVender(null)} />}
    </>
  );
}
