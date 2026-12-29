import { Check, Lock } from 'lucide-react';
import { useState } from 'react';
import { CLIENTES_MURAL, ESCALONES, TEMAS_CUADRO } from '../../../datos/escena';
import { protagonista } from '../../../motor/consultas';
import { crearObra, exponerCuadros, guardarCuadro, pensarMural, pintarCuadro, proponerMural, venderCuadro } from '../../../sistemas';
import { aLaVenta, clienteMural, motivoNoExponer, motivoNoPintar, motivoNoProponer, pagaMural, paredDe, probabilidadMural, motivoNoVender, nombreEscalon, ofertaDe, REQ_EXPONER, REQ_PINTAR, requisitosDe, tuyos, valorMedio } from '../../../sistemas/pintor';
import { abrirDecision } from '../../Decision';
import type { IdeaMural } from '../../../sistemas/pintor';
import { redondo, renta } from '../../../sistemas/lugar';
import { limpiarTitulo, motivoNoObra, tituloPropuesto } from '../../../sistemas/obras';
import { enMoneda, entreMoneda } from '../../../sistemas/textos';
import { Estampa } from '../../Estampa';
import type { NombreEstampa } from '../../estampas/tablas';
import { figura as figuraDe } from '../../escenas/Escenario';
import { CuadroPintado, Galeria } from '../../escenas/pinturas';
import { Medidor } from '../../Medidor';
import { Foto } from '../../Retrato';
import { Gasto, propio } from '../actividades/piezas';
import { probable } from '../Empleo';
import { Crear, TuObra } from '../Obra';
import type { PropsEscena } from './DeporteYEspectaculo';

const DIBUJO: NombreEstampa[] = ['puesto', 'caballete', 'celebrar', 'museo'];
const NOMBRE = 'Tu nombre en el arte';

