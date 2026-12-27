import { useRef, useState, useSyncExternalStore } from 'react';
import { CALIDADES, DECORABLES, ESTILOS, LIBRES, NOMBRE_CUARTO, ORDEN_LIBRES, type AccionCasa, type Calidad, type Cuarto, type Estilo, type Libre } from '../../datos/interior';
import { medioDe, vehiculoPorId } from '../../datos/vehiculos';
import { fachada } from '../../dibujos/hogar.mjs';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { acogerEnCasa, cambiarMuebles, decorarCuarto, despedirHuesped, hacerEnCasa, montarCuarto } from '../../sistemas';
import {
  accionesDe, casaActual, costeCuarto, costeEstilo, costeMuebles, huecosLibres, huespedDe, interiorDe, libresDe, medidasCasa, motivoNoAcoger, motivoNoCuarto, motivoNoDecorar, motivoNoMuebles, paraAcoger, paraInvitar, puedesTocar, type Medidas,
} from '../../sistemas/interior';
import { enMoneda } from '../../sistemas/textos';
import { etiqueta, vinculoCon } from '../../sistemas/vinculos';
import { antiguedad, mejorasDe } from '../../sistemas/viviendas';
import { Dialogo } from '../Dialogo';
import { Medidor, palabra } from '../Medidor';
import { FiestaEnCasa } from '../pantallas/actividades/FiestaEnCasa';
import { Fila, propio } from '../pantallas/patrimonio/piezas';
import { Dibujo, figura } from './Escenario';
import { Habitacion } from './Habitacion';
import { MURO, tuHogar, type CuartoVisto } from './hogar';
import { Lugar } from './Lugar';

const angosta = matchMedia('(max-width: 720px)');
const useAngosta = () => useSyncExternalStore((f) => { angosta.addEventListener('change', f); return () => angosta.removeEventListener('change', f); }, () => angosta.matches);
const lista = (l: string[]) => l.join(', ').replace(/, ([^,]*)$/, ' y $1');
const minuscula = (t: string) => t.replace(/^./, (x) => x.toLowerCase());
const LA: Partial<Record<Cuarto, string>> = { salon: 'el salón', cocina: 'la cocina', dormitorio: 'el dormitorio', ninos: 'el cuarto de los niños' };
const LUZ = { luces: '', foto: 1100 };

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void; alMascotas: () => void; alBienes: (parte: 'bienes' | 'subastas') => void }

/** Elegir a una persona para algo que se hace en casa. */
function ElegirPersona({ mundo, titulo, gente, vacio, alElegir, alCerrar }: { mundo: Mundo; titulo: string; gente: string[]; vacio: string; alElegir: (id: string) => void; alCerrar: () => void }) {
  return (
    <Dialogo titulo={titulo} alCerrar={alCerrar}>
      {gente.length ? (
        <ul className="listado elegir-persona">
          {gente.map((id) => { const p = persona(mundo, id); return <Fila key={id} titulo={`${p.nombre} ${p.apellidos.split(' ')[0]}`} detalle={`${etiqueta(mundo, id)}, ${edadDe(mundo, p)} años`.replace(/^./, (l) => l.toUpperCase())} estado={undefined} precio={palabra(vinculoCon(mundo, id)!.cercania, ['Muy cerca', 'Cerca', 'Os conocéis', 'Distante'])} boton="Elegir" etiqueta={`Elegir a ${p.nombre}`} alPulsar={() => alElegir(id)} />; })}
        </ul>
      ) : <p className="tranquilo">{vacio}</p>}
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Cancelar</button></div>
    </Dialogo>
  );
}

const TextoEspacio = ({ caben, sois }: Medidas) => (caben >= sois ? `Suficiente para ${caben}` : `Pequeña para ${sois}`);

