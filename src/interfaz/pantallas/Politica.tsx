import { useState } from 'react';
import { ACTOS, AREAS, COLORES_PARTIDO, DEBATE, EQUIPO, JUGADAS_PRIMARIA, PROMESAS, promesaPorId, SEMANAS, TOPE_PROMESAS, type Area, type JugadaPrimaria, type PuestoEquipo } from '../../datos/campana';
import { LEYES } from '../../datos/noticias/leyes';
import { IDEOLOGIAS, type Ideologia } from '../../datos/politica';
import { nombreCompleto, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { actoCampana, contestarDebate, fundarPartido, jugarPrimaria, nombrarEquipo, ponerEnCampana, prometer, proponerLey, repartirPresupuesto } from '../../sistemas';
import { AREA_IDS, cajaDe, candidatosEquipo, costeActo, costeFundar, encuesta, gobiernoTuyo, metaArea, motivoNoActo, motivoNoDebatir, motivoNoFundar, motivoNoGobernar, motivoNoLey, motivoNoPoner, motivoNoPrimaria, motivoNoPromesas, preguntasDebate, probabilidadActo, probabilidadLey, probabilidadPrimaria, promesaCumplida, votosPrimaria } from '../../sistemas/campana';
import { nombrePuesto } from '../../sistemas/ocupaciones';
import { colorPartido, seVota } from '../../sistemas/partidos';
import { probabilidadGanar, tuCargo, tuPartido } from '../../sistemas/politica';
import { enMoneda } from '../../sistemas/textos';
import { Dialogo } from '../Dialogo';
import { palabra } from '../Medidor';
import { Plegable } from '../Plegable';
import { NocheElectoral, Votos } from '../Urnas';
import { probable } from './Empleo';
import { CampoDinero, Fila, propio } from './patrimonio/piezas';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void };
const minuscula = (t: string) => t[0]!.toLowerCase() + t.slice(1);
const alterna = <T,>(l: T[], x: T, tope: number) => (l.includes(x) ? l.filter((y) => y !== x) : l.length < tope ? [...l, x] : l);

/** Tu propio partido: nombre, color e ideas. */
export function Fundar({ mundo, alCambiar }: Props) {
  const [abierto, setAbierto] = useState(false), [nombre, setNombre] = useState(''), [color, setColor] = useState(COLORES_PARTIDO[0]![0]), [ideas, setIdeas] = useState<Ideologia>('centrismo'), [programa, setPrograma] = useState<string[]>([]);
  const no = motivoNoFundar(mundo), falta = !nombre.trim() ? 'Ponle un nombre' : mundo.datos.partidos.lista.some((p) => p.nombre.toLowerCase() === nombre.trim().toLowerCase()) ? 'Ya hay un partido con ese nombre' : programa.length < 3 ? `Te ${programa.length === 2 ? 'falta 1 idea' : `faltan ${3 - programa.length} ideas`}` : null;
  if (tuPartido(mundo)?.tuyo) return null;
  return (
    <div className="ajuste fundar">
      <h3>Fundar el tuyo</h3>
      <p className="tranquilo">Mandas tú y nadie te discute la candidatura, pero empiezas casi sin votos. Cuesta {enMoneda(mundo, costeFundar(mundo))}.{propio(no) && ` ${propio(no)}.`}</p>
      <button className="boton" disabled={!!no} onClick={() => setAbierto(true)}>Fundar un partido</button>
      {abierto && (
        <Dialogo titulo="Tu partido" alCerrar={() => setAbierto(false)}>
          <div className="formulario">
            <label className="campo"><span>Cómo se llama</span><input value={nombre} maxLength={34} placeholder="Gente de aquí" onChange={(e) => setNombre(e.target.value)} /></label>
            <div><strong>Color</strong><div className="colores" role="group" aria-label="Color del partido">{COLORES_PARTIDO.map(([c, n]) => <button key={c} type="button" aria-label={n} title={n} aria-pressed={c === color} style={{ background: c }} onClick={() => setColor(c)} />)}</div></div>
            <div><strong>Qué defiende</strong><div className="fichas">{(Object.keys(IDEOLOGIAS) as Ideologia[]).map((i) => <button key={i} type="button" aria-pressed={i === ideas} onClick={() => { setIdeas(i); setPrograma([]); }}>{IDEOLOGIAS[i].nombre}</button>)}</div></div>
            <div><strong>Tres ideas para empezar</strong><div className="fichas">{IDEOLOGIAS[ideas].programa.map((x) => <button key={x} type="button" aria-pressed={programa.includes(x)} disabled={programa.length >= 3 && !programa.includes(x)} onClick={() => setPrograma(alterna(programa, x, 3))}>{x}</button>)}</div></div>
          </div>
          {falta && <p className="impide">{falta}.</p>}
          <div className="acciones"><button className="boton principal" disabled={!!falta} onClick={() => { setAbierto(false); alCambiar(fundarPartido(mundo, { nombre: nombre.trim(), color, ideologia: ideas, programa })); }}>Fundarlo</button><button className="boton suave" onClick={() => setAbierto(false)}>Cancelar</button></div>
        </Dialogo>
      )}
    </div>
  );
}

