import { useState } from 'react';
import { ciudadPorId } from '../../../datos/paises';
import { NOMBRE_VIVIENDA, type TipoVivienda } from '../../../datos/precios';
import { ENTRADAS, GASTOS_VENTA, PLAZOS, REFORMAS, type Reforma } from '../../../datos/viviendas';
import { edadDe, persona, protagonista } from '../../../motor/consultas';
import { cancelarHipoteca, comprarCasa, mudarse, reformarCasa, usarCasa, venderCasa } from '../../../sistemas';
import { conviviente, costeMudanza, costeVivienda, motivoNoMudar, padresVivos } from '../../../sistemas/dinero';
import { enMoneda } from '../../../sistemas/textos';
import {
  alquilerCasa, alVenderCasa, costeCasa, costeReforma, describirCasa, motivoNoAMedias, motivoNoComprar, motivoNoReformar, motivoNoUsar, motivoNoVenderCasa, presupuesto, tuParte, valorCasa, type OfertaCasa, type Vivienda,
} from '../../../sistemas/viviendas';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';
import { Datos, Fila, palabraEstado, porcentaje, propio, type PropsPatrimonio } from './piezas';

function Comprar({ mundo, alCambiar, oferta, alCerrar }: PropsPatrimonio & { oferta: OfertaCasa; alCerrar: () => void }) {
  const [entrada, setEntrada] = useState('0.2');
  const [plazo, setPlazo] = useState('25');
  const [uso, setUso] = useState<'hogar' | 'inversion'>('hogar');
  const [quien, setQuien] = useState<'solo' | 'medias'>('solo');
  const pareja = conviviente(mundo), aMedias = quien === 'medias', e = Number(entrada);
  const compra = { ofertaId: oferta.id, entrada: e, plazo: Number(plazo), uso, aMedias };
  const p = presupuesto(mundo, oferta.precio, e, Number(plazo), aMedias), motivo = motivoNoComprar(mundo, compra);
  return (
    <Dialogo titulo={describirCasa(oferta)} alCerrar={alCerrar}>
      <p>{palabraEstado(oferta.estado)}. Piden {enMoneda(mundo, oferta.precio)}. En alquiler daría unos {enMoneda(mundo, alquilerCasa(mundo, oferta) / 12)} al mes, y mantenerla cuesta {enMoneda(mundo, costeCasa(mundo, oferta))} al año.</p>
      <div className="formulario">
        <div><h3>Entrada</h3><Opciones nombre="Entrada" valor={entrada} opciones={ENTRADAS.map((x) => [String(x), x === 1 ? 'Todo' : `${x * 100} %`])} alElegir={setEntrada} /></div>
        {e < 1 && <div><h3>Años de hipoteca</h3><Opciones nombre="Años de hipoteca" valor={plazo} opciones={PLAZOS.map((x) => [String(x), String(x)])} alElegir={setPlazo} /></div>}
        <div><h3>Para qué</h3><Opciones nombre="Para qué" valor={uso} opciones={[['hogar', 'Vivir en ella'], ['inversion', 'Alquilarla o venderla']]} alElegir={setUso} /></div>
        {pareja && <div><h3>Quién compra</h3><Opciones nombre="Quién compra" valor={quien} opciones={[['solo', 'Solo tú'], ['medias', `A medias con ${persona(mundo, pareja).nombre}`]]} alElegir={setQuien} />{!aMedias && motivoNoAMedias(mundo, oferta.precio, e) && <p className="tranquilo">{motivoNoAMedias(mundo, oferta.precio, e)}.</p>}</div>}
      </div>
      <Datos datos={[
        [aMedias ? 'Tu parte al firmar' : 'Al firmar', enMoneda(mundo, p.alFirmar)], ['De eso, agencia y notaría', enMoneda(mundo, p.gastos)],
        ...(p.cuota ? [[aMedias ? 'Tu parte de la cuota' : 'Cuota', `${enMoneda(mundo, p.cuota / 12)} al mes`], ['Interés', porcentaje(mundo.datos.mercado.interes).slice(1)]] as [string, string][] : []),
      ]} />
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(comprarCasa(mundo, compra)); alCerrar(); }}>Comprar</button>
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

