import { useState } from 'react';
import { AppWindow, Armchair, Bath, Check, CookingPot, Gift, House, KeyRound, Layers, Shirt, Sprout, Sun, Tag, Thermometer, Umbrella, Warehouse, Waves, type LucideIcon } from 'lucide-react';
import { ciudadPorId } from '../../../datos/paises';
import { NOMBRE_VIVIENDA, type TipoVivienda } from '../../../datos/precios';
import { cabeMejora, CASAS, ENTRADAS, fichaMejora, GASTOS_VENTA, ORDEN_MEJORAS, PLAZOS, REFORMAS, ZONAS, type Mejora, type Reforma } from '../../../datos/viviendas';
import type { Mundo } from '../../../motor/tipos';
import { edadDe, nombreCompleto, persona, protagonista } from '../../../motor/consultas';
import { alquilarCasa, cambiarRenta, cancelarHipoteca, comprarCasa, comprarSinPreguntar, consultarCasa, mejorarCasa, mudarse, reformarCasa, regalarCasa, usarCasa, venderCasa } from '../../../sistemas';
import { conviviente, costeMudanza, costeVivienda, motivoNoMudar, padresVivos } from '../../../sistemas/dinero';
import { conQuienConsultar } from '../../../sistemas/consulta';
import { enMoneda } from '../../../sistemas/textos';
import { aQuienCasa, motivoNoRegalarCasa } from '../../../sistemas/viviendas';
import { etiqueta } from '../../../sistemas/vinculos';
import { aniosEnFamilia } from '../../../sistemas/bienes';
import {
  alquilerCasa, alVenderCasa, antiguedad, cobroPrevisto, costeCasa, facilidadAlquiler, motivoNoRenta, rangoAlquiler, rentaDe, costeEntrarDeAlquiler, costeMejora, costeReforma, describirCasa, estadoTras, mejorasDe, motivoNoMejorar, subeConMejora, ESTADO_ALQUILABLE, motivoNoAlquilar, motivoNoAMedias, motivoNoComprar, motivoNoReformar, motivoNoUsar, motivoNoVenderCasa, pisoAlquilado, presupuesto, tuParte, valorCasa, type OfertaCasa, type Vivienda,
} from '../../../sistemas/viviendas';
import { Dialogo } from '../../Dialogo';
import { Opciones } from '../../Opciones';
import { Tirador } from '../../Controles';
import { CasaEntera, type PorFuera } from '../../escenas/CasaEntera';
import { Datos, Estado, porcentaje, propio, type PropsPatrimonio } from './piezas';

const NOMBRE_CORTO = (v: Vivienda) => `${CASAS[v.tipo].nombre} de ${v.metros} m²`;
const comoSeUsa = (mundo: Mundo, v: Vivienda) => v.uso === 'hogar' ? 'Vives aquí' : v.uso === 'vacia' ? 'Vacía' : v.inquilino === null ? 'Buscando inquilino' : `Alquilada, ${enMoneda(mundo, rentaDe(mundo, v) / 12)} al mes`;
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
      <CasaEntera de={oferta} />
      <Estado n={oferta.estado} />
      <p>{antiguedad(mundo, oferta)}. {mejorasDe(oferta).length > 0 && `Tiene ${mejorasDe(oferta).map((m) => fichaMejora(m).nombre.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' y $1')}. `}{seAlquila ? 'Puedes comprarla o vivir en ella de alquiler.' : 'Solo se vende: así como está, nadie puede alquilarla.'}</p>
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