/** Los afiliados deciden quién va en la papeleta. */
export function EnElPartido({ mundo, alCambiar }: Props) {
  const p = mundo.datos.politica.primaria;
  if (!p) return null;
  const v = votosPrimaria(p), yo = protagonista(mundo), color = colorPartido(tuPartido(mundo)!), filas = [{ id: 'yo', nombre: nombreCompleto(yo), color, voto: v.mio }, ...p.rivales.map((r, i) => ({ id: `r${i}`, nombre: r.nombre, color: 'var(--texto-2)', voto: v.rivales[i]! }))].sort((a, b) => b.voto - a.voto);
  return (
    <div className="ajuste">
      <h3>Tu partido elige candidato</h3>
      <p className="tranquilo">Quien gane se presentará a {minuscula(nombrePuesto('politico', p.puesto, yo))}. Te {p.quedan === 1 ? 'queda una jugada' : `quedan ${p.quedan} jugadas`} antes de que voten los afiliados. Si no haces nada, votan al acabar el año.</p>
      <Votos nombre="Cómo van los apoyos en tu partido" filas={filas} mio="yo" tuyo="tú" />
      <div className="elecciones dobles">
        {(Object.keys(JUGADAS_PRIMARIA) as JugadaPrimaria[]).map((j) => { const no = motivoNoPrimaria(mundo, j), f = JUGADAS_PRIMARIA[j]; return <button key={j} disabled={!!no} onClick={() => alCambiar(jugarPrimaria(mundo, j))}><strong>{f.nombre}</strong><small>{no ?? `${f.detalle}. ${probable(probabilidadPrimaria(mundo, j))}`}</small></button>; })}
      </div>
    </div>
  );
}

function Debate({ mundo, alCambiar, alCerrar }: Props & { alCerrar: () => void }) {
  const lista = preguntasDebate(mundo), x = mundo.datos.politica.candidatura?.debate, van = x?.van ?? 0, [visto, setVisto] = useState(van), q = DEBATE[lista[Math.min(visto, lista.length - 1)]!]!, dicho = x?.dicho[visto];
  return (
    <Dialogo titulo={`El debate, pregunta ${Math.min(visto + 1, lista.length)} de ${lista.length}`} alCerrar={alCerrar}>
      <p className="pregunta">{q.texto}</p>
      {dicho === undefined
        ? <div className="elecciones">{q.opciones.map(([t], i) => <button key={t} disabled={!!motivoNoDebatir(mundo)} onClick={() => alCambiar(contestarDebate(mundo, i))}><strong>{t}</strong></button>)}</div>
        : <><p><strong>{q.opciones[dicho]![0]}.</strong> {q.opciones[dicho]![2]}</p><div className="acciones"><button className="boton principal" onClick={() => (visto + 1 < lista.length ? setVisto(visto + 1) : alCerrar())}>{visto + 1 < lista.length ? 'Siguiente pregunta' : 'Terminar'}</button></div></>}
    </Dialogo>
  );
}

