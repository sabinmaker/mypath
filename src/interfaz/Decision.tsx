import { useEffect, useRef, useState } from 'react';
import type { Momento } from '../datos/sucesos';
import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { figura } from './escenas/Escenario';
import { Lugar } from './escenas/Lugar';
import { genteDeDecision, lugarDeDecision } from './escenas/lugares';
import { Estampa } from './Estampa';
import { dibujoDeOpcion } from './estampas/tablas';
import { Medidor, palabra } from './Medidor';
import { Categoria } from './Momento';
import { CuadroPartido, partidoEnMarcha, Pista } from './Partido';
import { FILAS } from '../datos/vista';
import { borroso } from '../sistemas/vista';
import { medidasDecision, temaDecision, tituloDecision } from './temas';
import { suena } from './sonidos';
import { nombreRasgo } from './textos';

const DONDE: Record<Momento, string> = {
  viaje: 'Ha surgido durante el viaje.', vacaciones: 'Ha surgido durante las vacaciones.', restaurante: 'Ha surgido mientras cenabas fuera.', deporte: 'Ha surgido mientras hacías deporte.',
  fiesta: 'Ha surgido en mitad de la noche.', trabajo: 'Ha surgido en el trabajo.', entrevista: 'Ha surgido en la entrevista.', cultura: 'Ha surgido mientras lo pasabas bien.', arte: 'Ha surgido por tu afición.',
  estudio: 'Ha surgido por tu afición.', naturaleza: 'Ha surgido al aire libre.', casa: 'Ha surgido en casa.', solidario: 'Ha surgido mientras ayudabas.', juego: 'Ha surgido en plena partida.', descanso: 'Ha surgido mientras descansabas.', mascota: 'Ha surgido en pleno paseo.', redes: 'Ha surgido mientras publicabas.', compras: 'Ha surgido mientras comprabas.',
};

/** Una lista de la que se puede elegir a varias personas. Al principio están todas marcadas. */
function Varias({ gente, alDecidir }: { gente: { id: string; texto: string; detalle?: string }[]; alDecidir: (opcionId: string) => void }) {
  const [van, setVan] = useState(gente.map((x) => x.id)), todas = van.length === gente.length;
  const poner = (id: string) => setVan(van.includes(id) ? van.filter((x) => x !== id) : [...van, id]);
  return (
    <fieldset className="varias">
      <legend>A quién vas a ver</legend>
      <button type="button" className="boton suave" onClick={() => setVan(todas ? [] : gente.map((x) => x.id))}>{todas ? 'Quitar a todos' : 'Marcar a todos'}</button>
      <ul>{gente.map((x) => <li key={x.id}><label className="casilla"><input type="checkbox" checked={van.includes(x.id)} onChange={() => poner(x.id)} /><span>{x.texto}{x.detalle && <small>{x.detalle}</small>}</span></label></li>)}</ul>
      <button type="button" className="boton principal" disabled={!van.length} onClick={() => alDecidir(todas ? 'todos' : `ver:${van.join(',')}`)}>{!van.length ? 'Marca a alguien' : todas ? 'Ver a todos' : van.length === 1 ? 'Ver a 1 persona' : `Ver a ${van.length} personas`}</button>
    </fieldset>
  );
}

const ABRIR = 'mypath:decidir';
/** Vuelve a abrir lo que se dejó para luego. */
export const abrirDecision = () => void window.dispatchEvent(new Event(ABRIR));