const COMO: Record<ReturnType<typeof facilidadAlquiler>, string> = {
  'Muy fácil': 'Se alquila enseguida y los inquilinos se quedan años.', Normal: 'Tardará unas semanas en alquilarse.', Difícil: 'Puede pasar meses sin nadie, y quien entre se irá antes.',
};
/** Tú pones el precio del alquiler, dentro de lo que se paga por una casa así. */
function PonerPrecio({ mundo, alCambiar, casa, alCerrar }: PropsPatrimonio & { casa: Vivienda; alCerrar: () => void }) {
  const { minimo, habitual, maximo, ley } = rangoAlquiler(mundo, casa), ya = casa.uso === 'alquilada', paso = maximo / 12 > 200 ? 60 : 12;
  const [renta, setRenta] = useState(rentaDe(mundo, casa));
  const facil = facilidadAlquiler(mundo, casa, renta), motivo = ya ? motivoNoRenta(mundo, casa) : motivoNoUsar(mundo, casa, 'alquilada'), mes = (n: number) => enMoneda(mundo, n / 12), sube = ya ? renta / Math.max(1, rentaDe(mundo, casa)) - 1 : 0;
  return (
    <Dialogo titulo={ya ? 'Cambiar el precio del alquiler' : 'Poner la casa en alquiler'} alCerrar={alCerrar}>
      <p>{describirCasa(casa)}, en {ciudadPorId(casa.ciudadId).nombre}.</p>
      <div className="poner-precio" data-facil={facil}>
        <Tirador titulo="Lo que pides" texto={`${mes(renta)} al mes`} min={minimo} max={maximo} paso={paso} valor={renta} alMover={setRenta} />
        <div className="marcas" aria-hidden="true"><span>{mes(minimo)}</span><span style={{ left: `${((habitual - minimo) / Math.max(1, maximo - minimo)) * 100}%` }}>Lo habitual: {mes(habitual)}</span><span>{mes(maximo)}</span></div>
        <p><strong>{facil}</strong> {COMO[facil]}</p>
      </div>
      <Datos datos={[['Cobrarías en un año normal', enMoneda(mundo, cobroPrevisto(mundo, casa, renta) * tuParte(casa))], ['Gastos de la casa al año', enMoneda(mundo, -costeCasa(mundo, casa) * tuParte(casa))]]} />
      {ley && <p className="tranquilo">Una ley limita los alquileres aquí. Por eso no se puede pedir más.</p>}
      {ya && casa.inquilino !== null && sube > 0.06 && <p className="tranquilo">{sube > 0.25 ? 'Con una subida así, lo más probable es que tu inquilino se vaya.' : 'Tu inquilino puede irse si le subes el precio.'}</p>}
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo || (ya && renta === rentaDe(mundo, casa))} onClick={() => { alCambiar(ya ? cambiarRenta(mundo, casa.id, renta) : usarCasa(mundo, casa.id, 'alquilada', renta)); alCerrar(); }}>{ya ? 'Cambiar el precio' : 'Ponerla en alquiler'}</button>
        <button className="boton suave" onClick={alCerrar}>Cancelar</button>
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

/** Dar una casa a alguien. */
function Regalar({ mundo, alCambiar, casa, alCerrar }: PropsPatrimonio & { casa: Vivienda; alCerrar: () => void }) {
  const gente = aQuienCasa(mundo), motivo = motivoNoRegalarCasa(mundo, casa), [para, setPara] = useState(gente[0] ?? '');
  return (
    <Dialogo titulo="¿Regalar esta casa?" alCerrar={alCerrar}>
      <p>Vale {enMoneda(mundo, valorCasa(mundo, casa))}. Será suya para siempre, y podrá irse a vivir a ella.</p>
      {gente.length > 0 && <label className="campo"><span>Para</span><select value={para} onChange={(e) => setPara(e.target.value)}>{gente.map((id) => <option key={id} value={id}>{nombreCompleto(persona(mundo, id))}, {etiqueta(mundo, id)}</option>)}</select></label>}
      {motivo && <p className="impide">{motivo}.</p>}
      <div className="acciones">
        <button className="boton principal" disabled={!!motivo || !para} onClick={() => { alCambiar(regalarCasa(mundo, casa.id, para)); alCerrar(); }}>Regalar</button>
        <button className="boton suave" onClick={alCerrar}>Quedármela</button>
      </div>
    </Dialogo>
  );
}

const ICONO: Record<Mejora, LucideIcon> = { cocina: CookingPot, banos: Bath, ventanas: AppWindow, clima: Thermometer, suelos: Layers, vestidor: Shirt, terraza: Armchair, piscina: Waves, jardin: Sprout, garaje: Warehouse, porche: Umbrella, placas: Sun };
/** Una casa tuya de cerca: qué hacer con ella, arreglarla y mejorarla. */
function Ficha({ mundo, alCambiar, v, alCerrar, alVender, alRegalar, alPoner }: PropsPatrimonio & { v: Vivienda; alCerrar: () => void; alVender: () => void; alRegalar: () => void; alPoner: () => void }) {
  const anios = mundo.anio - v.desde, gana = Math.round((valorCasa(mundo, v) / Math.max(1, v.compra) - 1) * 100);
  const viva = !protagonista(mundo).fallecimiento, falta = v.hipoteca?.pendiente ?? 0, vivir = motivoNoUsar(mundo, v, 'hogar'), alquilar = motivoNoUsar(mundo, v, 'alquilada'), usar = (uso: Vivienda['uso']) => alCambiar(usarCasa(mundo, v.id, uso));
  const arreglos = (Object.keys(REFORMAS) as Reforma[]).filter((r, i, l) => estadoTras(v, r) - v.estado >= 1 && !l.slice(0, i).some((x) => estadoTras(v, x) >= estadoTras(v, r)));
  const caben = ORDEN_MEJORAS.filter((m) => cabeMejora(m, v.tipo)), tiene = mejorasDe(v), pegas = [...new Set([v.uso !== 'hogar' && vivir, v.uso === 'vacia' && alquilar].map((x) => (x ? propio(x) : null)).filter(Boolean))];
  return (
    <Dialogo titulo={describirCasa(v)} alCerrar={alCerrar}>
      <div className="ficha-casa">
        <CasaEntera de={v} />
        <p className="total"><span>Vale</span><b>{enMoneda(mundo, valorCasa(mundo, v))}</b></p>
        {anios > 0 && <p>Hace {anios} {anios === 1 ? 'año' : 'años'} {v.heredada ? 'la heredaste y valía' : 'costó'} {enMoneda(mundo, v.compra)}. {gana > 0 ? `Vale un ${gana} % más.` : gana < 0 ? `Vale un ${-gana} % menos.` : 'Vale lo mismo.'}</p>}
        <Estado n={v.estado} />
        <p>En {ciudadPorId(v.ciudadId).nombre}. {antiguedad(mundo, v)} y lleva {aniosEnFamilia(mundo, v) === 1 ? '1 año' : `${aniosEnFamilia(mundo, v)} años`} en la familia.{v.con ? ` La mitad es de ${persona(mundo, v.con).nombre}.` : ''}{v.uso === 'alquilada' ? ` ${v.inquilino === null ? 'Buscas inquilino por' : 'Cobras'} ${enMoneda(mundo, rentaDe(mundo, v) / 12)} al mes.` : ''}</p>
        {v.hipoteca && <p>Quedan {enMoneda(mundo, falta)} de hipoteca. {v.con ? 'Tu parte son ' : 'Pagas '}{enMoneda(mundo, (v.hipoteca.cuota * tuParte(v)) / 12)} al mes.</p>}
        {v.uso === 'alquilada' && rentaDe(mundo, v) < alquilerCasa(mundo, v) * 0.85 && <p className="nota">Cobras menos de lo habitual: por una casa así se piden {enMoneda(mundo, alquilerCasa(mundo, v) / 12)} al mes.</p>}
        {viva && (
          <>
            <div className="usos">
              <button type="button" aria-pressed={v.uso === 'hogar'} disabled={v.uso !== 'hogar' && !!vivir} onClick={() => v.uso !== 'hogar' && usar('hogar')}><House aria-hidden size={20} />{v.uso === 'hogar' ? 'Vives aquí' : 'Vivir aquí'}</button>
              {v.uso === 'alquilada'
                ? <button type="button" aria-pressed disabled={!!motivoNoRenta(mundo, v)} onClick={alPoner}><KeyRound aria-hidden size={20} />Cambiar el precio</button>
                : <button type="button" disabled={!!alquilar} onClick={alPoner}><KeyRound aria-hidden size={20} />Alquilar</button>}
              <button type="button" onClick={alVender}><Tag aria-hidden size={20} />Vender</button>
              {v.uso !== 'hogar' && <button type="button" onClick={alRegalar}><Gift aria-hidden size={20} />Regalar</button>}
            </div>
            {pegas.map((x) => <p key={String(x)} className="tranquilo">{x}.</p>)}
            {(v.uso === 'alquilada' || (v.hipoteca && !v.con && mundo.datos.dinero.efectivo >= falta)) && (
              <div className="opciones">
                {v.uso === 'alquilada' && <button className="boton" disabled={!!motivoNoUsar(mundo, v, 'vacia')} onClick={() => usar('vacia')}>Dejar de alquilarla</button>}
                {v.hipoteca && !v.con && mundo.datos.dinero.efectivo >= falta && <button className="boton" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => alCambiar(cancelarHipoteca(mundo, v.id))}>Pagar toda la hipoteca</button>}
              </div>
            )}
            <h3>Arreglos</h3>
            {arreglos.length ? (
              <ul className="obras">
                {arreglos.map((r) => { const no = propio(motivoNoReformar(mundo, v, r)); return <li key={r}><button type="button" disabled={!!motivoNoReformar(mundo, v, r)} onClick={() => alCambiar(reformarCasa(mundo, v.id, r))}><span><strong>{REFORMAS[r].nombre}</strong><small className={no ? '' : 'bien'}>{no && !/^Cuesta/.test(no) ? no : `Estado ${Math.round(estadoTras(v, r))}`}</small></span><b>{enMoneda(mundo, costeReforma(mundo, v, r))}</b></button></li>; })}
              </ul>
            ) : <p className="tranquilo">Está impecable. No le hace falta nada.</p>}
            <h3>Mejoras</h3>
            <ul className="obras">
              {caben.map((m) => {
                const ya = tiene.includes(m), motivo = motivoNoMejorar(mundo, v, m), no = propio(motivo), Icono = ICONO[m];
                return (
                  <li key={m}><button type="button" disabled={!!motivo} data-ya={ya || undefined} onClick={() => alCambiar(mejorarCasa(mundo, v.id, m))}>
                    <Icono aria-hidden size={24} /><span><strong>{fichaMejora(m).nombre}</strong><small className={ya || (no && !/^Cuesta/.test(no)) ? '' : 'bien'}>{ya ? `Desde ${v.mejoras![m]}` : no && !/^Cuesta/.test(no) ? no : `+${enMoneda(mundo, subeConMejora(mundo, v, m))} de valor`}</small></span>
                    {ya ? <Check aria-label="Ya la tiene" size={20} /> : <b>{enMoneda(mundo, costeMejora(mundo, v, m))}</b>}
                  </button></li>
                );
              })}
            </ul>
          </>
        )}
        <div className="acciones"><button className="boton suave" onClick={alCerrar}>Cerrar</button></div>
      </div>
    </Dialogo>
  );
}

