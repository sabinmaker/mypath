import { useState } from 'react';
import { ACTOS, AGENDA, CASA, REINAR, type Nivel, type Oficio } from '../../datos/agenda';
import { REALEZA, tituloMonarca } from '../../datos/realeza';
import { paisPorId } from '../../datos/paises';
import { Azar } from '../../motor/azar';
import { edadDe, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { abdicar, ajustarCasa, cuidarPalacio, dejarCasaReal, encargarActo, hacerActo, irDeGala, prepararHeredero, reinar } from '../../sistemas';
import { sortearAspecto } from '../../sistemas/aspecto';
import { actosHechos, agendaDe, casaReal, costeObra, encargosDe, herederos, momentosLibres, motivoNoAjustar, motivoNoEncargar, motivoNoPalacio, motivoNoPreparar, motivoNoReinar, paraEncargar, reqReinar } from '../../sistemas/casareal';
import { deSangre, esPersona, esReal, lineasReales, lugarEnLinea, reinas, sucesion, tituloReal, type Lejano } from '../../sistemas/corona';
import { costeEnergia } from '../../sistemas/energia';
import { motivoNoGala, organizas } from '../../sistemas/gala';
import { GALA } from '../../datos/gala';
import { reqActo, costeActo, motivoNoActo, motivoNoDejar, nombreCasa, nombreEnLinea } from '../../sistemas/realeza';
import { sortearCultura } from '../../sistemas/nombres';
import { enMoneda } from '../../sistemas/textos';
import { etiqueta, vinculoCon } from '../../sistemas/vinculos';
import { Dialogo } from '../Dialogo';
import { Corona } from '../escenas/Corona';
import { conTraje, Lugar } from '../escenas/Lugar';
import { Medidor, palabra } from '../Medidor';
import { Opciones } from '../Opciones';
import { Foto, Retrato } from '../Retrato';
import { Fila, Gasto } from './actividades/piezas';
import { Estampa } from '../Estampa';
import type { NombreEstampa } from '../estampas/tablas';
import { mayuscula } from '../textos';
import { EscudoReal } from './EscudoReal';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void }
type Parte = 'agenda' | 'reinar' | 'casa' | 'familia';

/** A quien no conoces también se le pone cara: siempre la misma. */
function caraDe(x: Lejano, paisId: string) {
  const azar = new Azar({ azar: [...`${x.nombre}${x.nacio}${paisId}`].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, 7) });
  return sortearAspecto(azar, x.sexo, [], {}, { paisId, cultura: sortearCultura(azar, paisId) });
}

/** Con caras: quien reina, y detrás quienes esperan. */
function Sucesion({ mundo, alAbrirPersona }: Pick<Props, 'mundo' | 'alAbrirPersona'>) {
  const yo = protagonista(mundo), { casa } = mundo.datos.realeza, fila = sucesion(mundo), manda = reinas(mundo);
  if (!casa || !fila.length) return null;
  return (
    <section>
      <h2>Quién hereda la corona</h2>
      <ol className="linea-real">
        {fila.slice(0, 9).map((x, i) => {
          const suya = esPersona(x), p = suya ? persona(mundo, x.id) : null, tuya = p?.id === yo.id, sexo = p?.sexo ?? (x as Lejano).sexo, edad = p ? edadDe(mundo, p) : mundo.anio - (x as Lejano).nacio;
          const cara = p ? mundo.datos.aspecto[p.id]! : caraDe(x as Lejano, casa.paisId);
          const papel = i === 0 ? (tuya && !manda ? 'Hay una regencia' : tituloMonarca(casa.paisId, sexo === 'hombre')) : i === 1 ? 'Hereda después' : `Puesto ${i + 1}`;
          const dentro = <><span className="con-joya">{p ? <Retrato mundo={mundo} id={p.id} /> : <span className="retrato"><Foto aspecto={cara} sexo={sexo} edad={edad} /></span>}{i === 0 && (!tuya || manda) && <Corona de="corona" aspecto={cara} sexo={sexo} edad={edad} />}</span><strong>{tuya ? `${yo.nombre} (tú)` : nombreEnLinea(mundo, x)}</strong><small>{papel}</small><small>{edad} años{p && !tuya && vinculoCon(mundo, p.id) ? `, tu ${etiqueta(mundo, p.id)}` : ''}</small></>;
          return <li key={p?.id ?? `${(x as Lejano).nombre}${(x as Lejano).nacio}`}>{p && !tuya ? <button onClick={() => alAbrirPersona(p.id)} aria-label={`Ver a ${p.nombre}, ${papel.toLowerCase()}`}>{dentro}</button> : <div data-tuya={tuya || undefined}>{dentro}</div>}</li>;
        })}
      </ol>
      {fila.length > 9 && <p className="tranquilo antes">Y {fila.length - 9} personas más.</p>}
    </section>
  );
}