/** Lo que hay que decidir, en un cuadro en el centro. Se puede dejar para luego y mirar lo que haga falta. `paso` es lo que acaba de contar la decisión anterior, si iban seguidas. */
export function Decision({ mundo, espera, paso, alDecidir }: { mundo: Mundo; /** Antes hay otra cosa que ver. */ espera: boolean; paso: string | null; alDecidir: (opcionId: string) => void }) {
  const { pendiente } = mundo.datos.sucesos, caja = useRef<HTMLDialogElement>(null), titulo = useRef<HTMLHeadingElement>(null);
  const clave = pendiente ? `${mundo.anio}-${pendiente.sucesoId}-${pendiente.texto}` : null, [luego, setLuego] = useState<string | null>(null), abierta = !!pendiente && !espera && luego !== clave;
  useEffect(() => { const d = caja.current; if (!abierta || !d) return; if (!d.open) d.showModal(); return () => d.close(); }, [abierta]);
  useEffect(() => { const abre = () => setLuego(null); window.addEventListener(ABRIR, abre); return () => window.removeEventListener(ABRIR, abre); }, []);
  // En cada paso se empieza a leer por el título, y ninguna respuesta queda pulsada sin querer.
  useEffect(() => { if (abierta) { suena('cuadro'); caja.current?.scrollTo(0, 0); titulo.current?.focus({ preventScroll: true }); } }, [clave, abierta]);
  if (!pendiente) return null;
  if (!abierta) return espera ? null : <section className="por-decidir"><p><strong>{tituloDecision(pendiente)}</strong>Queda por decidir. Hasta entonces no se puede pasar de año.</p><button className="boton principal" onClick={() => setLuego(null)}>Decidir ahora</button></section>;
  const letra = pendiente.origen === 'vista' ? /^letra:(\d):(.)$/.exec(pendiente.sucesoId) : null;
  const lugar = lugarDeDecision(mundo, pendiente), medidas = medidasDecision(mundo, pendiente), dejar = () => setLuego(clave), partido = partidoEnMarcha(mundo);
  if (partido) return (
    <dialog ref={caja} className="cuadro decidir en-juego" aria-labelledby="pregunta" aria-describedby="suceso" onCancel={(e) => { e.preventDefault(); dejar(); }}>
      <CuadroPartido mundo={mundo} partido={partido} titulo={titulo} texto={pendiente.texto} alDecidir={alDecidir} />
      <div className="al-pie"><button className="boton suave" onClick={() => alDecidir('solo')}>Que se juegue solo</button><button className="boton suave" onClick={dejar}>Seguir luego</button></div>
    </dialog>
  );
  return (
    <dialog ref={caja} className="cuadro decidir" aria-labelledby="pregunta" aria-describedby="suceso" onCancel={(e) => { e.preventDefault(); dejar(); }}>
      {letra ? <div className="cartel"><b style={{ fontSize: FILAS[Number(letra[1])]!, filter: `blur(${borroso(mundo, Number(letra[1]))}em)` }} role="img" aria-label={`Una letra del cartel, en la fila ${Number(letra[1]) + 1}`}>{letra[2]}</b></div>
        : pendiente.sucesoId.startsWith('cancha-') && mundo.datos.atleta.deporte ? <Pista mundo={mundo} deporte={mundo.datos.atleta.deporte} final={null} />
        : <Lugar key={lugar} lugar={lugar} delante gente={genteDeDecision(mundo, pendiente, lugar).map((id) => figura(mundo, id))} />}
      <section className="cuenta decision" key={clave}>
      <Categoria tema={temaDecision(mundo, pendiente)} />
      <h2 id="pregunta" ref={titulo} tabIndex={-1}>{tituloDecision(pendiente)}</h2>
      {paso && <p className="paso">{paso}</p>}
      <p id="suceso">{pendiente.texto}{pendiente.momento && <small>{DONDE[pendiente.momento]}</small>}</p>
      {!letra && <div className="medidas">
        {medidas.map((m) => (m.tipo === 'medidor' ? <Medidor key={m.nombre} nombre={m.nombre} valor={m.valor} texto={palabra(m.valor, m.nombre === 'Su humor' ? ['Muchísimo', 'Mucho', 'Lo normal', 'Poco'] : ['Muy alta', 'Alta', 'Baja', 'Muy baja'])} /> : <p key={m.nombre} className="cuenta"><span>{m.nombre}</span><b>{m.valor}</b></p>))}
      </div>}
      {pendiente.varias && <Varias gente={pendiente.varias} alDecidir={alDecidir} />}
      <div className={letra ? 'caminos letras' : 'caminos'}>
        {pendiente.opciones.filter((o) => !pendiente.varias || o.id !== 'todos').map((o) => { const dibujo = dibujoDeOpcion(pendiente.origen, pendiente.sucesoId, o.id); return (
          <button key={o.id} className={dibujo ? 'con-dibujo' : undefined} disabled={!!o.no} onClick={() => alDecidir(o.id)}>
            {dibujo && <Estampa de={dibujo} />}{dibujo ? <span>{o.texto}</span> : o.texto}{(o.no ?? o.detalle) && <small>{o.no ? `${o.detalle ? `${o.detalle}. ` : ""}${o.no}` : o.detalle}</small>}{o.rasgo && <small>Por ser {nombreRasgo(o.rasgo, protagonista(mundo).sexo).toLowerCase()}</small>}
          </button>
        ); })}
      </div>
      </section>
      <button className="boton suave luego" onClick={dejar}>Decidir luego</button>
    </dialog>
  );
}