export function Campana({ mundo, alCambiar }: Props) {
  const c = mundo.datos.politica.candidatura, partido = tuPartido(mundo), [elige, setElige] = useState<string[]>([]), [debate, setDebate] = useState(false), [pone, setPone] = useState(0);
  if (!c || !partido || !seVota(mundo)) return null;
  const sondeo = encuesta(mundo).map(({ p, voto }) => ({ id: p.id, nombre: p.nombre, color: colorPartido(p), voto: Math.round(voto) })), antes = c.encuestas?.at(-2), ahora = c.encuestas?.at(-1), va = antes !== undefined && ahora !== undefined ? ahora - antes : 0;
  const quedan = c.semanas ?? SEMANAS, noPromete = motivoNoPromesas(mundo), noDebate = motivoNoDebatir(mundo), noPone = motivoNoPoner(mundo, pone);
  const suyas = [...PROMESAS].sort((a, b) => Number(b.de.includes(partido.ideologia)) - Number(a.de.includes(partido.ideologia)));
  return (
    <div className="campana">
      <div className="ajuste">
        <h3>Tu campaña</h3>
        <p className="tranquilo">{quedan ? `Quedan ${quedan === 1 ? 'una semana' : `${quedan} semanas`}: cada acto gasta una.` : 'La campaña ha terminado. Ahora solo falta votar.'} Hay {enMoneda(mundo, cajaDe(mundo))} para gastar. Ganar es {minuscula(probable(probabilidadGanar(mundo, c.puesto)))}.</p>
        <Votos nombre="La encuesta de hoy" filas={sondeo} mio={partido.id} />
        {Math.abs(va) >= 0.5 && <p className="tranquilo">{va > 0 ? 'Subes' : 'Bajas'} desde la última encuesta.</p>}
      </div>
      <Plegable nivel="h3" titulo="Tus promesas" nota={c.promesas?.length ? `${c.promesas.length} hechas` : 'Sin elegir'} abierto={!c.promesas?.length}>
        {c.promesas?.length ? <ul className="cumplidas">{c.promesas.map((id) => <li key={id}>{promesaPorId(id).texto}<small>{AREAS[promesaPorId(id).area].nombre}</small></li>)}</ul> : (
          <>
            <p className="tranquilo">Elige hasta {TOPE_PROMESAS}. Las grandes gustan más y cuestan más de cumplir. Si ganas y no cumples, te lo recordarán.</p>
            <ul className="medios">{suyas.map((p) => { const dentro = elige.includes(p.id); return <li key={p.id} ><label><input type="checkbox" checked={dentro} disabled={!!noPromete || (!dentro && elige.length >= TOPE_PROMESAS)} onChange={() => setElige(alterna(elige, p.id, TOPE_PROMESAS))} /><span><strong>{p.texto}</strong><small>{AREAS[p.area].nombre}. {p.de.includes(partido.ideologia) ? 'Muy de tu partido. ' : ''}{p.meta >= 66 ? 'Muy difícil de cumplir' : p.meta >= 58 ? 'Difícil de cumplir' : 'Se puede cumplir'}</small></span><b>{p.gusta >= 6 ? 'Gusta mucho' : p.gusta >= 5 ? 'Gusta' : 'Gusta algo'}</b></label></li>; })}</ul>
            <div className="acciones"><button className="boton principal" disabled={!!noPromete || !elige.length} onClick={() => { alCambiar(prometer(mundo, elige)); setElige([]); }}>Prometerlo</button></div>
          </>
        )}
      </Plegable>
      <Plegable nivel="h3" titulo="Actos" nota={quedan ? `${quedan} por hacer` : 'Terminados'}>
        <ul className="listado">{ACTOS.map((a) => { const no = motivoNoActo(mundo, a.id); return <Fila key={a.id} titulo={a.nombre} detalle={`${a.detalle}. ${probable(probabilidadActo(mundo, a.id))}`} precio={enMoneda(mundo, costeActo(mundo, a.id))} motivo={no} boton="Hacerlo" etiqueta={`Hacer: ${a.nombre}`} alPulsar={() => alCambiar(actoCampana(mundo, a.id))} />; })}</ul>
      </Plegable>
      <Plegable nivel="h3" titulo="Dinero de la campaña" nota={enMoneda(mundo, cajaDe(mundo))}>
        <p className="tranquilo">Lo pone tu partido. Puedes añadir de lo tuyo, y no se devuelve.</p>
        <div className="formulario"><CampoDinero texto="Cuánto pones tú" valor={pone} alCambiar={setPone} /></div>
        {pone > 0 && propio(noPone) && <p className="impide">{noPone}.</p>}
        <div className="acciones"><button className="boton" disabled={!!noPone} onClick={() => { alCambiar(ponerEnCampana(mundo, pone)); setPone(0); }}>Ponerlo</button></div>
      </Plegable>
      <div className="ajuste"><h3>El debate</h3><p className="tranquilo">{c.debate && noDebate ? (c.debate.puntos >= 7 ? 'Lo ganaste con claridad.' : c.debate.puntos >= 1 ? 'Quedó en tablas.' : 'No fue tu mejor noche.') : 'Tres preguntas en directo. No hay energía que gastar, solo respuestas que elegir.'}</p>{(!c.debate || !noDebate) && <button className="boton" disabled={!!noDebate} onClick={() => setDebate(true)}>{c.debate ? 'Seguir con el debate' : 'Ir al debate'}</button>}</div>
      {debate && <Debate mundo={mundo} alCambiar={alCambiar} alCerrar={() => setDebate(false)} />}
    </div>
  );
}

