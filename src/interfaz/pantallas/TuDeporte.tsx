/** Vivir del deporte: la cabecera de tu club y sus cuatro partes. */
import { useState, type ReactNode } from 'react';
import { deportePorId } from '../../datos/deportes/deportes';
import { nombrePremio, PREMIOS, premiosDe } from '../../datos/deportes/premios';
import { nombreSeleccion, paisDeSeleccion } from '../../datos/deportes/selecciones';
import { noche, pista, VISTA_NOCHE, VISTA_PISTA } from '../../dibujos/pistas.mjs';
import { nombreCompleto, persona, protagonista } from '../../motor/consultas';
import * as juego from '../../sistemas';
import { describirNivel, encuentroPendiente, flojeas, motivoNoTrato, objetivoClub, TRATOS, type TratoDeporte } from '../../sistemas/atleta';
import { clubPorId, hayClub, ligaDeClub, puestoEn, rankingDe, TU, tuPuesto } from '../../sistemas/deportes';
import { nivelConvocatoria, tusSelecciones } from '../../sistemas/seleccion';
import { enMoneda, segunGenero } from '../../sistemas/textos';
import { conPapel, vinculoCon } from '../../sistemas/vinculos';
import { Bandera } from '../Bandera';
import { abrirDecision } from '../Decision';
import { Dialogo } from '../Dialogo';
import { Equipacion, Escudo } from '../Equipacion';
import { imagenConLuces } from '../escenas/realce';
import { useFoto } from '../escenas/revelado';
import { colorNivel } from '../Medidor';
import { Opciones } from '../Opciones';
import { Plegable } from '../Plegable';
import { Retrato } from '../Retrato';
import { Copa, metalDe } from '../Copa';
import { CaraJugador, Entrenar, FichaClub, Historial, Mundial, NombreClub, Ofertas, Racha, type Props } from './Deportes';
import { Dopaje, Seleccion, tituloDopaje, tituloSeleccion } from './Seleccion';

type Parte = 'temporada' | 'entrenar' | 'club' | 'mundo';
const n1 = (n: number) => (Math.round(n * 10) / 10).toString().replace('.', ',');
const Barra = ({ valor, nombre }: { valor: number; nombre: string }) => <i className="barrita" role="meter" aria-label={nombre} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(valor)}><i data-nivel={colorNivel(valor)} style={{ width: `${Math.max(3, valor)}%` }} /></i>;
/** Fuera se ve el estadio de noche; bajo techo o en su pista, su propio sitio. */
const AL_AIRE = ['futbol', 'rugby', 'beisbol', 'atletismo'];
export function Cabecera({ deporte, children }: { deporte: string; children: ReactNode }) {
  const fuera = AL_AIRE.includes(deporte), foto = useFoto(`cabecera|${fuera ? 'noche' : deporte}`, () => imagenConLuces(fuera ? VISTA_NOCHE : VISTA_PISTA, fuera ? noche() : pista(deporte), { luces: '', foto: 1100 }));
  return <header className="cabecera-club" data-dentro={!fuera || undefined}>{foto && <img src={foto} alt="" />}{children}</header>;
}

/** Un trato con el equipo, con lo que consigue o por qué ahora no. */
function Tratos({ mundo, alCambiar, ids }: Pick<Props, 'mundo' | 'alCambiar'> & { ids: TratoDeporte[] }) {
  const espera = !!mundo.datos.sucesos.pendiente;
  return (<>
    {espera && <p className="tranquilo">Podrás hacerlo en cuanto resuelvas lo que tienes pendiente.</p>}
    <div className="peticiones">
      {TRATOS.filter((t) => ids.includes(t.id) && (mundo.datos.atleta.equipo || !t.solo)).map((t) => { const no = motivoNoTrato(mundo, t.id); return <div key={t.id}><button className="boton" disabled={!!no} onClick={() => alCambiar(juego.enElEquipo(mundo, t.id))}>{t.nombre}</button><p>{(!espera && no) || `${t.detalle}.${t.energia ? ` Gasta ${t.energia} de energía.` : ''}`}</p></div>; })}
    </div>
  </>);
}