/** Donde se puede vivir sin que haya una casa concreta. */
export const DE_SIEMPRE = {
  familia: { id: 6, tipo: 'adosado', zona: 'barrio', estado: 70, metros: 110 }, compartido: { id: 9, tipo: 'piso', zona: 'barrio', estado: 55, metros: 90 }, alquiler: { id: 4, tipo: 'estudio', zona: 'centro', estado: 65, metros: 40 },
  pareja: { id: 12, tipo: 'piso', zona: 'centro', estado: 75, metros: 80 }, propia: { id: 1, tipo: 'piso', zona: 'barrio', estado: 70, metros: 80 },
} as const satisfies Record<TipoVivienda, Omit<PorFuera, 'ciudadId'> & { zona: string; metros: number }>;

export function Casa({ mundo, alCambiar, alMudarse }: PropsPatrimonio) {
  const [ver, setVer] = useState<OfertaCasa | null>(null), [trato, setTrato] = useState<Trato>('compra');
  const [vender, setVender] = useState<Vivienda | null>(null), [regalar, setRegalar] = useState<Vivienda | null>(null);
  const [precio, setPrecio] = useState<Vivienda | null>(null), [abierta, setAbierta] = useState<number | null>(null);
  const yo = protagonista(mundo), viva = !yo.fallecimiento, { vivienda } = mundo.datos.dinero, { tuyas, ofertas } = mundo.datos.viviendas;
  const { vivienda: indice, interes } = mundo.datos.mercado;
  const ficha = mundo.datos.viviendas.tuyas.find((v) => v.id === abierta);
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
                  <CasaEntera de={piso ?? { ...DE_SIEMPRE[v], ciudadId: yo.ciudadId }} />
                  <strong>{piso ? `De alquiler: ${describirCasa(piso).toLowerCase()}` : v === 'familia' && !padresVivos(mundo).length ? 'Casa familiar' : NOMBRE_VIVIENDA[v]}</strong>
                  <small>{piso ? `${antiguedad(mundo, piso)}. ` : ''}{aqui ? 'Vives aquí' : no ?? (costeMudanza(mundo, v) ? `Mudarte cuesta ${enMoneda(mundo, costeMudanza(mundo, v))}` : 'Puedes ir cuando quieras')}</small>
                  <b>{coste ? `${enMoneda(mundo, coste / 12)} al mes` : 'Sin alquiler'}</b>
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
          <ul className="mis-casas">
            {tuyas.map((v) => (
              <li key={v.id}>
                <button type="button" onClick={() => setAbierta(v.id)}>
                  <CasaEntera de={v} />
                  <span><strong>{NOMBRE_CORTO(v)}</strong><b>{enMoneda(mundo, valorCasa(mundo, v))}</b></span>
                  <span><small>{comoSeUsa(mundo, v)}</small><small className={v.estado >= 70 ? 'bien' : v.estado >= 50 ? 'regular' : 'mal'}>Estado {Math.round(v.estado)}</small></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {viva && (
        <section>
          <h2>Casas en {ciudadPorId(yo.ciudadId).nombre}</h2>
          {edadDe(mundo, yo) < 18 ? <p className="tranquilo">Podrás comprar o alquilar una casa a los 18 años.</p> : !ofertas.length ? <p className="tranquilo">El año que viene saldrán casas.</p> : (
            <>
              <div className="grandes"><Opciones nombre="Comprar o alquilar" valor={trato} opciones={TRATOS} alElegir={setTrato} /></div>
              <p className="tranquilo">{trato === 'compra' ? `La casa será tuya. ${mercado}. Las hipotecas están al ${porcentaje(interes).slice(1)}.` : 'Pagas cada mes y te mudas ya. La casa no será tuya.'}</p>
              <ul className="mis-casas">
                {ofertas.filter((o) => trato === 'compra' || o.estado >= ESTADO_ALQUILABLE).map((o) => (
                  <li key={o.id}>
                    <button type="button" onClick={() => setVer(o)} aria-label={`Ver ${describirCasa(o)}`}>
                      <CasaEntera de={o} />
                      <span><strong>{CASAS[o.tipo].nombre} de {o.metros} m²</strong><b>{enMoneda(mundo, trato === 'compra' ? o.precio : alquilerCasa(mundo, o) / 12)}</b></span>
                      <span><small>{ZONAS[o.zona].nombre.replace(/^./, (c) => c.toUpperCase())}{trato === 'alquiler' ? ', al mes' : ''}</small><small className={o.estado >= 70 ? 'bien' : o.estado >= 50 ? 'regular' : 'mal'}>Estado {Math.round(o.estado)}</small></span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
      {ficha && !vender && !regalar && !precio && <Ficha mundo={mundo} alCambiar={alCambiar} v={ficha} alCerrar={() => setAbierta(null)} alVender={() => setVender(ficha)} alRegalar={() => setRegalar(ficha)} alPoner={() => setPrecio(ficha)} />}
      {precio && <PonerPrecio mundo={mundo} alCambiar={alCambiar} casa={precio} alCerrar={() => setPrecio(null)} />}
      {ver && <Anuncio mundo={mundo} alCambiar={alCambiar} oferta={ver} trato={trato === 'alquiler' && ver.estado >= ESTADO_ALQUILABLE ? 'alquiler' : 'compra'} alCerrar={() => setVer(null)} />}
      {regalar && <Regalar mundo={mundo} alCambiar={(m) => { setAbierta(null); alCambiar(m); }} casa={regalar} alCerrar={() => setRegalar(null)} />}
      {vender && <Vender mundo={mundo} alCambiar={alCambiar} casa={vender} alCerrar={() => setVender(null)} />}
    </>
  );
}
