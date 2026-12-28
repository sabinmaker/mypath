import { useMemo, useState } from 'react';
import { fondoPlato, mesasPlato, VISTA_PLATO, type LuzPlato } from '../../../dibujos/plato.mjs';
import { nombresDe } from '../../../datos/lugares/culturas';
import { Azar } from '../../../motor/azar';
import { edadDe, protagonista } from '../../../motor/consultas';
import { sortearAspecto } from '../../../sistemas/aspecto';
import { sortearCultura, sortearNombre } from '../../../sistemas/nombres';
import { comoLlamas } from '../../../sistemas/parentesco';
import { imagenConLuces } from '../../escenas/realce';
import { Foto, Retrato } from '../../Retrato';
import { CONCURSOS, ESCALERA, SEGUROS, type TipoConcurso } from '../../../datos/concursos';
import type { Mundo } from '../../../motor/tipos';
import { darUltimaRespuesta, irACasting, llamarDesdeConcurso, pedirAyuda, plantarse, responderConcurso } from '../../../sistemas';
import { aseguradoHasta, costeCasting, escenaDe, ganadoHasta, loQueDice, motivoNoCasting, preguntaDe, premioDeRonda, premioFinal, probabilidadCasting, quedan, quienesLlamar } from '../../../sistemas/concursos';
import { enMoneda, mayuscula } from '../../../sistemas/textos';
import { Plato } from '../../escenas/Sala';
import { Dialogo } from '../../Dialogo';
import { Medidor, palabra } from '../../Medidor';
import { Fila, Gasto } from './piezas';
import { Estampa } from '../../Estampa';
import { DE_CONCURSO } from '../../estampas/tablas';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }

function Salir({ mundo, alCambiar, alCerrar }: Props & { alCerrar: () => void }) {
  const p = mundo.datos.concursos.actual!, lleva = p.tipo === 'preguntas' ? ganadoHasta(mundo, p.ronda) : 0;
  return (
    <Dialogo titulo={lleva ? '¿Plantarte?' : '¿Dejar el programa?'} alCerrar={alCerrar}>
      <p>{lleva ? `Te llevarás ${enMoneda(mundo, lleva)} y no verás la siguiente pregunta.` : 'Te irás sin premio y no podrás volver en unos años.'}</p>
      <div className="acciones"><button className="boton principal" onClick={() => { alCerrar(); alCambiar(plantarse(mundo)); }}>{lleva ? 'Plantarme' : 'Dejarlo'}</button><button className="boton suave" onClick={alCerrar}>Seguir</button></div>
    </Dialogo>
  );
}

/** Quien presenta «La última respuesta» en tu país: siempre la misma persona. */
function quienPresenta(mundo: Mundo) {
  const { paisId } = protagonista(mundo), azar = new Azar({ azar: [...paisId].reduce((n, c) => n * 31 + c.charCodeAt(0), 9) }), cultura = sortearCultura(azar, paisId), sexo = azar.ocurre(0.5) ? 'mujer' as const : 'hombre' as const;
  return { sexo, edad: 46, nombre: sortearNombre(azar, nombresDe(cultura, sexo, 1980)), aspecto: sortearAspecto(azar, sexo, [], {}, { paisId, cultura }) };
}
const LETRAS = ['A', 'B', 'C', 'D'], SEGURIDAD = ['No está nada segura', 'Está bastante segura', 'Está segurísima'];
const AYUDAS = {
  mitad: 'M12 3v18M5 8l3 8M8 8l-3 8M16 8h3v3l-3 5h3',
  publico: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.500 19c0-3.500 2.400-5.500 5.500-5.500s5.500 2 5.500 5.500M16 5.500a3 3 0 0 1 0 5.500M17.500 14c2 .700 3 2.500 3 5',
  llamar: 'M6 3h3l2 5-2.500 1.800a12 12 0 0 0 5.700 5.700L16 13l5 2v3.500A2.500 2.500 0 0 1 18.500 21C10.500 21 3 13.500 3 5.500A2.500 2.500 0 0 1 5.500 3z',
};