function Tramos({ mundo }: Pick<Props, 'mundo'>) {
  const at = mundo.datos.atleta, { pendientes } = mundo.datos.deportes.tuyos, ligas = mundo.datos.deportes.ligas;
  const tarde = (x: { tipo: string; jornada?: number }) => x.tipo === 'final' || (x.jornada ?? 0) > ((ligas[ligaDeClub(mundo, at.equipo?.clubId ?? null)?.id ?? '']?.equipos.length ?? 20) - 1) * (4 / 3);
  const hechos = (at.partidos ?? []).filter((x) => x.anio === mundo.anio), mitad = Math.ceil((hechos.length + pendientes.length) / 2), solo = !at.equipo, van = hechos.map((x, i) => ({ x, tarde: solo ? i >= mitad : tarde(x) })), quedan = pendientes.map((x, i) => (solo ? hechos.length + i >= mitad : tarde(x)));
  const cuenta = (t: boolean) => { const l = van.filter((v) => v.tarde === t).map((v) => v.x); return l.length ? l.map((x) => `${x.marca}${/º$/.test(x.marca) ? ` en ${x.nombre}` : ` contra ${x.rival}`}`).join('. ') : null; };
  const ahora = quedan[0], paso = (t: boolean) => (ahora === t ? 'step' : undefined);
  const texto = (t: boolean) => (ahora === t ? `${cuenta(t) ? `${cuenta(t)}. ` : ''}Ahora: te toca jugar` : cuenta(t) ?? (quedan.includes(t) ? 'Depende de cómo te vaya antes' : 'Sin partidos importantes'));
  return (
    <ol className="tramos">
      <li data-hecho><b>Pretemporada</b><span>{at.entrenos >= 4 ? 'Has cargado mucho: llegas fuerte' : at.entrenos ? 'Has entrenado algo por tu cuenta' : 'Todavía no has entrenado este año'}</span></li>
      <li aria-current={paso(false)} data-hecho={(ahora === undefined || ahora) || undefined}><b>{solo ? 'Primera mitad' : 'Mitad de temporada'}</b><span>{texto(false)}</span></li>
      <li aria-current={paso(true)} data-hecho={ahora === undefined || undefined}><b>Tramo final</b><span>{texto(true)}</span></li>
    </ol>
  );
}

const SEGUIDAS = { V: ['una victoria', 'victorias seguidas'], D: ['una derrota', 'derrotas seguidas'], E: ['un empate', 'empates seguidos'] } as Record<string, [string, string]>;
const seguidos = (r = '') => { const u = r.at(-1); if (!u) return ''; let n = 0; while (r[r.length - 1 - n] === u) n++; return n > 1 ? `El rival lleva ${n} ${SEGUIDAS[u]![1]}.` : ''; };
function Proximo({ mundo, alVer }: Pick<Props, 'mundo'> & { alVer: (id: string) => void }) {
  const e = encuentroPendiente(mundo), at = mundo.datos.atleta;
  if (!e) return <p className="tranquilo proximo-nada">No te queda ningún partido importante este año. Lo demás lo juega el equipo.</p>;
  const mio = at.equipo?.clubId && hayClub(mundo, e.rival) ? clubPorId(mundo, at.equipo.clubId) : null, suyo = mio ? clubPorId(mundo, e.rival) : null;
  return (
    <section className="proximo" data-solo={!mio || undefined}>
      {mio && <div className="bando"><Escudo club={mio} grande /><b>{mio.nombre}</b>{!!e.puesto && <span>{e.puesto}.º</span>}</div>}
      <div className="cita"><span>{e.nombre}{e.jornada ? `, jornada ${e.jornada}` : ''}</span><h2>{/^Jornada/.test(e.motivo) ? 'Partido importante de liga' : e.motivo}</h2><p>{mio ? (e.tipo === 'final' ? 'En campo neutral. ' : e.casa ? 'Juegas en casa. ' : 'Juegas fuera. ') : `Tu rival: ${e.rivalNombre}. `}{seguidos(e.rachaRival)}</p>
        <button className="boton principal" onClick={abrirDecision}>{mundo.datos.sucesos.pendiente && !/^(antes|durante)/.test(mundo.datos.sucesos.pendiente.sucesoId) ? 'Ver lo que toca decidir' : at.encuentro?.fase === 'durante' ? 'Seguir jugando' : mio ? 'Preparar el partido' : 'Prepararte'}</button></div>
      {suyo && <button className="bando" onClick={() => alVer(suyo.id)}><Escudo club={suyo} grande /><b>{suyo.nombre}</b>{!!e.puestoRival && <span>{e.puestoRival}.º</span>}</button>}
    </section>
  );
}

