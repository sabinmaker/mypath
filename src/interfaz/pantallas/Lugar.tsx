import { describirServicio } from '../../sistemas/servicio';
import { APARTE, NORMAS, type Aparte } from '../../datos/lugares/normas';
import { aprenderAparte, hablarDeMarcharse } from '../../sistemas';
import { cursosQueFaltan, estudiosCerrados, motivoNoAparte, motivoNoHablar } from '../../sistemas/limites';
import { normasDe } from '../../sistemas/normas';
import { probabilidadAsilo } from '../../sistemas/residencia';
import { useMemo, useState, type ReactNode } from 'react';
import { ORIGENES, HOLGURAS } from '../../datos/cuna';
import { nivelIdioma } from '../../datos/idiomas';
import { ciudadPorId, describirTamano, ENTORNOS, paisEnAnio, paisPorId } from '../../datos/paises';
import { tieneCorona } from '../../datos/realeza';
import { VIAS, type Via } from '../../datos/residencia';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { buscarFuera, emigrar, verLlegada } from '../../sistemas';
import { entradaMorada, moradaDeEntrada, motivoMorada, type Morada } from '../../sistemas/morada';
import { conocidosEn, nombreLugar, repartidos } from '../../sistemas/emigracion';
import { etiqueta } from '../../sistemas/vinculos';
import { alquilerMetro, costeVida, describirOportunidades, sueldoHabitual } from '../../sistemas/lugar';
import { nombrePuesto } from '../../sistemas/ocupaciones';
import {
  conDestino, dominio, motivoNoBuscarFuera, planMudanza, probabilidadFuera, viasPara,
} from '../../sistemas/residencia';
import { enMoneda } from '../../sistemas/textos';
import { Bandera } from '../Bandera';
import { Dialogo } from '../Dialogo';
import { ElegirLugar, type Lugar } from '../ElegirLugar';
import { Medidor } from '../Medidor';
import { mayuscula } from '../textos';
import { Datos } from './patrimonio/piezas';
import { Estampa } from '../Estampa';
import { DE_APARTE } from '../estampas/tablas';
import { DondeViviras, nombreMorada } from './DondeViviras';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
const probable = (p: number) => (p >= 0.65 ? 'Muy probable' : p >= 0.45 ? 'Probable' : p >= 0.25 ? 'Difícil' : 'Muy difícil');
const unir = (x: string[]) => x.join(', ').replace(/, ([^,]*)$/, ' y $1');
const frente = (alli: number, aqui: number) => { const n = Math.round((alli / aqui - 1) * 100); return Math.abs(n) < 4 ? 'como donde vives' : n > 0 ? `${n} % más que donde vives` : `${-n} % menos que donde vives`; };

/** Cómo se vive en una ciudad, comparado con la tuya. */
function Ficha({ mundo, ciudadId }: { mundo: Mundo; ciudadId: string }) {
  const c = ciudadPorId(ciudadId), p = paisEnAnio(c.paisId, mundo.anio), mia = protagonista(mundo).ciudadId, otra = mia !== ciudadId;
  const cifra = (n: number, m: number) => <>{conDestino(p, n)}{otra && <small>{frente(n, m)}</small>}</>;
  const vida = (id: string) => costeVida(id, mundo.anio), gana = (id: string) => sueldoHabitual(id, mundo.anio), piso = (id: string) => Math.round((alquilerMetro(id, mundo.anio) * 60) / 10) * 10;
  return (
    <dl className="datos ficha-lugar">
      <div><dt>Vivir, al mes</dt><dd>{cifra(vida(ciudadId), vida(mia))}</dd></div>
      <div><dt>Sueldo corriente, al mes</dt><dd>{cifra(gana(ciudadId), gana(mia))}</dd></div>
      <div><dt>Alquilar un piso</dt><dd>{cifra(piso(ciudadId), piso(mia))}</dd></div>
      <div><dt>Trabajo</dt><dd>{describirOportunidades(c)} ofertas<small>Paro habitual: {p.paro.toLocaleString('es-ES')} %</small></dd></div>
      <div><dt>Ciudad</dt><dd>{describirTamano(c)}<small>{ENTORNOS[c.entorno]}</small></dd></div>
      <div><dt>Idioma</dt><dd>{mayuscula(p.idioma)}<small>{nivelIdioma(dominio(mundo, p.idioma))}</small></dd></div>
      <div><dt>Sanidad</dt><dd>{{ publica: 'Pública', mixta: 'Pública y privada', privada: 'De pago' }[p.sanidad.tipo]}<small>{p.sanidad.seguro ? `Seguro: ${conDestino(p, p.sanidad.seguro)} al año` : 'Sin seguro obligatorio'}</small></dd></div>
      <div><dt>Universidad pública</dt><dd>{p.universidad[0] ? conDestino(p, p.universidad[0]) : 'Gratis'}<small>{p.universidad[0] ? 'al año' : ''}</small></dd></div>
      {!otra && <div><dt>Familia real</dt><dd>{tieneCorona(p.id) ? 'Sí' : 'No'}</dd></div>}
    </dl>
  );
}