function Agenda({ mundo, alCambiar }: Omit<Props, 'alAbrirPersona'>) {
  const [reparte, setReparte] = useState<string | null>(null), hechos = actosHechos(mundo), libres = momentosLibres(mundo), pasados = encargosDe(mundo), gente = paraEncargar(mundo);
  const yo = protagonista(mundo);
  if (edadDe(mundo, yo) < REALEZA.actos) return <p className="tranquilo">Los actos empiezan a los {REALEZA.actos} años. De momento te toca saludar desde el balcón.</p>;
  const pendientes = agendaDe(mundo).filter((id) => !hechos.includes(id) && !pasados.some((x) => x.acto === id));
  return (
    <>
      <section>
        <h2>Tus momentos de este año</h2>
        <ol className="momentos-anio">{Array.from({ length: AGENDA.momentos }, (_, i) => <li key={i} data-hecho={hechos[i] ? true : undefined}>{hechos[i] ? <><Estampa de={ACTOS[hechos[i]!]!.dibujo as NombreEstampa} mini />{ACTOS[hechos[i]!]!.nombre}</> : 'Libre'}</li>)}</ol>
        <p className="tranquilo">{libres ? `Elige ${libres === AGENDA.momentos ? 'hasta tres' : libres === 1 ? 'uno más' : `${libres} más`}. El año que viene llegarán otras propuestas.` : 'Tu agenda está llena. El año que viene llegarán otras propuestas.'}</p>
        <ul className="listado">
          {pendientes.map((id) => {
            const f = ACTOS[id]!, coste = costeActo(mundo, id);
            return <Fila key={id} dibujo={<Estampa de={f.dibujo as NombreEstampa} />} titulo={f.nombre} detalle={f.detalle} precio={coste ? enMoneda(mundo, coste) : undefined} gasto={<Gasto mundo={mundo} energia={costeEnergia(mundo, reqActo(mundo, id))} />} motivo={motivoNoActo(mundo, id)} boton="Ir" etiqueta={f.nombre} alPulsar={() => alCambiar(hacerActo(mundo, id))}
              {...(!motivoNoEncargar(mundo, null, id) && { bajo: <button className="enlace-texto" aria-label={`Pedir a alguien que haga: ${f.nombre}`} onClick={() => setReparte(id)}>Que vaya otra persona</button> })} />;
          })}
          {organizas(mundo) && edadDe(mundo, yo) >= GALA.edad[0] && <Fila dibujo={<Estampa de="elegante" />} titulo="Organizar tu gala benéfica" detalle="La paga la Casa. Tú decides cómo sale" gasto={<Gasto mundo={mundo} energia={GALA.energia} />} motivo={motivoNoGala(mundo)} boton="Organizarla" etiqueta="Organizar tu gala benéfica" alPulsar={() => alCambiar(irDeGala(mundo))} />}
        </ul>
        {pasados.length > 0 && <p className="tranquilo antes">{pasados.map((x) => `${persona(mundo, x.quien).nombre} ha hecho «${ACTOS[x.acto]!.nombre}» y ${x.bien ? 'ha salido bien' : 'no ha salido bien'}.`).join(' ')}</p>}
      </section>
      {reparte && (
        <Dialogo titulo="¿Quién va en tu lugar?" alCerrar={() => setReparte(null)}>
          <p>{ACTOS[reparte]!.nombre}. No gastas energía ni momentos, y el cariño que se gana es la mitad.</p>
          <ul className="unidad">{gente.slice(0, 9).map((id) => { const no = motivoNoEncargar(mundo, id, reparte); return <li key={id}><button disabled={!!no} aria-label={`Que vaya ${persona(mundo, id).nombre}`} onClick={() => { setReparte(null); alCambiar(encargarActo(mundo, id, reparte)); }}><Retrato mundo={mundo} id={id} /><strong>{persona(mundo, id).nombre}</strong><small>{no ?? mayuscula(etiqueta(mundo, id))}</small></button></li>; })}</ul>
        </Dialogo>
      )}
    </>
  );
}