/** Lo que hay y lo que puedes hacer en la habitación elegida. */
function Panel({ visto, mundo, alCambiar, alAbrirPersona, alMascotas, alBienes }: Props & { visto: CuartoVisto }) {
  const [invita, setInvita] = useState<AccionCasa | null>(null), [acoge, setAcoge] = useState(false);
  const { cuarto, gente, animales } = visto, yo = protagonista(mundo), edad = edadDe(mundo, yo), i = interiorDe(mundo), m = medidasCasa(mundo), huesped = huespedDe(mundo);
  const mio = cuarto === 'ninos' && edad < 14, titulo = mio ? 'Tu cuarto' : NOMBRE_CUARTO[cuarto], tuyas = mundo.datos.mascotas.tuyas.filter((x) => animales.includes(x.id)), coches = mundo.datos.bienes.vehiculos.filter((v) => medioDe(v.modelo) === 'tierra');
  const otros = gente.filter((id) => id !== yo.id), acciones = accionesDe(mundo, cuarto), anios = mundo.anio - i.muebles.desde, amuebla = motivoNoMuebles(mundo, 'buenos') !== 'Los muebles no son tuyos' && edad >= 18;
  return (
    <div className="panel-cuarto" aria-live="polite">
      <h3>{titulo}</h3>
      {gente.length + tuyas.length > 0 && (
        <p className="aqui">Aquí {gente.length + tuyas.length > 1 && !gente.includes(yo.id) ? 'están' : gente.includes(yo.id) ? 'estás tú' : 'está'}{otros.length + tuyas.length > 0 && (gente.includes(yo.id) ? ', con ' : ' ')}{[
          ...otros.map((id) => (vinculoCon(mundo, id) ? <button key={id} type="button" className="en-frase" onClick={() => alAbrirPersona(id)} aria-label={`${persona(mundo, id).nombre}, ${etiqueta(mundo, id)}, ${edadDe(mundo, persona(mundo, id))} años`}>{persona(mundo, id).nombre}</button> : <b key={id}>{persona(mundo, id).nombre}</b>)),
          ...tuyas.map((x) => <button key={`m${x.id}`} type="button" className="en-frase" onClick={alMascotas}>{x.nombre}</button>),
        ].flatMap((x, k, l) => (k === 0 ? [x] : [k === l.length - 1 ? ' y ' : ', ', x]))}.</p>
      )}
      {cuarto === 'garaje' && <p className="aqui">{coches.length ? `Aquí guardas ${lista(coches.map((v) => vehiculoPorId(v.modelo).nombre))}.` : 'Está vacío. Aquí se verá lo que conduzcas.'} {coches.length > 0 && <button type="button" className="en-frase" onClick={() => alBienes('bienes')}>Ver tus vehículos</button>}</p>}
      {cuarto === 'cosas' && <p className="aqui"><button type="button" className="en-frase" onClick={() => alBienes(mundo.datos.coleccion.piezas.length ? 'subastas' : 'bienes')}>Ver todo lo que has reunido</button></p>}
      {!acciones.length && cuarto !== 'salon' && !puedesTocar(mundo, cuarto) && !['garaje', 'cosas', 'invitados'].includes(cuarto) && <p className="aqui">{cuarto === 'dormitorio' && edad < 14 ? 'Aquí duermen los mayores.' : 'De momento no hay nada que hacer aquí.'}</p>}
      {(acciones.length > 0 || cuarto === 'salon') && (
        <ul className="listado">
          {acciones.map(({ a, coste, motivo }) => (
            <Fila key={a.id} titulo={a.nombre} detalle={a.detalle} motivo={motivo} {...(coste && { precio: enMoneda(mundo, coste) })} boton={/ya lo has hecho/i.test(motivo ?? '') ? 'Hecho' : 'Elegir'} etiqueta={a.nombre}
              alPulsar={() => (a.con === 'invita' ? setInvita(a) : alCambiar(hacerEnCasa(mundo, a.id)))} />
          ))}
          {cuarto === 'salon' && <FiestaEnCasa mundo={mundo} alCambiar={alCambiar} />}
        </ul>
      )}
      {invita && <ElegirPersona mundo={mundo} titulo={invita.nombre} gente={paraInvitar(mundo)} vacio="Aún no tienes a quién invitar." alCerrar={() => setInvita(null)} alElegir={(id) => { setInvita(null); alCambiar(hacerEnCasa(mundo, invita.id, id)); }} />}

      {DECORABLES.includes(cuarto) && puedesTocar(mundo, cuarto) && edad >= 8 && (
        <section>
          <h4>Decorar {mio ? 'tu cuarto' : LA[cuarto]}</h4>
          <p>Lo que elijas se ve en la casa.{mundo.datos.dinero.vivienda === 'alquiler' && ' Al ser de alquiler, tiene que aceptarlo el dueño.'}{mundo.datos.dinero.vivienda === 'familia' && edad < 18 && ' Lo paga tu familia, si puede.'}</p>
          <div className="estilos" role="group" aria-label="Estilo">
            {(Object.keys(ESTILOS) as Estilo[]).map((e) => {
              const puesto = visto.estilo === e, no = motivoNoDecorar(mundo, cuarto, e);
              return (
                <button key={e} type="button" aria-pressed={puesto} disabled={!puesto && !!no} title={!puesto && no ? no : undefined} onClick={() => !puesto && alCambiar(decorarCuarto(mundo, cuarto, e))}>
                  <Habitacion cuarto={cuarto} ancho={3.9} estilo={e} />
                  <b>{ESTILOS[e].nombre}</b><small>{puesto ? 'Así está ahora' : enMoneda(mundo, costeEstilo(mundo, cuarto, e))}</small>
                </button>
              );
            })}
          </div>
          {(() => { const no = (Object.keys(ESTILOS) as Estilo[]).filter((e) => visto.estilo !== e).map((e) => motivoNoDecorar(mundo, cuarto, e)); return no.every(Boolean) && propio(no[0]!) ? <p className="falta">{no[0]}.</p> : null; })()}
        </section>
      )}
      {cuarto === 'salon' && amuebla && (
        <section>
          <h4>Muebles</h4>
          <p>{CALIDADES[i.muebles.calidad].nombre}, {anios > 0 ? `con ${anios} ${anios === 1 ? 'año' : 'años'}` : 'recién comprados'}. Se gastan con el tiempo.</p>
          <ul className="listado">
            {(Object.keys(CALIDADES) as Calidad[]).map((q) => {
              const suma = medidasCasa(mundo, { calidad: q }).comodidad - m.comodidad;
              return suma <= 0 ? null : <Fila key={q} titulo={i.muebles.calidad === q ? `Cambiarlos por otros ${CALIDADES[q].nombre.toLowerCase()}` : `Comprarlos ${CALIDADES[q].nombre.toLowerCase()}`} detalle={`Comodidad +${suma}`} motivo={motivoNoMuebles(mundo, q)} precio={enMoneda(mundo, costeMuebles(mundo, q))} boton="Comprar" etiqueta={`Comprar muebles ${CALIDADES[q].nombre.toLowerCase()}`} alPulsar={() => alCambiar(cambiarMuebles(mundo, q))} />;
            })}
          </ul>
        </section>
      )}
      {(cuarto === 'salon' || cuarto === 'invitados') && (
        <section>
          <h4>Quién vive aquí</h4>
          <p>{m.sois === 1 ? 'De momento, solo tú.' : `Sois ${m.sois}.`}{huesped ? ` En el cuarto de invitados está ${persona(mundo, huesped).nombre}.` : edad >= 18 && huecosLibres(mundo) > 0 && !libresDe(mundo).includes('invitados') ? ' Con un cuarto de invitados podrías pedirle a alguien que venga a vivir contigo.' : ''}</p>
          {libresDe(mundo).includes('invitados') && (huesped
            ? <button className="boton" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => alCambiar(despedirHuesped(mundo))}>Pedirle que se vaya</button>
            : <button className="boton" disabled={!!motivoNoAcoger(mundo)} onClick={() => setAcoge(true)}>Pedirle a alguien que venga</button>)}
          {acoge && <ElegirPersona mundo={mundo} titulo="¿Quién viene a vivir contigo?" gente={paraAcoger(mundo)} vacio="Hace falta alguien cercano, mayor de edad y de tu ciudad." alCerrar={() => setAcoge(false)} alElegir={(id) => { setAcoge(false); alCambiar(acogerEnCasa(mundo, id)); }} />}
        </section>
      )}
    </div>
  );
}

