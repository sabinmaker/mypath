import { useState } from 'react';
import { deportePorId, type DeporteId } from '../../datos/deportes/deportes';
import { coloresSeleccion, conSeleccion, esOlimpico, nombreSeleccion, nombreTorneo, paisDeSeleccion, regionDe, sedeDe, torneosDe } from '../../datos/deportes/selecciones';
import { edadDe, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import * as juego from '../../sistemas';
import { sancionado } from '../../sistemas/atleta';
import { costeDopaje, motivoNoDoparse, seOfreceDopaje } from '../../sistemas/dopaje';
import { motivoNoSeleccion, nivelConvocatoria, nombreEquipo, textoPapel, tusSelecciones } from '../../sistemas/seleccion';
import { enMoneda } from '../../sistemas/textos';
import { Bandera } from '../Bandera';
import { Dialogo } from '../Dialogo';
import { Equipacion } from '../Equipacion';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void };
const METAL = { 1: 'Oro', 2: 'Plata', 3: 'Bronce' } as const;

/** Cómo se llama el apartado de tu selección, si tu deporte la tiene. */
export function tituloSeleccion(mundo: Mundo): string | null {
  const { deporte, seleccion } = mundo.datos.atleta, pais = seleccion?.pais ?? tusSelecciones(mundo)[0];
  return !deporte || !conSeleccion(deporte) || !pais ? null : seleccion?.pais ? `Selección de ${nombreSeleccion(pais, deporte)}` : 'Tu selección';
}
/** Igual, para el dopaje. */
export const tituloDopaje = (mundo: Mundo): string | null => (sancionado(mundo) ? 'Tu sanción' : seOfreceDopaje(mundo) && edadDe(mundo, protagonista(mundo)) >= 18 ? 'Doparte' : null);

/** Tu país: si te llaman, lo que has jugado con él y lo que viene. */
export function Seleccion({ mundo, alCambiar }: Props) {
  const at = mundo.datos.atleta, deporte = at.deporte;
  if (!deporte || !conSeleccion(deporte)) return null;
  const s = at.seleccion?.pais ? at.seleccion : null, posibles = tusSelecciones(mundo), pais = s?.pais ?? posibles[0], { sexo } = mundo.datos.deportes, muerto = !!protagonista(mundo).fallecimiento;
  if (!pais) return null;
  const vienen = [1, 2, 3, 4].flatMap((n) => torneosDe(deporte, sexo, mundo.anio + n).filter((t) => !t.joven && (t.fijos ? t.fijos.includes(pais) : !t.regiones || t.regiones.includes(regionDe(pais)))).map((t) => ({ t, anio: mundo.anio + n }))).filter((x, i, l) => l.findIndex((y) => y.t.id === x.t.id) === i).slice(0, 5);
  const oros = s?.torneos.filter((t) => t.gana).length ?? 0, no = motivoNoSeleccion(mundo), futbol = deporte === 'futbol';
  return (
    <section>
      <h2>{s ? <span className="club"><Bandera pais={paisDeSeleccion(pais)} />Selección de {nombreSeleccion(pais, deporte)}</span> : 'Tu selección'}</h2>
      {s ? <>
        <div className="ficha-club"><Equipacion club={{ id: `sel-${pais}`, nombre: nombreSeleccion(pais, deporte), colores: coloresSeleccion(pais), deporte }} />
          <dl className="datos">
            <div><dt>Contigo desde</dt><dd>{s.desde}{!s.absoluta && <small>Categorías inferiores</small>}</dd></div>
            {s.partidos > 0 && <div><dt>Partidos</dt><dd>{s.partidos}{futbol && <small>{s.goles} {s.goles === 1 ? 'gol' : 'goles'}</small>}</dd></div>}
            {s.absoluta && !s.fuera && <div><dt>Tu papel</dt><dd>{s.ultima >= mundo.anio ? textoPapel(mundo) : 'No te llamaron este año'}</dd></div>}
            {oros > 0 && <div><dt>Torneos ganados</dt><dd>{oros}</dd></div>}
          </dl>
        </div>
        {s.fuera && <p className="tranquilo">Dejaste la selección. No te llamarán mientras no digas que vuelves.</p>}
      </> : <p className="tranquilo">Todavía no te han llamado. {posibles.length > 1 ? 'Podrías jugar con' : 'Te correspondería'} {posibles.map((x) => `${nombreSeleccion(x, deporte)} (suelen pedir un nivel de ${nivelConvocatoria(mundo, x)})`).join(' o ')}.</p>}
      {s && s.torneos.length > 0 && <ul className="listado torneos-seleccion">{[...s.torneos].reverse().slice(0, 12).map((t, i) => (
        <li key={i}><span><strong>{t.nombre} de {t.anio}</strong><small>{nombreEquipo(t.pais, deporte, t.id)}</small>{t.marcas.length > 0 && <details><summary>Cómo fue</summary><ul>{t.marcas.map((m, k) => <li key={k}>{m}</li>)}</ul></details>}</span><span className="cifra"><b>{t.puesto}</b>{t.medalla && esOlimpico(t.id) && !['Oro', 'Plata', 'Bronce'].includes(t.puesto) && <small>{METAL[t.medalla]}</small>}</span></li>
      ))}</ul>}
      {vienen.length > 0 && !muerto && <details><summary>Próximos torneos</summary><dl className="explicados">{vienen.map(({ t, anio }) => <div key={t.id}><dt>{anio}</dt><dd>{t.nombre}{sedeDe(t.id, anio) ? `, en ${sedeDe(t.id, anio)}` : ''}</dd></div>)}</dl></details>}
      {s && !muerto && (at.equipo || at.individual) && <div className="opciones"><button className="boton suave" disabled={!!no} title={no ?? undefined} onClick={() => alCambiar(juego.conLaSeleccion(mundo, s.fuera ? 'vuelve' : 'renuncia'))}>{s.fuera ? 'Volver a la selección' : 'Dejar la selección'}</button></div>}
    </section>
  );
}