/** Lo que las normas de un país no dejan hacer. */
function Normas({ mundo, paisId }: { mundo: Mundo; paisId: string }) {
  const lista = normasDe(mundo, paisId), mili = describirServicio(mundo, paisId);
  if (!lista.length && !mili) return null;
  return (
    <div className="ajuste">
      <h3>Normas que limitan la vida {paisId === protagonista(mundo).paisId ? 'aquí' : 'allí'}</h3>
      <ul className="en-marcha">{lista.map((n) => <li key={n}><strong>{NORMAS[n].nombre}</strong><span>{NORMAS[n].explica}</span></li>)}{mili && <li><strong>Servicio militar obligatorio</strong><span>{mili}</span></li>}</ul>
    </div>
  );
}

/** Lo que puedes hacer cuando no te dejan estudiar. */
function PorTuCuenta({ mundo, alCambiar }: Props) {
  const { aparte, cursos } = mundo.datos.limites, faltan = cursosQueFaltan(mundo), menor = edadDe(mundo, protagonista(mundo)) < 18, noHablar = motivoNoHablar(mundo);
  return (
    <section>
      <h2>Aprender por tu cuenta</h2>
      <p className="tranquilo">{cursos > 0 ? `Llevas ${Math.floor(cursos) === 1 ? '1 curso' : `${Math.floor(cursos)} cursos`} del instituto. ${faltan ? `Te ${faltan === 1 ? 'falta 1' : `faltan ${faltan}`}.` : 'Ya lo has aprendido todo.'} ` : ''}Si un día vives donde te dejen estudiar, podrán reconocértelo.</p>
      <div className="elecciones antes">
        {(Object.keys(APARTE) as Aparte[]).map((q) => { const no = motivoNoAparte(mundo, q), activo = aparte?.que === q; return <button key={q} aria-pressed={activo} disabled={!activo && !!no} onClick={() => alCambiar(aprenderAparte(mundo, activo ? null : q))}><Estampa de={DE_APARTE[q]!} /><strong>{APARTE[q].nombre}</strong><small>{activo ? 'Lo estás haciendo. Pulsa para dejarlo' : no ?? APARTE[q].explica}</small></button>; })}
      </div>
      {menor && <><button className="boton antes" disabled={!!noHablar} onClick={() => alCambiar(hablarDeMarcharse(mundo))}>Hablar con tu familia de ir a otro país</button>{noHablar && <p className="impide">{noHablar}.</p>}</>}
      {!menor && <p className="tranquilo antes">Si te mudas a otro país, puedes pedir asilo.</p>}
    </section>
  );
}