function Temporada({ mundo, alVer, alMundo, extra }: Pick<Props, 'mundo'> & { alVer: (id: string) => void; alMundo: () => void; extra: ReactNode }) {
  const at = mundo.datos.atleta, f = deportePorId(at.deporte!), liga = ligaDeClub(mundo, at.equipo?.clubId ?? null), mia = at.equipo?.clubId, e = encuentroPendiente(mundo);
  const desde = liga ? Math.max(0, Math.min(liga.tabla.length - 5, puestoEn(liga, mia!) - 3)) : 0;
  const filas = e?.corte ?? liga?.tabla.slice(desde, desde + 5).map((x, i) => ({ id: x.id, n: desde + i + 1, pts: x.pts, u: x.u })) ?? [];
  const lista = f.formato === 'combate' ? mundo.datos.deportes.divisiones[`${f.id}-${at.peso}`] : mundo.datos.deportes.circuitos[f.id], orden = at.individual?.circuito === 'mayor' && lista ? rankingDe(lista) : [], aqui = Math.max(0, Math.min(orden.length - 5, orden.findIndex((x) => x.id === TU) - 2));
  const jugados = (at.partidos ?? []).filter((x) => x.anio === mundo.anio), suma = (que: 'goles' | 'pases' | 'nota') => jugados.reduce((n, x) => n + x[que], 0), pasado = at.historia.at(-1), cifra = f.cifras?.[0]?.nombre.toLowerCase();
  const meta = objetivoClub(mundo), voy = e?.puesto ?? (liga && mia ? puestoEn(liga, mia) : 0), total = liga?.equipos.length ?? 20;
  const numeros: [string, string][] = [...(cifra && jugados.length ? [[String(suma('goles')), cifra] as [string, string]] : []), ...(f.cifras?.[1] && jugados.length && !f.media ? [[String(suma('pases')), 'asistencias'] as [string, string]] : []), [String(jugados.length), jugados.length === 1 ? 'partido importante' : 'partidos importantes'], ...(jugados.length ? [[n1(suma('nota') / jugados.length), 'nota media'] as [string, string]] : [])];
  return (
    <>
      <Tramos mundo={mundo} />
      <Proximo mundo={mundo} alVer={alVer} />
      <div className="dos">
        <section>
          <h2>{liga ? 'Clasificación' : 'Ranking'}</h2>
          {filas.length > 0 ? <div className="tabla corta"><table><thead><tr><th><span className="oculto">Puesto</span></th><th>Equipo</th><th>Puntos</th><th>Últimos</th></tr></thead><tbody>{filas.filter((x) => hayClub(mundo, x.id)).map((x) => <tr key={x.id} className={x.id === mia ? 'mio' : ''}><td>{x.n}</td><th scope="row"><NombreClub club={clubPorId(mundo, x.id)} alVer={alVer} /></th><td><b>{x.pts}</b></td><td><Racha de={x.u} /></td></tr>)}</tbody></table></div>
            : orden.length > 0 ? <div className="tabla corta"><table><thead><tr><th><span className="oculto">Puesto</span></th><th>Nombre</th><th>{f.formato === 'combate' ? 'Récord' : 'Puntos'}</th></tr></thead><tbody>{orden.slice(aqui, aqui + 5).map((x, i) => <tr key={x.id} className={x.id === TU ? 'mio' : ''}><td>{aqui + i + 1}</td><th scope="row">{x.n} <Bandera pais={x.pais} /></th><td><b>{f.formato === 'combate' ? `${x.g}-${x.d}-${x.e}` : x.pts.toLocaleString('es-ES')}</b></td></tr>)}</tbody></table></div>
            : <p className="tranquilo">{f.id === 'mma' ? 'La UFC se fija en quien pasa de 65 de nivel, suma al menos seis victorias y casi no pierde.' : f.id === 'boxeo' ? 'Con nivel 60 y seis victorias entrarás en el ranking mundial.' : 'Aún no hay clasificación.'}</p>}
          {(filas.length > 0 || orden.length > 0) && <button className="enlace-texto" onClick={alMundo}>Ver {liga ? 'la tabla completa' : 'el ranking completo'}</button>}
        </section>
        <section>
          <h2>Tus números</h2>
          <dl className="numeros">{numeros.map(([v, t]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>
          {pasado && <p className="tranquilo">El año pasado: {f.cifras ? pasado.cifras.map((x, i) => `${n1(x)} ${f.cifras![i]!.nombre.toLowerCase()}${f.media ? ' por partido' : ''}`).join(' y ') : `${pasado.cifras[0] ?? 0} ${f.formato === 'combate' ? 'combates ganados' : 'puntos'}`}{pasado.partidos ? ` en ${pasado.partidos} ${f.formato === 'combate' ? 'combates' : 'partidos'}` : ''}.</p>}
          {meta && <div className="objetivo"><p>El club te pide <b>{meta.texto}</b>. {!voy ? 'La liga empieza ahora.' : voy <= meta.hasta ? 'Vais cumpliendo.' : 'Vais por detrás.'}</p>{voy > 0 && <Barra nombre="Objetivo del club" valor={voy <= meta.hasta ? 70 + (30 * (meta.hasta - voy)) / Math.max(1, meta.hasta - 1) : Math.max(5, 65 - (60 * (voy - meta.hasta)) / Math.max(1, total - meta.hasta))} />}</div>}
        </section>
      </div>
      {extra}
    </>
  );
}

function Club({ mundo, alCambiar, alAbrirPersona, sueldo, cotizados, jornada, alMundo }: Props & { sueldo: number; cotizados: string; jornada: string; alMundo: () => void }) {
  const at = mundo.datos.atleta, f = deportePorId(at.deporte!), yo = protagonista(mundo), e = at.equipo, m = at.temporada?.minutos, club = e ? clubPorId(mundo, e.clubId) : null, [torneos, setTorneos] = useState(false);
  const rivales = club ? [...club.plantilla].filter((j) => j.p === at.posicion).sort((a, b) => b.v - a.v) : [], aqui = rivales.findIndex((j) => j.id === TU), ver = rivales.map((j, i) => ({ j, i })).filter(({ i }) => i < 4 || i === aqui).slice(0, 5);
  const gente = conPapel(mundo, 'jefe', 'trabajo').slice(0, 8), entrena = conPapel(mundo, 'jefe')[0], seleccion = tituloSeleccion(mundo), s = at.seleccion?.pais ? at.seleccion : null, pais = s?.pais ?? tusSelecciones(mundo)[0];
  const circuito = f.formato === 'combate' ? mundo.datos.deportes.divisiones[`${f.id}-${at.peso}`] : mundo.datos.deportes.circuitos[f.id], ranking = at.individual?.circuito === 'mayor' ? tuPuesto(circuito) : 0;
  const deQue = (id: string) => { const j = club?.plantilla.find((x) => x.id === id); return id === entrena ? persona(mundo, id).sexo === 'mujer' ? 'Entrenadora' : 'Entrenador' : j ? segunGenero(f.posiciones![j.p]!.nombre, persona(mundo, id).sexo) : 'De tu equipo'; };
  return (
    <>
      <div className="dos">
        <section>
          <h2>{e ? 'Tu contrato' : 'Cómo te va'}</h2>
          <dl className="datos">
            <div><dt>Sueldo al año</dt><dd>{enMoneda(mundo, sueldo)}<small>{enMoneda(mundo, sueldo / 12)} al mes</small></dd></div>
            {e && <div><dt>Termina</dt><dd>{e.hasta}{e.vuelve ? <small>En cesión</small> : e.hasta === mundo.anio && <small>Este año</small>}</dd></div>}
            {e && <div><dt>Tu papel</dt><dd>{m === undefined ? 'Por ver' : m > 0.75 ? 'Titular' : m > 0.35 ? 'Rotación' : 'Suplente'}</dd></div>}
            {e && <div><dt>Confianza</dt><dd>{e.confianza >= 80 ? 'Muy alta' : e.confianza >= 60 ? 'Alta' : e.confianza >= 40 ? 'Normal' : 'Baja'}</dd></div>}
            {ranking > 0 && <div><dt>Ranking</dt><dd>{ranking}.º de {circuito!.lista.length}</dd></div>}
            {f.formato === 'combate' && <div><dt>Récord</dt><dd>{at.record.g}-{at.record.d}-{at.record.e}<small>Victorias, derrotas y nulos</small></dd></div>}
            <div><dt>Años cotizados</dt><dd>{cotizados}<small>{jornada}</small></dd></div>
          </dl>
          {e && <div className="opciones">
            <button className="boton" disabled={!!motivoNoTrato(mundo, 'mejora')} onClick={() => alCambiar(juego.enElEquipo(mundo, 'mejora'))}>Pedir una mejora</button>
            <button className="boton principal" onClick={alMundo}>Pedir el traspaso</button>
          </div>}
          {e && <p className="tranquilo antes">{motivoNoTrato(mundo, 'mejora') ? `Mejora: ${motivoNoTrato(mundo, 'mejora')!.toLowerCase()}. ` : ''}Para el traspaso, elige un equipo en «El mundo» y pídelo desde su ficha.</p>}
        </section>
        {ver.length > 0 && <section>
          <h2>Quién juega en tu puesto</h2>
          <ol className="tu-puesto">{ver.map(({ j, i }) => <li key={i} className={j.id === TU ? 'mio' : ''}><i>{i + 1}</i><CaraJugador mundo={mundo} jugador={j} club={club!} /><b>{j.id === TU ? 'Tú' : j.n}</b><strong>{Math.round(j.v)}</strong></li>)}</ol>
          <p className="tranquilo">{aqui > 1 ? 'Hay gente por delante de ti. Entrenar y ganarte la confianza del entrenador te dará minutos.' : aqui === 1 ? 'Solo tienes a una persona por delante.' : `Eres ${yo.sexo === 'hombre' ? 'el' : 'la'} mejor en tu puesto.`}</p>
        </section>}
      </div>
      <section>
        <h2>{e ? 'Tu vestuario' : 'Quién trabaja contigo'}</h2>
        <ul className="tu-vestuario">{gente.map((id) => <li key={id}><button onClick={() => alAbrirPersona(id)}><Retrato mundo={mundo} id={id} tamano="media" /><b>{persona(mundo, id).nombre}</b><span>{deQue(id)}</span><Barra nombre={`Vuestra relación, ${persona(mundo, id).nombre}`} valor={vinculoCon(mundo, id)?.cercania ?? 0} /></button></li>)}</ul>
        <Tratos mundo={mundo} alCambiar={alCambiar} ids={['cena', 'charla', 'minutos', 'agente', 'patrocinio']} />
      </section>
      {seleccion && pais && <>
        <section className="fila-seleccion">
          <Bandera pais={paisDeSeleccion(pais)} />
          <div><h2>Selección de {nombreSeleccion(pais, f.id)}</h2><p>{s ? (s.fuera ? 'La dejaste. No te llamarán mientras no digas que vuelves.' : s.partidos ? `${s.partidos} ${s.partidos === 1 ? 'partido' : 'partidos'} con tu país desde ${s.desde}.` : `Cuentan contigo desde ${s.desde}.`) : `Todavía no te han llamado. Suelen pedir un nivel de ${nivelConvocatoria(mundo, pais)}.`}</p></div>
          <button className="boton" aria-expanded={torneos} onClick={() => setTorneos(!torneos)}>{torneos ? 'Cerrar' : 'Ver los torneos'}</button>
        </section>
        {torneos && <div className="sin-rotulo"><Seleccion mundo={mundo} alCambiar={alCambiar} /></div>}
      </>}
    </>
  );
}

function Vitrina({ mundo, carrera }: Pick<Props, 'mundo'> & { carrera: ReactNode }) {
  const at = mundo.datos.atleta, f = deportePorId(at.deporte!), { sexo } = mundo.datos.deportes, copas = new Map<string, { veces: number; anio: number }>();
  for (const p of at.palmares) copas.set(p.texto, { veces: (copas.get(p.texto)?.veces ?? 0) + 1, anio: p.anio });
  const etapas: { club: string; desde: number; hasta: number; suma: number }[] = [];
  for (const h of at.historia) { const x = etapas.at(-1); if (x?.club === h.club) { x.hasta = h.anio; x.suma += h.cifras[0] ?? 0; } else etapas.push({ club: h.club, desde: h.anio, hasta: h.anio, suma: h.cifras[0] ?? 0 }); }
  const cerca = (dificil: number) => (at.nivel >= dificil + 6 ? 'Entre los favoritos' : at.nivel >= dificil ? 'Posible' : at.nivel >= dificil - 9 ? 'Difícil' : 'Muy lejos todavía');
  return (
    <>
      <div className="dos">
        <section><h2>Tu vitrina</h2>
          {copas.size ? <ul className="tu-vitrina">{[...copas].reverse().slice(0, 6).map(([t, x]) => <li key={t}><Copa metal={metalDe(t)} /><b>{t}</b><span>{x.veces > 1 ? `${x.veces} veces, la última en ${x.anio}` : x.anio}</span></li>)}</ul> : <p className="tranquilo">Todavía está vacía. La primera copa se queda aquí para siempre.</p>}
        </section>
        <section><h2>Premios a tu alcance</h2><dl className="datos premios">{premiosDe(f.id, f.formato === 'equipo').map((id, i) => <div key={id}><dt>{nombrePremio(id, sexo)}<small>{PREMIOS[id][2]}</small></dt><dd>{cerca(i ? 78 : 86)}</dd></div>)}</dl></section>
      </div>
      {etapas.length > 0 && <section><h2>Tu carrera</h2><dl className="datos etapas">{[...etapas].reverse().map((x, i) => <div key={i}><dt>{x.desde}{i === 0 && at.equipo ? ' a hoy' : x.hasta > x.desde ? ` a ${x.hasta}` : ''}, {x.club}</dt><dd>{f.cifras ? `${f.media ? '' : `${n1(x.suma)} ${f.cifras[0]!.nombre.toLowerCase()}`}` || `${x.hasta - x.desde + 1} ${x.hasta === x.desde ? 'temporada' : 'temporadas'}` : `${x.hasta - x.desde + 1} ${x.hasta === x.desde ? 'temporada' : 'temporadas'}`}</dd></div>)}</dl><Plegable nivel="h3" titulo="Año a año"><div className="sin-rotulo"><Historial mundo={mundo} /></div></Plegable></section>}
      <div className="plegables">{carrera}</div>
    </>
  );
}

/** Tu trabajo cuando vives del deporte. */
export function TrabajoDeportivo({ puesto, jornada, sueldo, cotizados, hacer, carrera, otros, ...p }: Props & { puesto: string; jornada: string; sueldo: number; cotizados: string; /** Lo que se hace en el trabajo. */ hacer: ReactNode; carrera: ReactNode; /** Lo que tiene cualquier trabajo: otras ofertas, jubilación, dónde has estado. */ otros: ReactNode }) {
  const { mundo, alCambiar } = p, at = mundo.datos.atleta, f = deportePorId(at.deporte!), yo = protagonista(mundo), e = at.equipo, solo = at.individual;
  const [parte, setParte] = useState<Parte>('temporada'), [club, setClub] = useState<string | null>(null), [retirarse, setRetirarse] = useState(false), mio = e?.clubId ? clubPorId(mundo, e.clubId) : null;
  const donde = f.id === 'mma' ? (solo?.circuito === 'mayor' ? 'UFC' : 'Veladas nacionales') : f.id === 'boxeo' ? 'Boxeo profesional' : `Circuito de ${f.nombre.toLowerCase()}`, dopaje = tituloDopaje(mundo), entrena = conPapel(mundo, 'jefe')[0], falta = flojeas(mundo), consejo = motivoNoTrato(mundo, 'consejo');
  return (
    <div className="tu-deporte">
      <Cabecera deporte={f.id}>
        {mio && <Escudo club={mio} grande />}
        <div>
          <h2>{mio?.nombre ?? donde}</h2>
          <p>{puesto}{f.posiciones && `, ${segunGenero(f.posiciones[at.posicion]!.nombre, yo.sexo).toLowerCase()}`}{at.peso && `, peso ${at.peso.toLowerCase()}`}, desde {e?.desde ?? solo!.desde}</p>
          <p className="tu-nivel"><b aria-label={`Tu nivel: ${Math.round(at.nivel)}`}>{Math.round(at.nivel)}</b><span>{describirNivel(at.nivel)}</span></p>
          {at.merma > 0 && <p>Una lesión te resta ahora {n1(at.merma)} de nivel.</p>}
        </div>
        {mio && <Equipacion club={mio} />}
      </Cabecera>
      <Opciones nombre="Partes de tu deporte" valor={parte} opciones={[['temporada', 'Tu temporada'], ['entrenar', 'Entrenar'], ['club', e ? 'Tu club' : 'Tu equipo'], ['mundo', 'El mundo']]} alElegir={setParte} />
      <Ofertas {...p} alVer={setClub} />
      {parte === 'temporada' ? <Temporada mundo={mundo} alVer={setClub} alMundo={() => setParte('mundo')} extra={<div className="plegables"><Plegable titulo="Qué hacer este año">{hacer}</Plegable></div>} />
        : parte === 'entrenar' ? <>
          <section className="aviso-energia"><div><h2>{at.fatiga >= 60 ? 'Tu cuerpo pide descanso' : at.fatiga >= 30 ? 'Notas el cansancio acumulado' : 'Estás en forma para entrenar'}</h2><p>{at.fatiga >= 60 ? 'Si sigues, mejoras menos y te lesionas más.' : 'Cada habilidad se entrena una vez al año.'}</p></div><button className="boton" disabled={!!motivoNoTrato(mundo, 'descanso')} title={motivoNoTrato(mundo, 'descanso') ?? undefined} onClick={() => alCambiar(juego.enElEquipo(mundo, 'descanso'))}>Descansar unos días</button></section>
          <Entrenar {...p} breve />
          {entrena && <section className="fila-consejo"><Retrato mundo={mundo} id={entrena} tamano="media" /><div><b>{nombreCompleto(persona(mundo, entrena))}, {persona(mundo, entrena).sexo === 'mujer' ? 'tu entrenadora' : 'tu entrenador'}</b>{falta && <p>«Trabaja {falta.toLowerCase()}. Es lo que te falta este año.»</p>}{consejo && <small>{consejo}</small>}</div><button className="boton" disabled={!!consejo} onClick={() => alCambiar(juego.enElEquipo(mundo, 'consejo'))}>Pedirle consejo</button></section>}
          {dopaje && <div className="plegables"><Plegable titulo={dopaje} abierto={dopaje === 'Tu sanción'}><div className="sin-rotulo"><Dopaje mundo={mundo} alCambiar={alCambiar} /></div></Plegable></div>}
        </>
        : parte === 'club' ? <Club {...p} sueldo={sueldo} cotizados={cotizados} jornada={jornada} alMundo={() => setParte('mundo')} />
        : <><Mundial {...p} alVer={setClub} /><Vitrina mundo={mundo} carrera={carrera} /></>}
      <footer className="pie-trabajo">
        <div className="plegables">{otros}</div>
        <button className="enlace-texto" onClick={() => setRetirarse(true)}>Retirarte</button>
      </footer>
      {retirarse && (
        <Dialogo titulo="¿Retirarte?" alCerrar={() => setRetirarse(false)}>
          <p>Dejarás tu contrato y no podrás volver a ser profesional en {f.nombre.toLowerCase()}.</p>
          <div className="acciones"><button className="boton principal" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => { setRetirarse(false); alCambiar(juego.dejarDeporte(mundo, 'retirada')); }}>Retirarte</button><button className="boton suave" onClick={() => setRetirarse(false)}>Cancelar</button></div>
        </Dialogo>
      )}
      {club && hayClub(mundo, club) && <FichaClub mundo={mundo} id={club} alCambiar={alCambiar} alCerrar={() => setClub(null)} alAbrirPersona={p.alAbrirPersona} />}
    </div>
  );
}