function Reinar({ mundo, alCambiar }: Omit<Props, 'alAbrirPersona'>) {
  const manda = reinas(mundo), n = lugarEnLinea(mundo), fila = sucesion(mundo), yo = protagonista(mundo);
  if (!manda) return (
    <section>
      <h2>Todavía no llevas la corona</h2>
      <p className="situacion">{!deSangre(mundo, yo.id) ? 'Has entrado en la familia por matrimonio, y la corona solo se hereda.' : n < 0 ? 'Has renunciado a reinar.' : n === 0 ? edadDe(mundo, yo) < REALEZA.reinar ? `Es tuya, pero hasta los ${REALEZA.reinar} años habrá una regencia.` : 'Es tuya. Este año o el que viene te preguntarán si la aceptas.' : n === 1 ? `Eres quien hereda después de ${nombreEnLinea(mundo, fila[0]!)}.` : `Delante van quien reina ahora y ${n - 1} ${n === 2 ? 'persona' : 'personas'} más.`}</p>
    </section>
  );
  return (
    <section>
      <h2>Lo que solo haces tú</h2>
      <p className="tranquilo">Reinas en {paisPorId(mundo.datos.realeza.casa!.paisId).nombre} desde {mundo.datos.realeza.reinas}. Lo que hagas aquí pesa más que en la agenda.{mundo.datos.realeza.popularidad < 30 ? ' Con tan poco cariño, el país puede votar si quiere seguir teniendo corona.' : ''}</p>
      <ul className="listado">{(Object.keys(REINAR) as Oficio[]).map((id) => { const f = REINAR[id]; return <Fila key={id} dibujo={<Estampa de={f.dibujo as NombreEstampa} />} titulo={f.nombre} detalle={f.detalle} gasto={<Gasto mundo={mundo} energia={costeEnergia(mundo, reqReinar(id))} />} motivo={motivoNoReinar(mundo, id)} boton="Empezar" etiqueta={f.nombre} alPulsar={() => alCambiar(reinar(mundo, id))} />; })}</ul>
    </section>
  );
}