/** Qué poner en las habitaciones que sobran. */
function Libres({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (mundo: Mundo) => void }) {
  const [cambia, setCambia] = useState<Libre | null>(null), caben = huecosLibres(mundo), puestas = libresDe(mundo), quedan = caben - puestas.length;
  if (!caben || edadDe(mundo, protagonista(mundo)) < 18) return null;
  const poner = (l: Libre) => (quedan > 0 ? alCambiar(montarCuarto(mundo, l)) : setCambia(l));
  return (
    <section>
      <h2>¿Te sobra una habitación? Tú decides qué poner</h2>
      <p className="tranquilo">{quedan > 1 ? `Te quedan ${quedan} habitaciones libres.` : quedan === 1 ? 'Te queda una habitación libre.' : 'Ya las tienes todas ocupadas, pero puedes cambiar una por otra.'}</p>
      <ul className="libres">
        {ORDEN_LIBRES.map((l) => {
          const f = LIBRES[l], ya = puestas.includes(l), no = ya ? null : motivoNoCuarto(mundo, l, quedan > 0 ? undefined : puestas[0]);
          return (
            <li key={l}>
              <Habitacion cuarto={l} ancho={3.6} />
              <div><h3>{f.nombre}</h3><p>{f.que}</p><p className="mejora">{f.mejora}</p>{propio(no) && <p className="falta">{propio(no)}</p>}
                {ya ? <span className="puesta">Ya está en tu casa</span> : <button className="boton" disabled={!!no} aria-label={`Poner ${minuscula(f.nombre)}`} onClick={() => poner(l)}>{quedan > 0 ? 'Ponerlo' : 'Cambiar por otra'}, {enMoneda(mundo, costeCuarto(mundo, l))}</button>}
              </div>
            </li>
          );
        })}
      </ul>
      {cambia && (
        <Dialogo titulo="¿Qué habitación cambias?" alCerrar={() => setCambia(null)}>
          <ul className="listado">{puestas.map((x) => <Fila key={x} titulo={LIBRES[x].nombre} detalle={x === 'invitados' && huespedDe(mundo) ? 'Alguien vive en ella' : LIBRES[x].mejora} motivo={x === 'invitados' && huespedDe(mundo) ? 'Está ocupada' : null} boton="Cambiar" etiqueta={`Cambiar ${minuscula(LIBRES[x].nombre)}`} alPulsar={() => { setCambia(null); alCambiar(montarCuarto(mundo, cambia, x)); }} />)}</ul>
          <div className="acciones"><button className="boton suave" onClick={() => setCambia(null)}>Cancelar</button></div>
        </Dialogo>
      )}
    </section>
  );
}