/** La carrera de artista: en qué escalón estás, qué falta para el siguiente y qué haces con cada cuadro. */
export function Artista({ mundo, alCambiar }: PropsEscena) {
  const d = mundo.datos.escena.pintor, yo = protagonista(mundo), figura = figuraDe(mundo, yo.id), [todos, setTodos] = useState(false);
  const cuadros = tuyos(mundo).toReversed(), ultimos = d.cuadros.toReversed(), sin = motivoNoExponer(mundo), meta = ESCALONES[d.escalon + 1]?.pide.nombre, falta = requisitosDe(mundo), dinero = (n: number) => enMoneda(mundo, redondo(renta(mundo, n))), desde = d.desde[d.escalon] ?? mundo.datos.escena.dedicado.artista;
  return (
    <>
      <section className="portada-oficio de-artista">
        <Galeria cuadros={ultimos.slice(0, 4)} />
        {figura && <span className="autor" aria-hidden><Foto aspecto={figura.aspecto} sexo={figura.sexo} edad={figura.edad} tamano="busto" elegido /></span>}
        <div className="rotulo"><h2>Tu carrera de artista</h2><p>Artista {nombreEscalon(mundo, d.escalon).toLowerCase()}{desde ? ` desde ${desde}` : ''}</p></div>
      </section>
      <section>
        <ol className="peldanos">
          {ESCALONES.map((e, i) => <li key={e.nombre} aria-current={i === d.escalon ? 'step' : undefined} className={i > d.escalon ? 'luego' : undefined}><Estampa de={DIBUJO[i]!} /><strong>{nombreEscalon(mundo, i)}</strong><small>{e.donde}</small><b>{i === 3 ? `Desde ${dinero(e.paga[0])}` : `De ${dinero(e.paga[0])} a ${dinero(e.paga[1])}`}</b></li>)}
        </ol>
        <p className="nota">Lo que se paga por cada cuadro tuyo.</p>
      </section>
      <section className="habilidades sola">
        <Medidor nombre={NOMBRE} valor={Math.round(d.nombre)} texto="" {...(meta && { tope: meta })} />
        <p>Sube cuando vendes, expones, gustas a la crítica o ganas un premio. Baja si pasas años sin sacar nada.{meta ? ` Para ser artista ${nombreEscalon(mundo, d.escalon + 1).toLowerCase()} hay que llegar a la raya: ${meta}.` : ''}</p>
      </section>
      {falta.length > 0 && (
        <section>
          <h2>Para llegar a {nombreEscalon(mundo, d.escalon + 1).toLowerCase()}</h2>
          <ul className="requisitos">
            {falta.map((r) => <li key={r.que} className={r.va >= r.pide ? 'si' : undefined}>{r.va >= r.pide ? <Check aria-label="Conseguido" size={19} /> : <i />}<span>{r.que}</span><b>{r.va} de {r.pide}</b></li>)}
          </ul>
        </section>
      )}
      <section>
        <div className="con-dato"><h2>Tus cuadros</h2><p>Uno tuyo vale ahora unos <b>{enMoneda(mundo, redondo(valorMedio(mundo)))}</b></p></div>
        {cuadros.length ? (
          <>
            <ul className="obras-venta">
              {cuadros.slice(0, todos ? undefined : 6).map((c) => { const no = motivoNoVender(mundo, c.id); return (
                <li key={c.id}>
                  <CuadroPintado cuadro={c} />
                  <strong>{c.titulo}</strong><small>{c.tema}, {c.anio}. Crítica: {c.critica} de 100</small>
                  <b>{c.guardado ? 'Colgado en tu casa' : `Te ofrecen ${enMoneda(mundo, ofertaDe(mundo, c))}`}</b>
                  <div className="opciones">
                    {c.guardado ? <button className="boton" onClick={() => alCambiar(guardarCuadro(mundo, c.id, false))} aria-label={`Poner a la venta: ${c.titulo}`}>Ponerlo a la venta</button>
                      : <><button className="boton principal" disabled={!!no} onClick={() => alCambiar(venderCuadro(mundo, c.id))} aria-label={`Vender: ${c.titulo}`}>Vender</button><button className="boton" onClick={() => alCambiar(guardarCuadro(mundo, c.id, true))} aria-label={`Guardar: ${c.titulo}`}>Guardar</button></>}
                  </div>
                </li>
              ); })}
            </ul>
            {!todos && cuadros.length > 6 && <button className="boton suave" onClick={() => setTodos(true)}>Ver los {cuadros.length}</button>}
            <p className="nota">Si los guardas y tu nombre crece, valdrán más.{d.vendidos > 0 && ` Llevas ${d.vendidos === 1 ? 'uno vendido' : `${d.vendidos} vendidos`}.`}</p>
          </>
        ) : <p className="tranquilo">Aún no tienes ninguno. Pinta el primero aquí debajo.</p>}
      </section>
      <Pintar mundo={mundo} alCambiar={alCambiar} />
      <section>
        <h2>Enseñar lo que haces</h2>
        <ul className="listado">
          <li className="con-dibujo"><Estampa de="celebrar" /><span><strong>Exponer en una galería</strong><small>Se queda la mitad de lo que se venda, y tu nombre crece. Llevarías {aLaVenta(mundo).length === 1 ? 'un cuadro' : `${aLaVenta(mundo).length || 'ningún'} cuadro${aLaVenta(mundo).length ? 's' : ''}`}</small>{propio(sin) && <small className="falta">{propio(sin)}</small>}</span><span className="cifra"><Gasto mundo={mundo} energia={REQ_EXPONER.energia!} /></span><button className="boton" disabled={!!sin} onClick={() => alCambiar(exponerCuadros(mundo))}>Exponer</button></li>
          <li className="con-dibujo cerrado"><Estampa de="museo" /><span><strong>Gran museo</strong><small>{d.museos ? `Has expuesto ${d.museos === 1 ? 'una vez' : `${d.museos} veces`}. ` : ''}No se pide: te invitan ellos cuando ya eres un nombre conocido</small></span><Lock aria-hidden size={20} /></li>
        </ul>
      </section>
      <Murales mundo={mundo} alCambiar={alCambiar} />
      <TuObra mundo={mundo} arte="artista" />
    </>
  );
}

const PARED: NombreEstampa[] = ['puesto', 'pizarra', 'ayuntamiento'];
/** Un mural no se pinta porque sí: te lo encargan o lo pides y te dicen que sí. */
function Murales({ mundo, alCambiar }: PropsEscena) {
  const pared = paredDe(mundo);
  if (pared?.opciones) return <PintarMural mundo={mundo} alCambiar={alCambiar} pared={{ ...pared, opciones: pared.opciones }} />;
  // Una pared de antes de poder elegir: se pinta lo que se quiera por lo pactado.
  if (pared) return (
    <>
      <p className="situacion">{clienteMural(pared.quien).nombre} te deja {clienteMural(pared.quien).detalle.toLowerCase()} y te paga {enMoneda(mundo, pared.paga)}. Tienes hasta el final de {pared.hasta}.</p>
      <Crear mundo={mundo} arte="artista" alCambiar={alCambiar} />
    </>
  );
  return (
    <section>
      <h2>Pintar un mural</h2>
      <p className="nota">Hace falta que alguien te deje una pared. A veces te lo encargan. También puedes pedírselo una vez al año a cada uno. Cuentan tu dibujo, tu creatividad, tu nombre y a qué nivel has llegado. Si te dicen que sí, te darán tres ideas para elegir una, sin decirte cuánto paga cada una.</p>
      <ul className="listado">
        {CLIENTES_MURAL.map((c, i) => { const no = motivoNoProponer(mundo, c.id), cerrado = mundo.datos.escena.pintor.escalon < c.escalon; return (
          <li key={c.id} className={`con-dibujo${cerrado ? ' cerrado' : ''}`}><Estampa de={PARED[i]!} /><span><strong>{c.nombre}</strong><small>{c.detalle}. Paga {entreMoneda(mundo, pagaMural(mundo, c.id))}</small>{propio(no) ? <small className="falta">{propio(no)}</small> : <small>{probable(probabilidadMural(mundo, c.id))} que acepten</small>}</span>
            {cerrado ? <Lock aria-hidden size={20} /> : <button className="boton" disabled={!!no} onClick={() => alCambiar(proponerMural(mundo, c.id))} aria-label={`Pedir un mural: ${c.nombre}`}>Pedírselo</button>}</li>
        ); })}
      </ul>
    </section>
  );
}

