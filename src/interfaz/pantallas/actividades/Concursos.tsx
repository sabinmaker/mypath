import { useState } from 'react';
import { CONCURSOS, type TipoConcurso } from '../../../datos/concursos';
import type { Mundo } from '../../../motor/tipos';
import { irACasting, pedirAyuda, plantarse, responderConcurso } from '../../../sistemas';
import { aseguradoHasta, escenaDe, ganadoHasta, motivoNoCasting, preguntaDe, premioDeRonda, premioFinal, probabilidadCasting } from '../../../sistemas/concursos';
import { enMoneda } from '../../../sistemas/textos';
import { Plato } from '../../escenas/Sala';
import { Dialogo } from '../../Dialogo';
import { Medidor, palabra } from '../../Medidor';
import { Fila, Gasto } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_CONCURSO } from '../../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }

function EnDirecto({ mundo, alCambiar }: Props) {
  const [sale, setSale] = useState(false);
  const p = mundo.datos.concursos.actual!, f = CONCURSOS[p.tipo], escena = escenaDe(p), lleva = p.tipo === 'preguntas' ? ganadoHasta(mundo, p.ronda) : 0, seguro = aseguradoHasta(mundo, p.ronda);
  return (
    <section>
      <h2>{f.nombre}</h2>
      <Plato mundo={mundo} tipo={p.tipo} anio={mundo.anio} />
      {p.ronda > 0 && p.cuenta && <p className="situacion" role="status">{p.cuenta}</p>}
      {p.pregunta ? (
        <>
          <div className="tapete pregunta">
            <p>Pregunta {p.ronda + 1} de {f.rondas}, por {enMoneda(mundo, premioDeRonda(mundo, p.ronda))}</p>
            <h3>{preguntaDe(p).texto}</h3>
            <div className="respuestas">
              {p.pregunta.orden.map((cual, i) => {
                const fuera = p.pregunta!.quitadas.includes(i);
                return <button key={i} disabled={fuera} onClick={() => alCambiar(responderConcurso(mundo, i))}><span>{preguntaDe(p).opciones[cual]}</span>{p.votos && !fuera && <small>{p.votos[i]} % del público</small>}</button>;
              })}
            </div>
          </div>
          <div className="acciones">
            <button className="boton" disabled={!p.mitad} onClick={() => alCambiar(pedirAyuda(mundo, 'mitad'))}>Quitar dos respuestas</button>
            <button className="boton" disabled={!p.publico} onClick={() => alCambiar(pedirAyuda(mundo, 'publico'))}>Preguntar al público</button>
            <button className="boton" onClick={() => setSale(true)}>{lleva ? `Plantarte con ${enMoneda(mundo, lleva)}` : 'Retirarte'}</button>
          </div>
          <p className="tranquilo antes">{seguro ? `Si fallas, te llevas ${enMoneda(mundo, seguro)}.` : 'Si fallas ahora, te vas sin nada.'}</p>
        </>
      ) : escena && (
        <>
          <Medidor nombre={p.tipo === 'cocina' ? 'El jurado' : 'El público'} valor={p.apoyo} texto={palabra(p.apoyo, ['Te adora', 'Está contigo', 'Tiene dudas', 'Está en tu contra'])} />
          <p className="situacion antes">{p.tipo === 'cocina' ? 'Prueba' : 'Semana'} {p.ronda + 1} de {f.rondas}. {escena.texto}</p>
          <div className="opciones elegir">{escena.opciones.map((o, i) => <button key={o.texto} className="boton" onClick={() => alCambiar(responderConcurso(mundo, i))}>{o.texto}</button>)}</div>
          <div className="acciones"><button className="boton suave" onClick={() => setSale(true)}>Dejar el programa</button></div>
        </>
      )}
      {sale && (
        <Dialogo titulo={lleva ? '¿Plantarte?' : '¿Dejar el programa?'} alCerrar={() => setSale(false)}>
          <p>{lleva ? `Te llevarás ${enMoneda(mundo, lleva)} y no verás la siguiente pregunta.` : 'Te irás sin premio y no podrás volver en unos años.'}</p>
          <div className="acciones"><button className="boton principal" onClick={() => { setSale(false); alCambiar(plantarse(mundo)); }}>{lleva ? 'Plantarme' : 'Dejarlo'}</button><button className="boton suave" onClick={() => setSale(false)}>Seguir</button></div>
        </Dialogo>
      )}
    </section>
  );
}

export function Concursos({ mundo, alCambiar }: Props) {
  const { actual, historial, ultima } = mundo.datos.concursos;
  if (actual) return <EnDirecto mundo={mundo} alCambiar={alCambiar} />;
  return (
    <>
      <section>
        <h2>Concursos de televisión</h2>
        {ultima && <p className="situacion" role="status">{ultima}</p>}
        <p className="tranquilo">Primero hay que pasar el casting. Dan dinero y te hacen conocido, aunque no siempre por lo que querrías.</p>
        <ul className="listado programas">
          {(Object.keys(CONCURSOS) as TipoConcurso[]).map((id) => {
            const f = CONCURSOS[id], p = probabilidadCasting(mundo, id);
            return <Fila key={id} dibujo={<Estampa de={DE_CONCURSO[id]!} />} titulo={f.nombre} detalle={<>{f.que}. {f.detalle}. {p >= 0.55 ? 'Es fácil que te cojan' : p >= 0.3 ? 'Puede que te cojan' : 'Es difícil que te cojan'}.</>} precio={enMoneda(mundo, premioFinal(mundo, id))} gasto={<Gasto mundo={mundo} energia={f.energia} />} motivo={motivoNoCasting(mundo, id)} boton="Ir al casting" etiqueta={`Ir al casting de ${f.nombre}`} alPulsar={() => alCambiar(irACasting(mundo, id))} />;
          })}
        </ul>
      </section>
      {historial.length > 0 && (
        <section>
          <h2>Tus programas</h2>
          <ul className="listado">{[...historial].reverse().map((x, i) => <li key={i}><span><strong>{CONCURSOS[x.tipo].nombre}</strong><small>{x.anio}. {x.gana ? 'Ganaste' : x.tipo === 'preguntas' ? `${x.ronda} ${x.ronda === 1 ? 'acierto' : 'aciertos'}` : x.ronda >= CONCURSOS[x.tipo].rondas ? 'Llegaste a la final' : `Llegaste a la ${x.tipo === 'cocina' ? 'prueba' : 'semana'} ${Math.max(1, x.ronda)}`}</small></span><span className="cifra"><b>{enMoneda(mundo, x.premio)}</b></span></li>)}</ul>
        </section>
      )}
    </>
  );
}