const NIVELES: Nivel[] = ['poco', 'normal', 'mucho'];
function LaCasa({ mundo, alCambiar }: Omit<Props, 'alAbrirPersona'>) {
  const c = casaReal(mundo), no = motivoNoAjustar(mundo), cobras = lineasReales(mundo)[0]?.importe ?? 0;
  return (
    <>
      <section>
        <h2>El palacio</h2>
        <Medidor nombre="Estado del palacio" valor={c.estado} texto={palabra(c.estado, ['Impecable', 'Bien cuidado', 'Pide arreglos', 'Hay goteras'])} />
        {cobras > 0 && <dl className="datos antes"><div><dt>Tu asignación al año</dt><dd>{enMoneda(mundo, cobras)}</dd></div></dl>}
        <ul className="listado">
          <Fila dibujo={<Estampa de="rodillo" />} titulo="Arreglar una parte" detalle="Sale de tu bolsillo" precio={enMoneda(mundo, costeObra(mundo))} gasto={<Gasto mundo={mundo} energia={6} />} motivo={motivoNoPalacio(mundo, 'arreglar')} boton="Arreglar" etiqueta="Arreglar una parte" alPulsar={() => alCambiar(cuidarPalacio(mundo, 'arreglar'))} />
          <Fila dibujo={<Estampa de="puerta" />} titulo="Abrirlo los domingos" detalle="A la gente le encanta, y los suelos lo notan" gasto={<Gasto mundo={mundo} energia={6} />} motivo={motivoNoPalacio(mundo, 'abrir')} boton="Abrir" etiqueta="Abrirlo los domingos" alPulsar={() => alCambiar(cuidarPalacio(mundo, 'abrir'))} />
        </ul>
      </section>
      {(['vida', 'personal'] as const).map((que) => (
        <section key={que}>
          <h2>{CASA[que].nombre}</h2>
          {no ? <p className="tranquilo">{CASA[que].opciones[c[que]][0]}. {no}.</p> : <Opciones nombre={CASA[que].nombre} valor={c[que]} opciones={NIVELES.map((n) => [n, CASA[que].opciones[n][0]])} alElegir={(n) => alCambiar(ajustarCasa(mundo, que, n))} />}
          <p className="tranquilo antes">{CASA[que].opciones[c[que]][1]}.</p>
        </section>
      ))}
    </>
  );
}

function TuFamilia({ mundo, alCambiar, alAbrirPersona }: Props) {
  const hijos = herederos(mundo), { preparado } = casaReal(mundo);
  return (
    <>
      <Sucesion mundo={mundo} alAbrirPersona={alAbrirPersona} />
      {hijos.length > 0 && (
        <section>
          <h2>Preparar a quien viene detrás</h2>
          <p className="tranquilo">Una vez al año con cada uno, sin gastar energía. Si un día sigues la partida con esa persona, empezará con más cariño.</p>
          <ul className="listado">{hijos.map((id) => { const n = preparado[id] ?? 0; return <Fila key={id} dibujo={<Retrato mundo={mundo} id={id} tamano="pequena" />} titulo={persona(mundo, id).nombre} detalle={`${palabra(n, ['Sabe llevarlo', 'Va aprendiendo', 'Ha empezado', 'Aún no sabe nada'])}. Preparación: ${n} de 100`} motivo={motivoNoPreparar(mundo, id)} boton="Enseñarle" etiqueta={`Preparar a ${persona(mundo, id).nombre}`} alPulsar={() => alCambiar(prepararHeredero(mundo, id))} />; })}</ul>
        </section>
      )}
    </>
  );
}