/** Ya tienes pared: la idea se elige en el cuadro del centro. Aquí le pones título y la pintas. */
function PintarMural({ mundo, alCambiar, pared }: PropsEscena & { pared: { quien: string; hasta: number; opciones: IdeaMural[] } }) {
  const [vuelta, setVuelta] = useState(0), [escrito, setEscrito] = useState<string | null>(null), c = clienteMural(pared.quien), idea = pared.opciones.length === 1 ? pared.opciones[0]! : null;
  const titulo = escrito ?? tituloPropuesto(mundo, 'artista', vuelta), no = motivoNoObra(mundo, 'artista', 'mural') ?? (limpiarTitulo(titulo) ? null : 'Ponle un título'), sitio = `${c.nombre} te deja ${c.detalle[0]!.toLowerCase()}${c.detalle.slice(1)}.`;
  if (!idea) return (
    <section>
      <h2>Tu mural</h2>
      <p className="nota">{sitio} Te han dado tres ideas y te falta elegir una. Tienes hasta el final de {pared.hasta}.</p>
      <button className="boton principal" onClick={() => (mundo.datos.sucesos.pendiente ? abrirDecision() : alCambiar(pensarMural(mundo)))}>Elegir qué pintar</button>
    </section>
  );
  return (
    <section>
      <h2>Tu mural</h2>
      <p className="nota">{sitio} Vas a pintar «{idea.que}». Te pagarán cuando lo termines. Tienes hasta el final de {pared.hasta}.</p>
      <div className="ajuste">
        <label className="campo"><span>Título</span><input value={titulo} maxLength={48} onChange={(e) => setEscrito(e.target.value)} /></label>
        <div className="opciones">
          <button className="boton principal" disabled={!!no} onClick={() => alCambiar(crearObra(mundo, 'artista', 'mural', titulo, '', undefined, 0))}>Pintar el mural</button>
          <button className="boton suave" onClick={() => { setEscrito(null); setVuelta(vuelta + 1); }}>Otro título</button>
        </div>
        {no && <p className="tranquilo">{no}</p>}
      </div>
    </section>
  );
}

function Pintar({ mundo, alCambiar }: PropsEscena) {
  const [tema, setTema] = useState(TEMAS_CUADRO[0]!), [vuelta, setVuelta] = useState(0), [escrito, setEscrito] = useState<string | null>(null);
  const titulo = escrito ?? tituloPropuesto(mundo, 'artista', mundo.datos.escena.pintor.siguiente * 40 + vuelta), no = motivoNoPintar(mundo) ?? (limpiarTitulo(titulo) ? null : 'Ponle un título');
  return (
    <section>
      <h2 className="con-mini"><Estampa de="paleta" />Pintar un cuadro</h2>
      <div className="ajuste">
        <div className="fichas" role="group" aria-label="Tema del cuadro">{TEMAS_CUADRO.map((t) => <button key={t} aria-pressed={tema === t} onClick={() => setTema(t)}>{t}</button>)}</div>
        <label className="campo"><span>Título</span><input value={titulo} maxLength={48} onChange={(e) => setEscrito(e.target.value)} /></label>
        <div className="opciones">
          <button className="boton principal" disabled={!!no} onClick={() => { alCambiar(pintarCuadro(mundo, titulo, tema)); setEscrito(null); setVuelta(0); }}>Pintar<Gasto mundo={mundo} energia={REQ_PINTAR.energia!} /></button>
          <button className="boton suave" onClick={() => { setEscrito(null); setVuelta(vuelta + 1); }}>Otro título</button>
        </div>
        {no && <p className="tranquilo">{no}</p>}
      </div>
    </section>
  );
}