/** Los torneos de selecciones de los últimos años, juegues o no. */
export function GanadoresSelecciones({ mundo }: { mundo: Mundo }) {
  const todos = mundo.datos.deportes.selecciones ?? [], anios = [...new Set(todos.map((x) => x.anio))].sort((a, b) => b - a), mio = mundo.datos.atleta.deporte;
  return (
    <>
      <h2>Selecciones y Juegos Olímpicos</h2>
      {anios.slice(0, 8).map((anio, i) => <details key={anio} className="premios-de" open={i === 0}><summary>{anio}</summary><ol className="lideres">{todos.filter((x) => x.anio === anio).sort((a, b) => Number(b.deporte === mio) - Number(a.deporte === mio)).map((x) => (
        <li key={x.id + x.deporte} className={x.tu ? 'mio' : ''}><span>{nombreTorneo(x.id, x.deporte, x.anio)}<small>{deportePorId(x.deporte).nombre}</small></span><b>{x.quien && <>{x.quien}, </>}{nombreEquipo(x.pais, x.deporte as DeporteId, x.id)} <Bandera pais={paisDeSeleccion(x.pais)} /></b></li>
      ))}</ol></details>)}
    </>
  );
}

/** Doparse, o la sanción si ya te han pillado. */
export function Dopaje({ mundo, alCambiar }: Props) {
  const [seguro, setSeguro] = useState(false), d = mundo.datos.atleta.dopaje, sancion = sancionado(mundo), yo = protagonista(mundo);
  if (yo.fallecimiento) return null;
  if (sancion) return (
    <section><h2>Tu sanción</h2><p className="situacion">{sancion}.</p><p className="tranquilo">{d!.sancion!.hasta === null ? 'Puedes entrenar por gusto, pero no volverás a competir en ningún deporte.' : `Puedes seguir entrenando por tu cuenta. Volverás a poder competir con ${d!.sancion!.hasta! - yo.nacimiento.anio} años.`}</p></section>
  );
  if (!seOfreceDopaje(mundo) || edadDe(mundo, yo) < 18) return null;
  const no = motivoNoDoparse(mundo);
  return (
    <section>
      <h2>Doparte</h2>
      <p className="tranquilo">{d?.dosis ? 'Ahora mismo rindes por encima de lo tuyo. El año que viene se te irá casi todo. ' : 'Subes en todas las habilidades durante la próxima temporada. '}Es trampa, daña tu salud y te pueden hacer un control. Si te pillan, estarás años sin competir o no volverás.{d?.positivos ? ' Ya te sancionaron una vez: la próxima puede ser para siempre.' : ''}</p>
      <div className="opciones"><button className="boton delicado" disabled={!!no} onClick={() => setSeguro(true)}>{no ?? `Doparte, ${enMoneda(mundo, costeDopaje(mundo))}`}</button></div>
      {seguro && (
        <Dialogo titulo="¿Doparte?" alCerrar={() => setSeguro(false)}>
          <p>Cuesta {enMoneda(mundo, costeDopaje(mundo))}. Si das positivo, pierdes el contrato y los títulos de la temporada, y no podrás competir en varios años.</p>
          <div className="acciones"><button className="boton principal" onClick={() => { setSeguro(false); alCambiar(juego.doparse(mundo)); }}>Doparte</button><button className="boton suave" onClick={() => setSeguro(false)}>Cancelar</button></div>
        </Dialogo>
      )}
    </section>
  );
}