export function Casa({ mundo, alCambiar, alMudarse }: PropsPatrimonio) {
  const [comprar, setComprar] = useState<OfertaCasa | null>(null);
  const [vender, setVender] = useState<Vivienda | null>(null);
  const yo = protagonista(mundo), viva = !yo.fallecimiento, { vivienda, efectivo } = mundo.datos.dinero, { tuyas, ofertas } = mundo.datos.viviendas;
  const { vivienda: indice, interes } = mundo.datos.mercado;
  const mercado = indice < 0.85 ? 'Las casas están baratas' : indice < 1.1 ? 'Las casas están a un precio normal' : indice < 1.3 ? 'Las casas están caras' : 'Las casas están carísimas';
  const donde = (['familia', 'compartido', 'alquiler', 'pareja', 'propia'] as TipoVivienda[]).filter((v) => v === vivienda || (v !== 'propia' && (v !== 'pareja' || !motivoNoMudar(mundo, v))));
  return (
    <>
      {tuyas.length > 0 && (
        <section>
          <h2>{tuyas.length === 1 ? 'Tu casa' : 'Tus casas'}</h2>
          <div className="propiedades">
            {tuyas.map((v) => {
              const ciudad = ciudadPorId(v.ciudadId).nombre;
              const falta = v.hipoteca?.pendiente ?? 0;
              return (
                <article key={v.id}>
                  <header><h3>{describirCasa(v)}</h3><b>{enMoneda(mundo, valorCasa(mundo, v))}</b></header>
                  <p>{ciudad}. {v.uso === 'hogar' ? 'Vives en ella' : v.uso === 'alquilada' ? `Alquilada por ${enMoneda(mundo, alquilerCasa(mundo, v) / 12)} al mes` : 'Vacía'}. {palabraEstado(v.estado)}.{v.con ? ` La mitad es de ${persona(mundo, v.con).nombre}.` : ''}</p>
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
          <h2>Dónde vives</h2>
          <div className="elecciones">
            {donde.map((v) => {
              const aqui = v === vivienda, no = motivoNoMudar(mundo, v), coste = costeVivienda(mundo, v);
              return (
                <button key={v} aria-pressed={aqui} disabled={!aqui && !!no} onClick={() => !aqui && alCambiar(mudarse(mundo, v))}>
                  <strong>{v === 'familia' && !padresVivos(mundo).length ? 'Casa familiar' : NOMBRE_VIVIENDA[v]}</strong>
                  <small>{aqui ? 'Vives aquí' : no ?? (costeMudanza(mundo, v) ? `Mudarte cuesta ${enMoneda(mundo, costeMudanza(mundo, v))}` : 'Puedes ir cuando quieras')}</small>
                  <b>{coste ? `${enMoneda(mundo, coste / 12)} al mes` : 'Sin alquiler'}</b>
                </button>
              );
            })}
          </div>
          {edadDe(mundo, yo) >= 18 && alMudarse && <button className="boton antes" onClick={alMudarse}>Mudarte a otra ciudad o país</button>}
        </section>
      )}
      {viva && (
        <section>
          <h2>En venta en {ciudadPorId(yo.ciudadId).nombre}</h2>
          {edadDe(mundo, yo) < 18 ? <p className="tranquilo">Podrás comprar una casa a los 18 años.</p> : !ofertas.length ? <p className="tranquilo">El año que viene saldrán casas a la venta.</p> : (
            <>
              <p className="tranquilo">{mercado}. Las hipotecas están al {porcentaje(interes).slice(1)}. Al comprar se va un 5 % más en agencia y notaría.</p>
              <ul className="listado">
                {ofertas.map((o) => <Fila key={o.id} titulo={describirCasa(o)} detalle={palabraEstado(o.estado)} precio={enMoneda(mundo, o.precio)} bajo={`${enMoneda(mundo, o.precio / o.metros)}/m²`} boton="Ver" etiqueta={`Ver ${describirCasa(o)}`} alPulsar={() => setComprar(o)} />)}
              </ul>
            </>
          )}
        </section>
      )}
      {comprar && <Comprar mundo={mundo} alCambiar={alCambiar} oferta={comprar} alCerrar={() => setComprar(null)} />}
      {vender && <Vender mundo={mundo} alCambiar={alCambiar} casa={vender} alCerrar={() => setVender(null)} />}
    </>
  );
}