function Mudarse({ mundo, alCambiar, alVolver }: Props & { alVolver: () => void }) {
  const yo = protagonista(mundo), { propias, oferta } = mundo.datos.residencia;
  const [lugar, setLugar] = useState<Lugar>({ paisId: oferta ? ciudadPorId(oferta.ciudadId).paisId : yo.paisId, ciudadId: oferta?.ciudadId ?? paisPorId(yo.paisId).ciudades.find((c) => c.id !== yo.ciudadId)?.id ?? yo.ciudadId, motivo: null });
  const [preferida, setPreferida] = useState<Via | null>(null);
  const [con, setCon] = useState(true);
  const [confirmar, setConfirmar] = useState(false);
  const id = lugar.ciudadId, pais = paisPorId(lugar.paisId);
  const vias = id ? viasPara(mundo, id) : [], via = (vias.find((v) => v.via === preferida && !v.motivo) ?? vias.find((v) => !v.motivo) ?? vias[0])?.via;
  const base = id && via ? planMudanza(mundo, id, via, false) : null, pareja = base?.pareja ?? null, nombre = pareja ? persona(mundo, pareja.id).nombre : '';
  const conPareja = con && !!pareja?.acepta, plan = id && via ? planMudanza(mundo, id, via, conPareja, true) : null;
  // Las casas de allí se ven como si ya hubieras llegado, con el viaje pagado.
  const llega = plan && !plan.motivo, alli = useMemo(() => (llega && id && via ? verLlegada(mundo, id, via, conPareja) : null), [mundo, llega, id, via, conPareja]);
  const [elegida, setElegida] = useState<{ donde: string; casa: Morada } | null>(null), donde = `${id}|${via}|${conPareja}`;
  const casa = alli && (elegida?.donde === donde ? elegida.casa : moradaDeEntrada(alli)), entrada = alli && casa ? entradaMorada(alli, casa) : 0, noCasa = alli && casa ? motivoMorada(alli, casa) : null;
  const noBuscar = id ? motivoNoBuscarFuera(mundo, id) : null, tengo = oferta && oferta.ciudadId === id && oferta.hasta >= mundo.anio ? oferta : null;
  const { empleo, jubilacion, paro } = mundo.datos.trabajo, { curso } = mundo.datos.estudios, cambiaPais = lugar.paisId !== yo.paisId;
  const deja = [empleo && 'tu trabajo', curso && 'tus estudios', cambiaPais && paro && 'el paro que te queda', pareja && !conPareja && `tu relación con ${nombre}`].filter(Boolean) as string[];
  return (
    <section className="mudarse">
      <button className="boton suave" onClick={alVolver}>Volver</button>
      <h2>Mudarte</h2>
      <div className="campos"><ElegirLugar lugar={lugar} propias={propias} alElegir={(l) => { setLugar(l); setConfirmar(false); }} /></div>
      {!id ? <p className="tranquilo antes">{lugar.motivo}.</p> : id === yo.ciudadId ? <p className="tranquilo antes">Ya vives aquí. Elige otra ciudad.</p> : <>
        <Ficha mundo={mundo} ciudadId={id} />
        {cambiaPais && <Normas mundo={mundo} paisId={pais.id} />}
        {conocidosEn(mundo, id).length > 0 && <p className="situacion">Allí ya {conocidosEn(mundo, id).length === 1 ? 'vive' : 'viven'} {unir(conocidosEn(mundo, id).slice(0, 4).map((x) => persona(mundo, x).nombre))}. Te será más fácil encontrar trabajo.</p>}

        {!jubilacion && <div className="ajuste">
          <h3>Trabajo allí</h3>
          {pais.idioma !== 'inglés' && dominio(mundo, pais.idioma) < 60 && <p className="tranquilo">{dominio(mundo, 'inglés') >= 60 ? `No hablas bien ${pais.idioma}, pero con tu inglés puedes trabajar en informática, ciencia, ingeniería o turismo.` : `Sin hablar bien ${pais.idioma} ni inglés, lo más fácil es el campo, la construcción, las fábricas o la limpieza.`}</p>}
          {tengo
            ? <p className="situacion">{tengo.empresa} te espera como {nombrePuesto(tengo.oficio, tengo.puesto, yo).toLowerCase()}, por {conDestino(pais, tengo.sueldo)} al año. Tienes hasta {tengo.hasta}.</p>
            : <>
              <p className="tranquilo">Puedes buscar desde aquí. {noBuscar ? `${noBuscar}.` : `Encontrar algo es ${probable(probabilidadFuera(mundo, id)).toLowerCase()}.`}</p>
              <button className="boton" disabled={!!noBuscar} onClick={() => alCambiar(buscarFuera(mundo, id))}>Buscar trabajo allí</button>
            </>}
        </div>}

        {vias.length > 1 && cambiaPais && (
          <div className="ajuste">
            <h3>Con qué permiso</h3>
            <div className="elecciones">
              {(vias.some((v) => !v.motivo) ? vias.filter((v) => !v.motivo) : vias).map((v) => (
                <button key={v.via} aria-pressed={via === v.via && !v.motivo} disabled={!!v.motivo} onClick={() => setPreferida(v.via)}>
                  <strong>{VIAS[v.via].nombre}</strong><small>{v.motivo ?? `${VIAS[v.via].explica}${v.via === 'asilo' ? ` Que te lo concedan es ${probable(probabilidadAsilo(mundo, id)).toLowerCase()}.` : ''}`}</small>
                </button>
              ))}
            </div>
          </div>
        )}
        {vias.length === 1 && cambiaPais && <p className="tranquilo antes">Por tu nacionalidad, puedes vivir y trabajar allí sin pedir permiso.</p>}

        {pareja && (
          <div className="ajuste">
            <h3>Con quién</h3>
            <div className="elecciones">
              <button aria-pressed={conPareja} disabled={!pareja.acepta} onClick={() => setCon(true)}><strong>Con {nombre}</strong><small>{pareja.acepta ? 'Se va contigo. Tendrá que buscar trabajo allí' : 'No quiere irse. Si estuvierais más unidos, quizá sí'}</small></button>
              <button aria-pressed={!conPareja} onClick={() => setCon(false)}><strong>Sin {nombre}</strong><small>La relación terminará</small></button>
            </div>
          </div>
        )}

        {alli && casa && (
          <div className="ajuste">
            <h3>Dónde vivirás</h3>
            <DondeViviras key={donde} alli={alli} valor={casa} alElegir={(x) => setElegida({ donde, casa: x })} />
          </div>
        )}

        {plan && <>
          <Datos datos={[
            ...(casa && alli ? [['Vivirás en', nombreMorada(alli, casa)]] as [string, string][] : []),
            ['El viaje', enMoneda(mundo, plan.coste)], ...(casa ? [[casa.como === 'comprar' ? 'Firmar la compra' : 'Entrar en la casa', entrada ? enMoneda(mundo, entrada) : 'Nada'], ['Pagas en total', <b key="t">{enMoneda(mundo, plan.coste + entrada)}</b>]] as [string, ReactNode][] : []),
            ...(plan.acompanan.length ? [['Va contigo', unir(plan.acompanan.map((x) => persona(mundo, x).nombre))]] as [string, string][] : []),
            ...(plan.seQuedan.length ? [['Se queda aquí', unir(plan.seQuedan.map((x) => persona(mundo, x).nombre))]] as [string, string][] : []),
            ...(deja.length ? [['Dejas atrás', mayuscula(unir(deja))]] as [string, string][] : []),
          ]} />
          {cambiaPais && <p className="tranquilo antes">Tu dinero no se cambia: si tienes {enMoneda(mundo, mundo.datos.dinero.efectivo)}, allí tendrás {conDestino(pais, mundo.datos.dinero.efectivo)}.</p>}
          {(plan.motivo ?? noCasa) && <p className="impide">{plan.motivo ?? noCasa}.</p>}
          <button className="boton principal" disabled={!!plan.motivo || !casa || !!noCasa} onClick={() => setConfirmar(true)}>{via === 'asilo' ? 'Pedir asilo en' : 'Mudarte a'} {ciudadPorId(id).nombre}</button>
        </>}
        {confirmar && plan && via && casa && (
          <Dialogo titulo={`¿Mudarte a ${ciudadPorId(id).nombre}?`} alCerrar={() => setConfirmar(false)}>
            <p>{deja.length ? `Dejarás ${unir(deja)}. ` : ''}{plan.seQuedan.length ? `${unir(plan.seQuedan.map((x) => persona(mundo, x).nombre))} se ${plan.seQuedan.length === 1 ? 'queda' : 'quedan'} aquí. ` : ''}Con quien se quede hablarás menos y os iréis enfriando.</p>
            <div className="acciones">
              <button className="boton principal" onClick={() => { alCambiar(emigrar(mundo, id, via, conPareja, casa)); alVolver(); }}>Mudarte</button>
              <button className="boton suave" onClick={() => setConfirmar(false)}>Quedarte</button>
            </div>
          </Dialogo>
        )}
      </>}
    </section>
  );
}