function Presupuesto({ mundo, alCambiar }: Props) {
  const g = gobiernoTuyo(mundo)!, [van, setVan] = useState<Record<Area, number>>(g.reparto), no = motivoNoGobernar(mundo), suma = AREA_IDS.reduce((n, a) => n + van[a], 0), cambia = AREA_IDS.some((a) => van[a] !== g.reparto[a]);
  const mover = (a: Area, n: number) => setVan({ ...van, [a]: Math.max(0, Math.min(60, van[a] + n)) });
  return (
    <Plegable nivel="h3" titulo="Repartir el dinero" nota={suma === 100 ? 'Todo repartido' : suma < 100 ? `Quedan ${100 - suma}` : `Sobran ${suma - 100}`} abierto>
      <p className="tranquilo">Hay 100 partes. Lo que da a un sitio, falta en otro, y los cambios tardan unos años en notarse.</p>
      <ul className="tarifas reparto">{AREA_IDS.map((a) => { const meta = metaArea({ ...g, reparto: van }, a), ahora = g.estado[a], antes = g.antes?.[a]; return (
        <li key={a}>
          <span><strong>{AREAS[a].nombre}</strong><small>{palabra(ahora, ['Muy bien', 'Bien', 'Regular', 'Mal'])}{antes !== undefined && Math.abs(ahora - antes) > 1 ? (ahora > antes ? ', ha mejorado' : ', ha empeorado') : ''}. Así {meta > ahora + 4 ? 'mejorará' : meta < ahora - 4 ? 'empeorará' : 'seguirá igual'}</small></span>
          <button className="boton" aria-label={`Menos para ${AREAS[a].nombre}`} disabled={!!no || van[a] <= 0} onClick={() => mover(a, -1)}>−</button>
          <output aria-label={`Partes para ${AREAS[a].nombre}`}>{van[a]}</output>
          <button className="boton" aria-label={`Más para ${AREAS[a].nombre}`} disabled={!!no || van[a] >= 60 || suma >= 100} onClick={() => mover(a, 1)}>+</button>
        </li>
      ); })}</ul>
      <div className="acciones"><button className="boton principal" disabled={!!no || !cambia || suma !== 100} onClick={() => alCambiar(repartirPresupuesto(mundo, van))}>Aprobar el reparto</button>{cambia && <button className="boton suave" onClick={() => setVan(g.reparto)}>Dejarlo como estaba</button>}</div>
    </Plegable>
  );
}
function Equipo({ mundo, alCambiar }: Props) {
  const g = gobiernoTuyo(mundo)!, [cual, setCual] = useState<PuestoEquipo | null>(null), no = motivoNoGobernar(mundo), puestos = Object.keys(EQUIPO) as PuestoEquipo[], hay = puestos.filter((p) => g.equipo[p]).length;
  const como = (n: number) => palabra(n, ['Brillante', 'Con experiencia', 'Cumple', 'Está aprendiendo']), fiar = (n: number) => (n >= 70 ? 'de fiar' : n >= 40 ? 'con algún rumor' : 'con mala fama');
  return (
    <Plegable nivel="h3" titulo="Tu equipo" nota={`${hay} de ${puestos.length}`}>
      <ul className="listado">{puestos.map((p) => { const x = g.equipo[p]; return <Fila key={p} titulo={EQUIPO[p].nombre} detalle={x ? `${x.nombre}. ${como(x.vale)}, ${fiar(x.honrado)}` : `${EQUIPO[p].detalle}. No hay nadie`} motivo={no} boton={x ? 'Cambiar' : 'Elegir'} etiqueta={`${x ? 'Cambiar' : 'Elegir'}: ${EQUIPO[p].nombre}`} alPulsar={() => setCual(p)} />; })}</ul>
      {cual && <Dialogo titulo={EQUIPO[cual].nombre} alCerrar={() => setCual(null)}>
        <p>{EQUIPO[cual].detalle}. Alguien con mala fama trae más riesgo de escándalo.</p>
        <ul className="listado">{candidatosEquipo(mundo, cual).map((x, i) => <Fila key={x.nombre} titulo={x.nombre} detalle={`${x.edad} años. ${como(x.vale)}, ${fiar(x.honrado)}`} motivo={no ?? (g.equipo[cual]?.nombre === x.nombre ? 'Ya está contigo' : null)} boton="Elegir" etiqueta={`Elegir a ${x.nombre}`} alPulsar={() => { setCual(null); alCambiar(nombrarEquipo(mundo, cual, i)); }} />)}</ul>
        <div className="acciones"><button className="boton suave" onClick={() => setCual(null)}>Volver</button></div>
      </Dialogo>}
    </Plegable>
  );
}
function Leyes({ mundo, alCambiar }: Props) {
  const no = motivoNoLey(mundo), suya = tuPartido(mundo)!.ideologia;
  return (
    <Plegable nivel="h3" titulo="Proponer una ley" nota={propio(no) ?? 'Una cada dos años'}>
      <p className="tranquilo">Si sale, cambia de verdad el país en el que vives. Con tu partido en el gobierno es más fácil.</p>
      <ul className="listado">{[...LEYES].sort((a, b) => Number(b.de.includes(suya)) - Number(a.de.includes(suya))).map((l) => { const x = motivoNoLey(mundo, l.id); return <Fila key={l.id} titulo={l.nombre} detalle={`${l.de.includes(suya) ? 'De las de tu partido. ' : ''}${probable(probabilidadLey(mundo, l.id))}`} motivo={x} boton="Proponer" etiqueta={`Proponer: ${l.nombre}`} alPulsar={() => alCambiar(proponerLey(mundo, l.id))} />; })}</ul>
    </Plegable>
  );
}
export function Gobernar({ mundo, alCambiar }: Props) {
  const d = mundo.datos.politica, cargo = tuCargo(mundo), g = gobiernoTuyo(mundo), leyes = !!cargo && [2, 3, 4].includes(cargo.puesto);
  if (!cargo || (!g && !leyes)) return null;
  const promesas = d.promesas ?? [];
  return (
    <div className="gobernar">
      <h3>{g ? 'Gobernar' : 'En el parlamento'}</h3>
      {d.noche?.pacto === 'si' && d.noche.puesto === cargo.puesto && <p className="tranquilo">{d.socio ? `Gobiernas gracias al pacto con ${mundo.datos.partidos.lista.find((p) => p.id === d.socio)?.nombre ?? 'otro partido'}.` : 'Gobiernas sin mayoría: cada decisión cuesta más.'}</p>}
      {g && promesas.length > 0 && <><h4>Lo que prometiste</h4><ul className="cumplidas">{promesas.map(({ id }) => { const si = promesaCumplida(mundo, id); return <li key={id} data-va={si ? 'bien' : undefined}>{promesaPorId(id).texto}<small>{si ? 'Cumplida, por ahora' : `Falta mejorar: ${minuscula(AREAS[promesaPorId(id).area].nombre)}`}</small></li>; })}</ul></>}
      <div className="plegables">
        {g && <Presupuesto key={JSON.stringify(g.reparto) + cargo.desde} mundo={mundo} alCambiar={alCambiar} />}
        {g && <Equipo mundo={mundo} alCambiar={alCambiar} />}
        {leyes && <Leyes mundo={mundo} alCambiar={alCambiar} />}
      </div>
    </div>
  );
}

const PASOS = ['Partido', 'Primarias', 'Campaña', 'Votación', 'Gobierno'];
/** En qué punto del camino estás. */
export function Etapas({ mundo }: { mundo: Mundo }) {
  const d = mundo.datos.politica, van = d.cargo && !d.candidatura && !d.primaria ? 4 : d.noche?.pacto === 'pendiente' ? 3 : d.candidatura ? 2 : d.primaria ? 1 : 0;
  if (!seVota(mundo)) return null;
  return <ol className="etapas" aria-label="Las etapas">{PASOS.map((p, i) => <li key={p} aria-current={i === van ? 'step' : undefined}>{p}</li>)}</ol>;
}
export function UltimasElecciones({ mundo }: { mundo: Mundo }) {
  const { noche: n, partidoId } = mundo.datos.politica;
  if (!n) return null;
  return <Plegable titulo={`Tus elecciones de ${n.anio}`} nota={`${nombrePuesto('politico', n.puesto, protagonista(mundo))}, ${n.pacto === 'no' || (!n.ganas && n.pacto !== 'si') ? 'no pudo ser' : 'ganaste'}`}><NocheElectoral noche={n} mio={partidoId} /></Plegable>;
}
