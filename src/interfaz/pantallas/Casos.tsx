import { useState } from 'react';
import { PENAS, type Juicio, type Pena } from '../../datos/juicios';
import type { Mundo } from '../../motor/tipos';
import { resolverCaso } from '../../sistemas';
import { casoDe, energiaCaso, juicioDe, motivoNoCaso, oficioDeCaso, valorar, type CasoDeHoy } from '../../sistemas/casos';
import { costeEnergia } from '../../sistemas/energia';
import { Dialogo } from '../Dialogo';
import { Estampa } from '../Estampa';
import { Opciones } from '../Opciones';

const COMO = ['No ha salido bien', 'A medias', 'Buena decisión'] as const;
const Final = ({ vale, texto, alCerrar }: { vale: 0 | 1 | 2; texto: string; alCerrar: () => void }) => (
  <>
    <div className="veredicto" data-vale={vale} role="status"><strong>{COMO[vale]}</strong><p>{texto}</p></div>
    <div className="acciones"><button className="boton principal" autoFocus onClick={alCerrar}>Seguir</button></div>
  </>
);

function Caso({ caso, alElegir, alCerrar }: { caso: CasoDeHoy; alElegir: (i: number) => void; alCerrar: () => void }) {
  const [elegida, setElegida] = useState<number | null>(null), o = elegida === null ? null : caso.opciones[elegida]!;
  return (
    <Dialogo titulo={caso.titulo} alCerrar={alCerrar}>
      <p>{caso.historia}</p>
      <h3>Lo que sabes</h3>
      <ul className="pruebas">{caso.pistas.map((p) => <li key={p}>{p}</li>)}</ul>
      {o ? <><p className="tranquilo antes">{o.texto}.</p><Final vale={o.vale} texto={o.pasa} alCerrar={alCerrar} /></> : (
        <>
          <h3>Qué haces</h3>
          <div className="elecciones">{caso.opciones.map((x, i) => <button key={x.texto} onClick={() => { setElegida(i); alElegir(i); }}><strong>{x.texto}</strong></button>)}</div>
          <div className="acciones"><button className="boton suave" onClick={alCerrar}>Pensarlo más tarde</button></div>
        </>
      )}
    </Dialogo>
  );
}

function Vista({ j, alSentenciar, alCerrar }: { j: Juicio; alSentenciar: (quien: number, pena?: Pena) => void; alCerrar: () => void }) {
  const [quien, setQuien] = useState<number | null>(null), [pena, setPena] = useState<Pena>('media'), [hecho, setHecho] = useState(false);
  const vale = quien === null ? 0 : valorar(j, quien, pena);
  return (
    <Dialogo titulo={j.titulo} alCerrar={alCerrar}>
      <p>{j.historia}</p>
      <h3>Las pruebas</h3>
      <ul className="pruebas">{j.pruebas.map((p) => <li key={p}>{p}</li>)}</ul>
      {hecho ? (
        <>
          <p className="tranquilo antes">{quien! < 0 ? 'Has absuelto a todos.' : `Has condenado: ${j.acusados[quien!]!.quien.toLowerCase()}, con pena ${PENAS[pena].nombre.toLowerCase()}.`}</p>
          <Final vale={vale} texto={vale === 1 ? `${j.verdad} La pena que tocaba era ${PENAS[j.pena].nombre.toLowerCase()}.` : j.verdad} alCerrar={alCerrar} />
        </>
      ) : (
        <>
          <h3>A quién condenas</h3>
          <div className="elecciones">
            {j.acusados.map((a, i) => <button key={a.quien} aria-pressed={quien === i} onClick={() => setQuien(i)}><strong>{a.quien}</strong><small>{a.dice}</small></button>)}
            <button aria-pressed={quien === -1} onClick={() => setQuien(-1)}><strong>A nadie</strong><small>No hay pruebas suficientes</small></button>
          </div>
          {quien !== null && quien >= 0 && <div className="ajuste"><h3>Qué pena le pones</h3><Opciones<Pena> nombre="Pena" valor={pena} opciones={Object.entries(PENAS).map(([id, p]) => [id as Pena, p.nombre])} alElegir={setPena} /><p className="tranquilo">{PENAS[pena].detalle}.</p></div>}
          <div className="acciones">
            <button className="boton principal" disabled={quien === null} onClick={() => { setHecho(true); alSentenciar(quien!, quien! < 0 ? undefined : pena); }}>Dictar sentencia</button>
            <button className="boton suave" onClick={alCerrar}>Aplazar la vista</button>
          </div>
        </>
      )}
    </Dialogo>
  );
}

/** Un caso de tu oficio: se lee, se decide y se ve qué pasa. */
export function Casos({ mundo, propio, alCambiar }: { mundo: Mundo; propio: boolean; alCambiar: (m: Mundo) => void }) {
  // Lo que se está viendo no cambia aunque el año ya cuente la decisión.
  const [abierto, setAbierto] = useState<{ caso?: CasoDeHoy; juicio?: Juicio; oficio: string } | null>(null), quien = oficioDeCaso(mundo, propio);
  if (!quien && !abierto) return null;
  const oficio = abierto?.oficio ?? quien!.oficio, juez = oficio === 'juez', no = motivoNoCaso(mundo, oficio), d = mundo.datos.casos, cerrar = () => setAbierto(null);
  const [n, bien] = juez ? [d?.juicios ?? 0, d?.justos ?? 0] : [d?.hechos ?? 0, d?.acertados ?? 0], hoy = juez ? juicioDe(mundo) : casoDe(mundo, oficio);
  return (
    <div className="ajuste">
      <h3>{juez ? 'Tus juicios' : 'Un caso para ti'}</h3>
      <div className="elecciones">
        <button disabled={!!no} onClick={() => setAbierto(juez ? { juicio: juicioDe(mundo), oficio } : { caso: casoDe(mundo, oficio), oficio })}>
          <Estampa de={juez ? 'balanza' : 'lupa'} /><strong>{no ? (juez ? 'Sala cerrada' : 'Caso cerrado') : hoy.titulo}</strong>
          <small>{no ?? `${hoy.historia} Energía: ${costeEnergia(mundo, energiaCaso(oficio))}`}</small>
        </button>
      </div>
      {n > 0 && <p className="tranquilo antes">{juez ? `Has dictado ${n} ${n === 1 ? 'sentencia' : 'sentencias'}; ${bien} ${bien === 1 ? 'justa' : 'justas'} del todo.` : `Has resuelto ${n} ${n === 1 ? 'caso' : 'casos'}; ${bien} muy bien.`}</p>}
      {abierto?.caso && <Caso caso={abierto.caso} alElegir={(i) => alCambiar(resolverCaso(mundo, oficio, i))} alCerrar={cerrar} />}
      {abierto?.juicio && <Vista j={abierto.juicio} alSentenciar={(q, pena) => alCambiar(resolverCaso(mundo, oficio, q, pena))} alCerrar={cerrar} />}
    </div>
  );
}