/** Dónde vives, de dónde vienes, qué idiomas hablas y a dónde puedes irte. */
export function TuLugar({ mundo, alCambiar }: Props) {
  const [mudando, setMudando] = useState(false);
  const yo = protagonista(mundo), d = mundo.datos.residencia, c = ciudadPorId(yo.ciudadId), pais = paisPorId(yo.paisId), viva = !yo.fallecimiento, edad = edadDe(mundo, yo);
  const { origen, holgura } = mundo.datos.cuna, idiomas = Object.entries(d.idiomas).filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]);
  const idiomaPendiente = dominio(mundo, pais.idioma) < 95;
  if (mudando && viva) return <Mudarse mundo={mundo} alCambiar={alCambiar} alVolver={() => setMudando(false)} />;
  return (
    <>
      <section>
        <h2>{[...new Set([c.nombre, pais.nombre])].join(', ')} <Bandera pais={pais.id} /></h2>
        <Ficha mundo={mundo} ciudadId={c.id} />
        <Normas mundo={mundo} paisId={pais.id} />
        {viva && (edad >= 18 ? <button className="boton principal antes" onClick={() => setMudando(true)}>Mudarte a otra ciudad o país</button> : <p className="tranquilo antes">Podrás mudarte por tu cuenta a los 18 años.</p>)}
      </section>
      {viva && estudiosCerrados(mundo) && edad >= 11 && !mundo.datos.estudios.curso && <PorTuCuenta mundo={mundo} alCambiar={alCambiar} />}
      <section>
        <h2>De dónde vienes</h2>
        <dl className="datos">
          {origen && <div><dt>Al nacer</dt><dd>{ORIGENES[origen].nombre}</dd></div>}
          {viva && edad < 18 && <div><dt>En casa, ahora</dt><dd>{HOLGURAS[holgura].nombre}<small>{HOLGURAS[holgura].detalle}</small></dd></div>}
          <div><dt>Nacionalidad</dt><dd>{d.nacionalidades.map((x) => <span className="con-bandera" key={x}><Bandera pais={x} />{paisPorId(x).nombre}</span>)}</dd></div>
        </dl>
      </section>
      <section>
        <h2>Los idiomas que hablas</h2>
        <div className="atributos">{idiomas.map(([x, n]) => <Medidor key={x} nombre={mayuscula(x)} valor={Math.round(n)} texto={nivelIdioma(n)} />)}</div>
        {viva && <p className="tranquilo antes">{idiomaPendiente ? `Viviendo aquí aprendes ${pais.idioma} poco a poco. ` : ''}Para estudiar un idioma, ve a Actividades, Idiomas.</p>}
      </section>
      {viva && repartidos(mundo).length > 0 && (
        <section>
          <h2>Los tuyos en otros países</h2>
          <Datos datos={repartidos(mundo).slice(0, 12).map((id) => [`${persona(mundo, id).nombre}, tu ${etiqueta(mundo, id)}`, <><Bandera pais={persona(mundo, id).paisId} /> {nombreLugar(persona(mundo, id).ciudadId)}</>])} />
        </section>
      )}
      <section>
        <h2>Donde has vivido</h2>
        <ol className="historia">{d.historial.toReversed().map((h, i) => <li key={i}><small>{h.desde}</small><p>{nombreLugar(h.ciudadId)} <Bandera pais={ciudadPorId(h.ciudadId).paisId} /></p></li>)}</ol>
      </section>
    </>
  );
}