function LaUltima({ mundo, alCambiar }: Props) {
  const p = mundo.datos.concursos.actual!, f = CONCURSOS.preguntas, q = p.pregunta!, ficha = preguntaDe(p), yo = protagonista(mundo);
  const [piensa, setPiensa] = useState<number | null>(null), [sale, setSale] = useState(false), [marca, setMarca] = useState(false);
  const presenta = useMemo(() => quienPresenta(mundo), [yo.paisId]);
  const buena = q.orden.indexOf(0), dicha = p.dicha, acierta = dicha === buena, luz: LuzPlato = dicha !== undefined ? (acierta ? 'bien' : 'mal') : piensa !== null ? 'tension' : 'duda';
  // Se pinta al momento: la luz tiene que cambiar cuando contestas.
  const fondo = useMemo(() => imagenConLuces(VISTA_PLATO, fondoPlato(luz), { luces: '', foto: 960 }), [luz]);
  const mesas = useMemo(() => imagenConLuces(VISTA_PLATO, mesasPlato(luz, [presenta.nombre, yo.nombre], luz === 'bien'), { luces: '', foto: 960 }), [luz, presenta, yo.nombre]);
  const lleva = ganadoHasta(mundo, p.ronda), seguro = aseguradoHasta(mundo, p.ronda), premio = premioDeRonda(mundo, p.ronda), ultima = p.ronda + 1 >= f.rondas, abierta = dicha === undefined && piensa === null;
  const ayuda = (id: keyof typeof AYUDAS, texto: string, queda: boolean, pulsa: () => void) => <button className="ayuda-tele" disabled={!queda || !abierta} data-gastada={!queda || undefined} aria-label={queda ? texto : `${texto}: ya la has usado`} onClick={pulsa}><svg viewBox="0 0 24 24" aria-hidden><path d={AYUDAS[id]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>{texto}</button>;
  const llamada = p.llamada, gente = quienesLlamar(mundo);
  return (
    <section>
      <h2>{f.nombre}</h2>
      <div className="tele">
        <div className="tele-escena">
          <div className="tele-foro" data-luz={luz} aria-hidden>
            <img src={fondo} alt="" />
            <span className="tele-cara presenta"><Foto aspecto={presenta.aspecto} sexo={presenta.sexo} edad={presenta.edad} tamano="busto" gesto={luz === 'bien' ? 'bien' : luz === 'mal' ? 'triste' : null} /></span>
            <span className="tele-cara tu"><Foto aspecto={mundo.datos.aspecto[yo.id]!} sexo={yo.sexo} edad={edadDe(mundo, yo)} tamano="busto" elegido gesto={luz === 'bien' ? 'bien' : luz === 'mal' ? 'triste' : null} /></span>
            <img src={mesas} alt="" />
          </div>
          <ol className="tele-escalera" aria-label="Lo que vale cada pregunta">{ESCALERA.map((_, i) => <li key={i} data-ya={i < p.ronda || (i === p.ronda && acierta) || undefined} aria-current={i === p.ronda ? 'step' : undefined}><b>{i + 1}</b><span>{enMoneda(mundo, premioDeRonda(mundo, i))}</span>{SEGUROS.includes(i) && <small>Seguro</small>}</li>).reverse()}</ol>
        </div>
        <div className="tele-pregunta">
          <p className="tele-linea"><span>Pregunta {p.ronda + 1} de {f.rondas}. Tema: {ficha.tema}</span><span>Si aciertas, {enMoneda(mundo, premio)}</span></p>
          <h3>{ficha.texto}</h3>
          <div className="respuestas-tele">
            {q.orden.map((cual, i) => {
              const fuera = q.quitadas.includes(i), estado = dicha === undefined ? (piensa === i ? 'piensa' : undefined) : i === buena ? 'buena' : i === dicha ? 'mala' : 'resto';
              return <button key={i} disabled={fuera || !abierta} data-estado={estado} data-fuera={fuera || undefined} onClick={() => setPiensa(i)}><b>{LETRAS[i]}</b><span>{ficha.opciones[cual]}</span>{p.votos && !fuera && <small>{p.votos[i]} % del público</small>}</button>;
            })}
          </div>
          {p.votos && dicha === undefined && <div className="votos-tele" aria-hidden>{p.votos.map((n, i) => !q.quitadas.includes(i) && <div key={i}><b>{n} %</b><i style={{ height: `${Math.max(4, n)}px` }} /><span>{LETRAS[i]}</span></div>)}</div>}
          {llamada && dicha === undefined && mundo.personas[llamada.personaId] && <div className="llamada-tele" role="status"><Retrato mundo={mundo} id={llamada.personaId} tamano="pequena" /><p><strong>{loQueDice(p)}</strong><small>{mayuscula(comoLlamas(mundo, llamada.personaId))}. {SEGURIDAD[llamada.seguridad]!.replace(/segura$/, mundo.personas[llamada.personaId]!.sexo === 'hombre' ? 'seguro' : 'segura').replace(/segurísima$/, mundo.personas[llamada.personaId]!.sexo === 'hombre' ? 'segurísimo' : 'segurísima')}.</small></p></div>}
          {dicha !== undefined ? (
            <div className="tele-dicho" role="status">
              <p><strong>{acierta ? (ultima ? `¡Las diez! ${enMoneda(mundo, premio)}` : `¡Correcto! Ya tienes ${enMoneda(mundo, premio)}`) : `Era «${ficha.opciones[0]}»`}</strong>{acierta ? (ultima ? 'Se ha puesto en pie todo el público.' : `${SEGUROS.includes(p.ronda) ? 'Ese dinero ya no lo pierdes. ' : ''}${f.rondas - p.ronda - 1 === 1 ? 'Queda una pregunta' : `Quedan ${f.rondas - p.ronda - 1} preguntas`}.`) : seguro ? `Te vas con lo que tenías seguro: ${enMoneda(mundo, seguro)}.` : 'Todavía no tenías nada seguro. Te vas con un bolígrafo del programa.'}</p>
              <button className="boton principal" autoFocus onClick={() => { setPiensa(null); alCambiar(responderConcurso(mundo, dicha)); }}>{acierta && !ultima ? 'Siguiente pregunta' : 'Terminar'}</button>
            </div>
          ) : piensa !== null ? (
            <div className="tele-dicho">
              <p><strong>¿Es tu última respuesta?</strong>Has dicho la {LETRAS[piensa]}: «{ficha.opciones[q.orden[piensa]!]}». Se bajan las luces y el público se calla.</p>
              <span><button className="boton principal" autoFocus onClick={() => alCambiar(darUltimaRespuesta(mundo, piensa))}>Sí, la última</button><button className="boton suave" onClick={() => setPiensa(null)}>Pensarlo otra vez</button></span>
            </div>
          ) : (
            <div className="tele-ayudas">
              {ayuda('mitad', 'Quitar dos', p.mitad, () => alCambiar(pedirAyuda(mundo, 'mitad')))}
              {ayuda('publico', 'Preguntar al público', p.publico, () => alCambiar(pedirAyuda(mundo, 'publico')))}
              {ayuda('llamar', 'Llamar a alguien', p.llamar !== false, () => setMarca(true))}
              <button className="boton suave" onClick={() => setSale(true)}>{lleva ? `Plantarte con ${enMoneda(mundo, lleva)}` : 'Retirarte'}</button>
            </div>
          )}
          {dicha === undefined && <p className="tele-nota">{seguro ? `Si fallas, te llevas ${enMoneda(mundo, seguro)}.` : 'Si fallas ahora, te vas sin nada.'}</p>}
        </div>
      </div>
      {sale && <Salir mundo={mundo} alCambiar={alCambiar} alCerrar={() => setSale(false)} />}
      {marca && (
        <Dialogo titulo="¿A quién llamas?" alCerrar={() => setMarca(false)}>
          {gente.length ? <><p>Tienes treinta segundos y una sola llamada. Cada persona sabe lo que sabe.</p><div className="a-quien-llamar">{gente.map((id) => <button key={id} onClick={() => { setMarca(false); alCambiar(llamarDesdeConcurso(mundo, id)); }}><Retrato mundo={mundo} id={id} tamano="pequena" /><span>{mayuscula(comoLlamas(mundo, id, true))}</span></button>)}</div></> : <p>No tienes a nadie cercano a quien llamar.</p>}
          <div className="acciones"><button className="boton suave" onClick={() => setMarca(false)}>Mejor no</button></div>
        </Dialogo>
      )}
    </section>
  );
}

function EnDirecto({ mundo, alCambiar }: Props) {
  const [sale, setSale] = useState(false), p = mundo.datos.concursos.actual!, f = CONCURSOS[p.tipo], escena = escenaDe(p);
  if (p.tipo === 'preguntas') return <LaUltima mundo={mundo} alCambiar={alCambiar} />;
  return (
    <section>
      <h2>{f.nombre}</h2>
      <Plato mundo={mundo} tipo={p.tipo} anio={mundo.anio} rivales={quedan(p)} />
      {p.ronda > 0 && p.cuenta && <p className="situacion" role="status">{p.cuenta}</p>}
      <Medidor nombre={p.tipo === 'cocina' ? 'El jurado' : 'El público'} valor={p.apoyo} texto={palabra(p.apoyo, ['Te adora', 'Está contigo', 'Tiene dudas', 'Está en tu contra'])} />
      {p.rivales && <ul className="rivales" aria-label="Quién compite contigo">{p.rivales.map((r) => <li key={r.nombre} data-fuera={r.fuera !== undefined || undefined}><span className="rival-cara" aria-hidden><Foto aspecto={r.aspecto} sexo={r.sexo} edad={r.edad} tamano="pequena" /></span><b>{r.nombre}</b><small>{r.fuera !== undefined ? 'Fuera' : r.apoyo > p.apoyo ? 'Gusta más que tú' : 'Gusta menos que tú'}</small></li>)}</ul>}
      {escena && <><p className="situacion antes">{p.ronda + 1 === f.rondas ? 'La final' : `${p.tipo === 'cocina' ? 'Prueba' : 'Semana'} ${p.ronda + 1} de ${f.rondas}`}. {escena.texto}</p>
        <div className="opciones elegir">{escena.opciones.map((o, i) => <button key={o.texto} className="boton" onClick={() => alCambiar(responderConcurso(mundo, i))}>{o.texto}</button>)}</div></>}
      <div className="acciones"><button className="boton suave" onClick={() => setSale(true)}>Dejar el programa</button></div>
      {sale && <Salir mundo={mundo} alCambiar={alCambiar} alCerrar={() => setSale(false)} />}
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
        <p className="tranquilo">Primero hay que pasar el casting, que se paga aunque no te cojan. Dan dinero y te hacen conocido, aunque no siempre por lo que querrías.</p>
        <ul className="listado programas">
          {(Object.keys(CONCURSOS) as TipoConcurso[]).map((id) => {
            const f = CONCURSOS[id], p = probabilidadCasting(mundo, id);
            return <Fila key={id} dibujo={<Estampa de={DE_CONCURSO[id]!} />} titulo={f.nombre} detalle={<>{f.que}. {f.detalle}. El premio son {enMoneda(mundo, premioFinal(mundo, id))}. {p >= 0.55 ? 'Es fácil que te cojan' : p >= 0.3 ? 'Puede que te cojan' : 'Es difícil que te cojan'}.</>} precio={enMoneda(mundo, costeCasting(mundo, id))} gasto={<Gasto mundo={mundo} energia={f.energia} />} motivo={motivoNoCasting(mundo, id)} boton="Ir al casting" etiqueta={`Ir al casting de ${f.nombre}`} alPulsar={() => alCambiar(irACasting(mundo, id))} />;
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