/** Tu casa por dentro: tocas una habitación y ves lo que puedes hacer en ella. */
export function CasaPorDentro(props: Props) {
  const { mundo, alCambiar } = props, estrecha = useAngosta(), h = tuHogar(mundo, estrecha), [elegida, setElegida] = useState<Cuarto>('salon'), panel = useRef<HTMLDivElement>(null);
  if (h.donde !== 'casa') {
    const { companero } = mundo.datos.prision;
    return <section className="hogar"><h2>{h.titulo}</h2><div className="marco-escena"><Lugar lugar={h.donde} gente={[figura(mundo, mundo.protagonistaId), h.donde === 'celda' && companero ? figura(mundo, companero) : null]} /></div></section>;
  }
  const suya = casaActual(mundo), menor = edadDe(mundo, protagonista(mundo)) < 14, todos = h.plantas.flat(), visto = todos.find((x) => x.cuarto === elegida) ?? todos.find((x) => x.cuarto === 'salon')!, m = medidasCasa(mundo);
  const alto = h.plantas.length * (260 + MURO) + 4, f = fachada(h.ancho, alto, h.tejado, estrecha ? 26 : 120, suya?.id ?? 3), pc = (n: number, de: number) => `${(n / de) * 100}%`;
  const coche = mundo.datos.bienes.vehiculos.find((v) => medioDe(v.modelo) === 'tierra')?.modelo;
  return (
    <>
      <section className="hogar">
        <h2>Tu casa por dentro</h2>
        <p className="situacion">{h.titulo}{suya && `. ${antiguedad(mundo, suya)}`}. Toca una habitación para ver lo que puedes hacer en ella.</p>
        <div className="dentro-casa">
          <div className="corte-casa">
            <div className="edificio" role="group" aria-label="Habitaciones" style={{ aspectRatio: `${f.ancho} / ${f.alto}` }}>
              <Dibujo clase="por-fuera" vista={f.vista} corte="none" s={f.dibujo} bulto={LUZ} />
              {h.plantas.map((p, i) => { let x = 0; return p.map((v) => {
                const izq = x; x += v.ancho * 100 + MURO;
                const nombre = v.cuarto === 'ninos' && menor ? 'Tu cuarto' : NOMBRE_CUARTO[v.cuarto];
                return (
                  <button key={v.cuarto} type="button" className="cuarto" aria-pressed={v === visto} onClick={() => { setElegida(v.cuarto); requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); }} style={{ left: pc(izq - f.x0, f.ancho), top: pc(8 + i * (260 + MURO) - f.y0, f.alto), width: pc(v.ancho * 100, f.ancho), height: pc(260, f.alto) }}>
                    <Habitacion cuarto={v.cuarto} ancho={v.ancho} estilo={v.estilo} gente={v.gente.map((id) => figura(mundo, id)).filter((g) => g !== null)} coche={coche} piscina={!!suya && mejorasDe(suya).includes('piscina')} cosas={h.cosas}
                      animales={v.animales.map((id) => { const a = mundo.datos.mascotas.tuyas.find((y) => y.id === id)!; return [a.especie, a.raza ?? '']; })} />
                    <b>{nombre}</b>
                  </button>
                );
              }); })}
            </div>
            <div className="medidores">
              <Medidor nombre="Comodidad" valor={m.comodidad} texto={palabra(m.comodidad, ['Muy cómoda', 'Cómoda', 'Poco cómoda', 'Incómoda'])} />
              <Medidor nombre="Decoración" valor={m.decoracion} texto={palabra(m.decoracion, ['Preciosa', 'Bonita', 'Sencilla', 'Desangelada'])} />
              <Medidor nombre="Espacio" valor={m.espacio} texto={TextoEspacio(m)} />
            </div>
          </div>
          <div ref={panel} className="al-lado"><Panel key={visto.cuarto} visto={visto} {...props} /></div>
        </div>
      </section>
      <Libres mundo={mundo} alCambiar={alCambiar} />
    </>
  );
}