/** La familia real. Si eres de ella es tu puesto principal; si no, aquí ves a la de quien conoces. */
export function Realeza({ mundo, alCambiar, alAbrirPersona }: Props) {
  const [pide, setPide] = useState<'abdicar' | 'dejar' | null>(null), [parte, setParte] = useState<Parte>('agenda');
  const yo = protagonista(mundo), d = mundo.datos.realeza, { casa } = d, n = lugarEnLinea(mundo), manda = reinas(mundo), noDejar = motivoNoDejar(mundo), nombre = casa?.nombre ?? nombreCasa(mundo), paisId = casa?.paisId ?? yo.paisId;
  if (!esReal(mundo)) return (
    <>
      <section><h2>Casa de {nombre}</h2><p className="situacion">{d.fuera ? 'Dejaste la familia real. Ahora la ves en la tele, como los demás.' : `Es la familia real de ${paisPorId(paisId).nombre}. No eres de ella, pero conoces a alguien que sí.`}</p></section>
      <Sucesion mundo={mundo} alAbrirPersona={alAbrirPersona} />
    </>
  );
  return (
    <div className="vida-real">
      <header className="cabecera-real">
        <Lugar lugar="palacio" gente={[]} />
        <div className="datos-reales">
          <EscudoReal casa={nombre} />
          <div><h2>{tituloReal(mundo)}</h2><p>Casa de {nombre}, {paisPorId(paisId).nombre}</p><p>{manda ? `Reinas desde ${d.reinas}` : n === 0 ? 'La corona te espera' : n === 1 ? 'Nadie va delante de ti para heredar' : n > 1 ? `Tienes ${n - 1} ${n === 2 ? 'persona' : 'personas'} delante para heredar` : deSangre(mundo, yo.id) ? 'Has renunciado a reinar' : 'Por matrimonio'}</p></div>
          <div className="querer"><Medidor nombre="Lo que te quieren" valor={Math.round(d.popularidad)} texto={palabra(d.popularidad, ['Te adoran', 'Caes bien', 'Hay dudas', 'Te silban'])} /></div>
        </div>
        <div className="figura-real" aria-hidden><Foto aspecto={conTraje(mundo.datos.aspecto[yo.id]!)} sexo={yo.sexo} edad={edadDe(mundo, yo)} tamano="busto" elegido />{(manda || (yo.sexo === 'mujer' && edadDe(mundo, yo) >= 18)) && <Corona de={manda ? 'corona' : 'tiara'} aspecto={mundo.datos.aspecto[yo.id]!} sexo={yo.sexo} edad={edadDe(mundo, yo)} tamano="busto" />}</div>
      </header>
      {!yo.fallecimiento && <>
        <Opciones<Parte> nombre="Partes de tu vida en palacio" valor={parte} opciones={[['agenda', 'Tu agenda'], ['reinar', 'Reinar'], ['casa', 'La Casa'], ['familia', 'Tu familia']]} alElegir={setParte} />
        {parte === 'agenda' ? <Agenda mundo={mundo} alCambiar={alCambiar} /> : parte === 'reinar' ? <Reinar mundo={mundo} alCambiar={alCambiar} /> : parte === 'casa' ? <LaCasa mundo={mundo} alCambiar={alCambiar} /> : <TuFamilia mundo={mundo} alCambiar={alCambiar} alAbrirPersona={alAbrirPersona} />}
        {(parte === 'reinar' || parte === 'familia') && edadDe(mundo, yo) >= 18 && (
          <section>
            <h2>Cambiar de vida</h2>
            <div className="acciones">
              {manda && <button className="boton" onClick={() => setPide('abdicar')}>Abdicar</button>}
              <button className="boton" disabled={!!noDejar} onClick={() => setPide('dejar')}>Dejar la familia real</button>
            </div>
            {manda && <p className="tranquilo antes">Para dejar la familia, antes tienes que abdicar.</p>}
          </section>
        )}
      </>}
      {pide && (
        <Dialogo titulo={pide === 'abdicar' ? '¿Abdicar?' : '¿Dejar la familia real?'} alCerrar={() => setPide(null)}>
          <p>{pide === 'abdicar' ? 'La corona pasará a la siguiente persona y no podrás recuperarla. Seguirás siendo de la familia.' : 'Perderás el título, la asignación y tu lugar para heredar. A tu familia no le gustará. No se puede deshacer.'}</p>
          <div className="acciones">
            <button className="boton principal" onClick={() => { setPide(null); alCambiar(pide === 'abdicar' ? abdicar(mundo) : dejarCasaReal(mundo)); }}>{pide === 'abdicar' ? 'Abdicar' : 'Dejarla'}</button>
            <button className="boton suave" onClick={() => setPide(null)}>Cancelar</button>
          </div>
        </Dialogo>
      )}
    </div>
  );
}
