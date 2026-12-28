import { tuCentro } from '../../sistemas/escolares';
import { EquiposCentro } from './EquiposCentro';
import { Dopaje, GanadoresSelecciones, Seleccion } from './Seleccion';
import { useState } from 'react';
import { deportePorId, FISICO, type DeporteId } from '../../datos/deportes/deportes';
import { ciudadPorId, paisPorId } from '../../datos/paises';
import { edadDe, nombreCompleto, persona, protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import * as juego from '../../sistemas';
import {
  costeEntrenar, costePrueba, deportesOrdenados, describirNivel, describirPosible, esProfesional, posibilidadEmpezar, motivoNoDespues, motivoNoElegir, motivoNoEntrenar, motivoNoOferta, motivoNoProbar, motivoNoProfesional, motivoNoUnirse, nivelPara, nivelPosible, pruebasPosibles, traspasoA,
} from '../../sistemas/atleta';
import { caracterDe } from '../../sistemas/caracter';
import { alineacion, clubPorId, conferencia, fuerzaDe, hayClub, ligaDeClub, pesosDe, puestoEn, rankingDe, TU, tuPuesto, zonas, type Club, type Jugador, type Liga, type Rival, paisDeClub } from '../../sistemas/deportes';
import { PREMIOS, premiosDe, nombrePremio } from '../../datos/deportes/premios';
import { claveDeporte } from '../../sistemas/permisos';
import { PermisoDeCasa } from './actividades/Permisos';
import { atleticoParaEdad, describirAtletico } from '../../sistemas/caracter';
import { costeEnergia, energiaDe, vecesHecho, type Requisitos } from '../../sistemas/energia';
import { enMoneda, segunGenero } from '../../sistemas/textos';
import { Bandera } from '../Bandera';
import { Dialogo } from '../Dialogo';
import { Equipacion, Escudo } from '../Equipacion';
import { Medidor } from '../Medidor';
import { Opciones } from '../Opciones';
import { Estampa } from '../Estampa';
import { Azar } from '../../motor/azar';
import { sortearAspecto, type Aspecto } from '../../sistemas/aspecto';
import { sortearCultura } from '../../sistemas/nombres';
import { Copa, metalDe } from '../Copa';
import { Foto, Retrato } from '../Retrato';
import { Cabecera } from './TuDeporte';
import { DE_DEPORTE } from '../estampas/tablas';

export type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void; alAbrirPersona: (id: string) => void };
const numero = (n: number) => n.toLocaleString('es-ES');
const n1 = (n: number) => (Math.round(n * 10) / 10).toString().replace('.', ',');

/** El nivel de un equipo o de un deportista, en diez tramos verdes. */
export function Fuerza({ valor, nombre }: { valor: number; nombre: string }) {
  const v = Math.round(valor);
  return <span className="fuerza" role="meter" aria-label={`Nivel de ${nombre}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v}><span aria-hidden>{Array.from({ length: 10 }, (_, i) => <i key={i} className={v >= i * 10 + 5 ? 'si' : ''} />)}</span><b aria-hidden>{v}</b></span>;
}

export const Racha = ({ de }: { de: string }) => <span className="racha" aria-label={[...de].map((r) => RACHA[r]).join(', ')}>{[...de].map((r, k) => <i key={k} className={r}>{r}</i>)}</span>;
export const NombreClub = ({ club, alVer }: { club: Club; alVer?: (id: string) => void }) => (alVer ? <button className="club" onClick={() => alVer(club.id)}><Escudo club={club} />{club.nombre}</button> : <span className="club"><Escudo club={club} />{club.nombre}</span>);

const Gasta = ({ mundo, r }: { mundo: Mundo; r: Requisitos }) => <small>{costeEnergia(mundo, r) > 0 && `${costeEnergia(mundo, r)} de energía`}{r.coste ? `, ${enMoneda(mundo, r.coste)}` : ''}. </small>;

function Elegir({ mundo, alCambiar, alCerrar }: { mundo: Mundo; alCambiar: Props['alCambiar']; alCerrar?: () => void }) {
  const [id, setId] = useState<DeporteId>('futbol'), [pos, setPos] = useState(0), { sexo } = protagonista(mundo), f = deportePorId(id);
  const pesos = id === 'boxeo' || id === 'mma' ? pesosDe(id, sexo) : [], [peso, setPeso] = useState(''), suyo = pesos.find(([n]) => n === peso)?.[0] ?? pesos[Math.floor(pesos.length / 2)]?.[0], motivo = motivoNoElegir(mundo, id);
  const p = posibilidadEmpezar(mundo, id), atletico = atleticoParaEdad(caracterDe(mundo, mundo.protagonistaId), edadDe(mundo, protagonista(mundo))), sabido = !!mundo.datos.atleta.tecnica[id];
  return (
    <section>
      <h2>{alCerrar ? 'Cambiar de deporte' : 'Elige un deporte'}</h2>
      <p className="tranquilo">Puedes tomártelo como un juego o intentar llegar lejos. Lo que hayas practicado como afición cuenta.</p>
      <div className="fichas" role="group" aria-label="Deportes">{deportesOrdenados.map((x) => <button key={x.id} aria-pressed={id === x.id} onClick={() => { setId(x.id); setPos(0); }}><Estampa de={DE_DEPORTE[x.id]!} mini />{x.nombre}</button>)}</div>
      {f.posiciones && <div className="ajuste"><h3>La posición que quieres</h3><div className="fichas" role="group" aria-label="Posición">{f.posiciones.map((p, i) => <button key={p.nombre} aria-pressed={pos === i} onClick={() => setPos(i)}>{segunGenero(p.nombre, sexo)}</button>)}</div></div>}
      {pesos.length > 0 && <div className="ajuste"><h3>Tu categoría de peso</h3><div className="fichas" role="group" aria-label="Categoría de peso">{pesos.map(([n, k]) => <button key={n} aria-pressed={suyo === n} onClick={() => setPeso(n)}>{n}, hasta {n1(k)} kg</button>)}</div></div>}
      <p className="tranquilo antes">Se compite desde los {f.compite} años y se puede ser profesional desde los 18. Cuenta sobre todo: {f.tecnica.slice(0, 4).map(([, n]) => n.toLowerCase()).join(', ')}.</p>
      <p className="tranquilo antes">{sabido ? 'Ya lo has practicado, así que no tienes que pasar ninguna prueba.' : <>Te harán una prueba. {f.posiciones ? 'Pueden decirte que no, cogerte para otra posición o darte la que pides.' : 'Pueden decirte que no.'} Lo atlético que eres para tu edad: <b>{describirAtletico(atletico).toLowerCase()}</b>. {p >= 0.85 ? 'Lo normal es que te acepten.' : p >= 0.55 ? 'Tienes buenas opciones.' : p >= 0.25 ? 'No lo tienes fácil.' : 'Lo tienes muy difícil.'}</>}</p>
      <PermisoDeCasa mundo={mundo} alCambiar={alCambiar} clave={claveDeporte(id)} />
      <div className="opciones">
        <button className="boton principal" disabled={!!motivo} onClick={() => { alCambiar(juego.elegirDeporte(mundo, id, pos, suyo)); alCerrar?.(); }}>{motivo ?? `Empezar con ${f.nombre.toLowerCase()}`}</button>
        {alCerrar && <button className="boton suave" onClick={alCerrar}>Cancelar</button>}
      </div>
    </section>
  );
}

export function Entrenar({ mundo, alCambiar, breve }: Props & { /** El cansancio ya se dice arriba. */ breve?: boolean }) {
  const at = mundo.datos.atleta, f = deportePorId(at.deporte!), t = at.tecnica[f.id] ?? {}, conocido = at.seguidos >= 1;
  const clave: string[] = f.posiciones?.[at.posicion]?.clave ?? [];
  return (
    <section>
      <h2>Entrenamiento</h2>
      <p className="tranquilo">Cada habilidad se entrena una vez al año. Te queda{energiaDe(mundo) === 1 ? '' : 'n'} {Math.round(energiaDe(mundo))} de energía. {breve ? '' : at.fatiga >= 60 ? 'Tu cuerpo pide descanso: ahora mejoras menos y te lesionas más.' : at.fatiga >= 30 ? 'Notas el cansancio acumulado.' : 'Estás descansad'.concat(protagonista(mundo).sexo === 'hombre' ? 'o.' : 'a.')}</p>
      <div className="habilidades entrenos">
        {([['fisico', 'Entrenamiento físico', FISICO], ['tecnico', 'Entrenamiento técnico', f.tecnica]] as const).map(([tipo, titulo, lista]) => {
          const r = costeEntrenar(tipo, ''), motivos = lista.map(([id]) => motivoNoEntrenar(mundo, tipo, id)), hecha = (id: string) => vecesHecho(mundo, `atleta:${tipo}:${id}`) > 0, falta = motivos.find((m, k) => m && !hecha(lista[k]![0]));
          return (
            <div key={tipo}>
              <h3>{titulo}</h3>
              <p>{falta ?? <>Cada una gasta {costeEnergia(mundo, r)} de energía.</>}</p>
              <ul className="por-entrenar">{lista.map(([id, nombre], k) => (
                <li key={id}>
                  <Medidor nombre={nombre} valor={Math.round((tipo === 'fisico' ? at.fisico[id] : t[id]) ?? 0)} texto={clave.includes(id) ? 'Clave en tu puesto' : ''} />
                  <button className="boton" disabled={!!motivos[k]} aria-label={`Entrenar ${nombre.toLowerCase()}`} onClick={() => alCambiar(juego.entrenar(mundo, tipo, id))}>{hecha(id) ? 'Hecho' : 'Entrenar'}</button>
                </li>
              ))}</ul>
            </div>
          );
        })}
      </div>
      <p className="tranquilo">{conocido ? `${describirPosible(nivelPosible(mundo))}.` : 'Entrena un año entero y sabrás si se te da bien.'}</p>
    </section>
  );
}

export function Ofertas({ mundo, alCambiar, alVer }: Props & { alVer: (id: string) => void }) {
  const { ofertas, equipo } = mundo.datos.atleta;
  if (!ofertas.length) return null;
  const lista = [...ofertas].sort((a, b) => (b.clubId ? fuerzaDe(clubPorId(mundo, b.clubId)) : 100) - (a.clubId ? fuerzaDe(clubPorId(mundo, a.clubId)) : 100));
  return (
    <section>
      <h2>{ofertas.length === 1 ? 'Tienes una oferta' : `Tienes ${ofertas.length} ofertas`}</h2>
      <ul className="listado ofertas-club">
        {lista.map((o) => {
          const club = o.clubId ? clubPorId(mundo, o.clubId) : null, liga = ligaDeClub(mundo, o.clubId), fuera = club?.ciudadId && club.ciudadId !== protagonista(mundo).ciudadId, no = motivoNoOferta(mundo, o, 'aceptar'), noMas = motivoNoOferta(mundo, o, 'negociar');
          return (
            <li key={o.id}>
              <span>
                <strong>{club ? <NombreClub club={club} alVer={alVer} /> : 'UFC'}</strong>
                <small>{{ fichaje: 'Contrato', renovacion: 'Renovación', cesion: 'Cesión', ufc: 'Contrato' }[o.tipo]} hasta {o.hasta}. {liga?.nombre}</small>
                {fuera && <small>Te mudarías a {ciudadPorId(club!.ciudadId!).nombre} <Bandera pais={club!.paisId} /></small>}
                {equipo?.tipo === 'pro' && equipo.hasta! > mundo.anio && o.tipo === 'fichaje' && <small>Pagarían el traspaso a tu club actual</small>}
                {no && <small className="falta">{no}</small>}
              </span>
              <span className="cifra"><b>{enMoneda(mundo, o.sueldo)}</b><small>al año</small></span>
              <span className="opciones">
                <button className="boton principal" disabled={!!no} onClick={() => alCambiar(juego.responderClub(mundo, o.id, 'aceptar'))}>Aceptar</button>
                <button className="boton" disabled={!!noMas} title={noMas ?? undefined} onClick={() => alCambiar(juego.responderClub(mundo, o.id, 'negociar'))}>{o.negociada ? 'Negociada' : 'Negociar'}</button>
                <button className="boton suave" disabled={!!motivoNoOferta(mundo, o, 'rechazar')} onClick={() => alCambiar(juego.responderClub(mundo, o.id, 'rechazar'))}>Rechazar</button>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Los equipos del colegio, el instituto o la universidad, si hay. */
const EnTuCentro = (p: Props) => (tuCentro(p.mundo)?.equipos.length ? <section><h2>En tu centro de estudios</h2><EquiposCentro {...p} /></section> : null);

/** Dónde compites ahora o cómo empezar. */
function Situacion({ mundo, alCambiar, alVer }: Props & { alVer: (id: string) => void }) {
  const at = mundo.datos.atleta, f = deportePorId(at.deporte!), e = at.equipo, yo = protagonista(mundo), pro = esProfesional(mundo);
  if (e) {
    const club = e.clubId ? clubPorId(mundo, e.clubId) : null, liga = ligaDeClub(mundo, e.clubId), puesto = liga ? puestoEn(liga, e.clubId) : 0, m = at.temporada?.minutos;
    return (
      <section>
        <h2>{club ? <NombreClub club={club} alVer={alVer} /> : e.escolar ? `Equipo de ${e.escolar.centro}` : `Equipo infantil de ${f.nombre.toLowerCase()}`}</h2>
        <dl className="datos">
          <div><dt>{pro ? 'Contrato' : 'En el equipo'}</dt><dd>{pro ? (e.vuelve ? `Cedid${yo.sexo === 'hombre' ? 'o' : 'a'} hasta ${e.hasta}` : `Hasta ${e.hasta}`) : `Desde ${e.desde}`}{pro && e.hasta === mundo.anio && <small>Termina este año</small>}</dd></div>
          {pro && <div><dt>Sueldo al año</dt><dd>{enMoneda(mundo, e.sueldo)}</dd></div>}
          {liga && <div><dt>{liga.nombre}</dt><dd>{puesto ? `${puesto}.º el último año` : 'Aún sin clasificación'}</dd></div>}
          {pro && <div><dt>Tu papel</dt><dd>{m === undefined ? 'Por ver' : m > 0.75 ? 'Titular' : m > 0.35 ? 'Rotación' : 'Suplente'}<small>{e.confianza >= 65 ? 'Tu entrenador confía en ti' : e.confianza >= 40 ? 'Te están valorando' : 'Tu entrenador tiene dudas'}</small></dd></div>}
        </dl>
      </section>
    );
  }
  if (at.individual) {
    const circuito = f.formato === 'combate' ? mundo.datos.deportes.divisiones[`${f.id}-${at.peso}`] : mundo.datos.deportes.circuitos[f.id], puesto = at.individual.circuito === 'mayor' ? tuPuesto(circuito) : 0, no = motivoNoProfesional(mundo);
    return (
      <section>
        <h2>{at.individual.escolar ? `Equipo de ${at.individual.escolar.centro}` : at.individual.circuito === 'aficionado' ? 'Compites como aficionad'.concat(yo.sexo === 'hombre' ? 'o' : 'a') : f.id === 'mma' ? (at.individual.circuito === 'mayor' ? 'UFC' : 'Veladas nacionales') : f.id === 'boxeo' ? 'Boxeo profesional' : 'Circuito profesional'}</h2>
        <dl className="datos">
          {puesto > 0 && <div><dt>Ranking</dt><dd>{puesto}.º de {circuito!.lista.length}</dd></div>}
          {f.formato === 'combate' && pro && <div><dt>Récord</dt><dd>{at.record.g}-{at.record.d}-{at.record.e}<small>Victorias, derrotas y nulos</small></dd></div>}
          {at.peso && <div><dt>Peso</dt><dd>{at.peso}</dd></div>}
          <div><dt>Compites desde</dt><dd>{at.individual.desde}</dd></div>
        </dl>
        {!pro && <div className="opciones"><button className="boton principal" disabled={!!no} onClick={() => alCambiar(juego.hacerseProfesional(mundo))}>{no ?? 'Hacerte profesional'}</button></div>}
        {at.individual.circuito === 'local' && <p className="tranquilo antes">{f.id === 'mma' ? 'La UFC se fija en quien pasa de 65 de nivel, suma al menos seis victorias y casi no pierde.' : 'Con nivel 60 y seis victorias entrarás en el ranking mundial.'}</p>}
      </section>
    );
  }
  const no = motivoNoUnirse(mundo), edad = edadDe(mundo, yo);
  return (
    <section>
      <h2>De momento, entrenas por tu cuenta</h2>
      <p className="tranquilo">{f.formato === 'equipo' ? (edad < 16 ? 'En un equipo infantil se aprende más deprisa, y es donde miran los clubes.' : 'En un equipo de aficionados juegas la liga regional y te pueden ver los ojeadores.') : `Compite como aficionado para coger experiencia. Para ser profesional piden un nivel de ${nivelPara(f.id)}.`}</p>
      <div className="opciones"><button className="boton principal" disabled={!!no} onClick={() => alCambiar(juego.competir(mundo))}>{no ?? (f.formato === 'equipo' ? 'Entrar en un equipo' : 'Empezar a competir')}</button></div>
    </section>
  );
}

function Pruebas({ mundo, alCambiar, alVer }: Props & { alVer: (id: string) => void }) {
  const lista = pruebasPosibles(mundo), no = motivoNoProbar(mundo);
  if (!lista.length) return null;
  const joven = lista[0]!.tipo === 'cantera', yaEn = mundo.datos.atleta.equipo?.tipo === 'cantera';
  return (
    <section>
      <h2>{yaEn ? 'Cambiar de cantera' : joven ? 'Pruebas para entrar en una cantera' : 'Pruebas con clubes profesionales'}</h2>
      <p className="tranquilo">{yaEn ? 'Haz una prueba con otro club. Si te cogen, te cambias; si no, sigues donde estás.' : joven ? 'Los clubes se fijan en lo que puedes llegar a ser. Con 18 años deciden si sigues, y antes si destacas mucho.' : 'Miran tu nivel de hoy. Si convences, te ofrecen contrato.'} <Gasta mundo={mundo} r={costePrueba} /></p>
      {no && <p className="tranquilo">{no}</p>}
      <ul className="listado">
        {lista.map(({ club, posibilidad: p }) => (
          <li key={club.id}><span><strong><NombreClub club={club} alVer={alVer} /></strong><small>{ligaDeClub(mundo, club.id)?.nombre}</small></span><span className="cifra"><b>{p > 0.6 ? 'Muy posible' : p > 0.3 ? 'Posible' : p > 0.1 ? 'Difícil' : 'Casi imposible'}</b></span><button className="boton" disabled={!!no} onClick={() => alCambiar(juego.hacerPruebaClub(mundo, club.id))} aria-label={`Hacer una prueba con ${club.nombre}`}>Hacer la prueba</button></li>
        ))}
      </ul>
    </section>
  );
}

/** Los premios individuales de tu deporte, con lo que mira quien los da. */
function Premios({ mundo }: { mundo: Mundo }) {
  const f = deportePorId(mundo.datos.atleta.deporte!), sexo = mundo.datos.deportes.sexo;
  return (
    <section>
      <h2>Premios que puedes ganar</h2>
      <details><summary>Ver cómo se dan en {f.nombre.toLowerCase()}</summary><dl className="explicados">{premiosDe(f.id, f.formato === 'equipo').map((id) => <div key={id}><dt>{nombrePremio(id, sexo)}</dt><dd>{PREMIOS[id][2]}</dd></div>)}</dl></details>
    </section>
  );
}

export function Historial({ mundo }: { mundo: Mundo }) {
  const { historia, palmares } = mundo.datos.atleta;
  if (!historia.length && !palmares.length) return null;
  return (
    <section>
      <h2>Tu historial</h2>
      {palmares.length > 0 && <ul className="huellas">{[...palmares].reverse().map((p, i) => <li key={i}>{p.texto}, {p.anio}</li>)}</ul>}
      {historia.length > 0 && (
        <div className="tabla"><table>
          <thead><tr><th>Año</th><th>Dónde</th><th>Puesto</th><th>{historia.at(-1)!.liga.startsWith('Peso') ? 'Combates' : 'Partidos'}</th><th>Datos</th></tr></thead>
          <tbody>{[...historia].reverse().map((h) => { const f = deportePorId(h.deporte), datos = f.cifras ? h.cifras.map((x, i) => `${n1(x)} ${f.cifras![i]!.nombre.toLowerCase()}`).join(', ') : f.formato === 'combate' ? `${h.cifras[0]} ${h.cifras[0] === 1 ? 'ganado' : 'ganados'}` : `${numero(h.cifras[0] ?? 0)} puntos`; return <tr key={h.anio}><td>{h.anio}</td><th scope="row">{h.club}<small>{h.liga}</small></th><td>{h.puesto ? `${h.puesto}.º` : 'Sin ranking'}</td><td>{h.partidos}</td><td>{datos}</td></tr>; })}</tbody>
        </table></div>
      )}
    </section>
  );
}

/** A qué se dedica quien ha colgado las botas. */
export function DespuesDeCompetir({ mundo, alCambiar }: Omit<Props, 'alAbrirPersona'>) {
  const at = mundo.datos.atleta;
  if (!(at.retirado || at.historia.length > 0) || esProfesional(mundo) || protagonista(mundo).fallecimiento) return null;
  return (
    <section>
      <h2>Después de competir</h2>
      <ul className="listado">
        {([['entrenador', 'Hacerte entrenador', 'Empiezas de segundo y subes si los resultados acompañan'], ['comentarista', 'Comentar partidos', 'Un canal deportivo busca a gente que haya estado dentro']] as const).map(([id, n, d]) => { const no = motivoNoDespues(mundo, id); return <li key={id}><span><strong>{n}</strong><small>{d}</small>{no && <small className="falta">{no}</small>}</span><span /><button className="boton" disabled={!!no} onClick={() => alCambiar(juego.trasLaCarrera(mundo, id))} aria-label={n}>Empezar</button></li>; })}
      </ul>
      <p className="tranquilo antes">También puedes ser representante, montar un gimnasio en «Montar empresa» o cambiar del todo de profesión.</p>
    </section>
  );
}

function Carrera(p: Props & { alVer: (id: string) => void }) {
  const { mundo, alCambiar } = p, at = mundo.datos.atleta, [cambiando, setCambiando] = useState(false), [dejar, setDejar] = useState<'equipo' | 'deporte' | null>(null), muerto = !!protagonista(mundo).fallecimiento;
  if (edadDe(mundo, protagonista(mundo)) < 5) return <p className="tranquilo">A partir de los 5 años podrás apuntarte a un deporte.</p>;
  if (!at.deporte) return <>{!muerto && <EnTuCentro {...p} />}{!muerto && <Elegir mundo={mundo} alCambiar={alCambiar} />}<Historial mundo={mundo} /></>;
  const f = deportePorId(at.deporte), compite = !!at.equipo || !!at.individual;
  return (
    <>
      <section>
        <h2 className="con-mini"><Estampa de={DE_DEPORTE[f.id]!} />{f.nombre}</h2>
        <p className="situacion">{[f.posiciones && segunGenero(f.posiciones[at.posicion]!.nombre, protagonista(mundo).sexo), at.peso && `Peso ${at.peso.toLowerCase()}`].filter(Boolean).join('. ') || 'Deporte individual'}. {describirNivel(at.nivel)}.</p>
        <Fuerza valor={at.nivel} nombre="tu juego" />
        {at.merma > 0 && <p className="tranquilo">Una lesión te resta ahora mismo {n1(at.merma)} puntos de nivel. Los recuperarás al curarte.</p>}
        {at.retirado?.deporte === at.deporte && <p className="tranquilo">Te retiraste en {at.retirado.anio}. Ahora lo practicas por gusto.</p>}
      </section>
      {!muerto && <>
        <Ofertas {...p} />
        <Situacion {...p} />
        {!compite && <EnTuCentro {...p} />}
        <Entrenar {...p} />
        <Pruebas {...p} />
      </>}
      <Seleccion {...p} />
      <Dopaje {...p} />
      <Premios mundo={mundo} />
      <Historial mundo={mundo} />
      {!muerto && (cambiando ? <Elegir mundo={mundo} alCambiar={alCambiar} alCerrar={() => setCambiando(false)} /> : (
        <div className="opciones">
          {!compite && <button className="boton" onClick={() => setCambiando(true)}>Cambiar de deporte</button>}
          {compite && <button className="boton" onClick={() => setDejar('equipo')}>Dejar de competir</button>}
          {!compite && <button className="boton suave" onClick={() => setDejar('deporte')}>Dejar el deporte</button>}
        </div>
      ))}
      {dejar && (
        <Dialogo titulo="¿Dejarlo?" alCerrar={() => setDejar(null)}>
          <p>{dejar === 'deporte' ? 'Perderás forma con el tiempo. Lo que has aprendido no se borra de golpe.' : 'Podrás volver a apuntarte cuando quieras.'}</p>
          <div className="acciones"><button className="boton principal" disabled={!!mundo.datos.sucesos.pendiente} onClick={() => { alCambiar(juego.dejarDeporte(mundo, dejar)); setDejar(null); }}>Dejarlo</button><button className="boton suave" onClick={() => setDejar(null)}>Cancelar</button></div>
        </Dialogo>
      )}
    </>
  );
}

const RACHA: Record<string, string> = { V: 'victoria', E: 'empate', D: 'derrota' };
function Clasificacion({ mundo, liga, alVer }: { mundo: Mundo; liga: Liga; alVer: (id: string) => void }) {
  const f = deportePorId(liga.deporte), z = zonas(liga), mio = mundo.datos.atleta.equipo?.clubId, nba = liga.id === 'nba', empates = liga.tabla.some((x) => x.e);
  if (!liga.tabla.length) return <><p className="tranquilo">La primera temporada termina al pasar el año. Estos son los equipos.</p><ul className="listado">{liga.equipos.map((x) => clubPorId(mundo, x)).sort((a, b) => fuerzaDe(b) - fuerzaDe(a)).map((c) => <li key={c.id}><strong><NombreClub club={c} alVer={alVer} /></strong><Fuerza valor={fuerzaDe(c)} nombre={c.nombre} /></li>)}</ul></>;
  const grupos = nba ? [['Este', liga.tabla.filter((x) => conferencia(x.id) === 0)], ['Oeste', liga.tabla.filter((x) => conferencia(x.id) === 1)]] as const : [['', liga.tabla]] as const, n = liga.equipos.length;
  return (
    <>
      {liga.campeon && <p className="situacion">Campeón de {liga.anio}: {hayClub(mundo, liga.campeon) ? clubPorId(mundo, liga.campeon).nombre : ''}.</p>}
      {grupos.map(([g, filas]) => (
        <div className="tabla" key={g}><table>
          {g && <caption>Conferencia {g}</caption>}
          <thead><tr><th><span className="oculto">Puesto</span></th><th>Equipo</th><th title="Puntos">{f.id === 'baloncesto' ? 'Gan.' : 'Pts'}</th><th title="Jugados">J</th><th title="Ganados">G</th>{empates && <th title="Empatados">E</th>}<th title="Perdidos">P</th><th title="A favor">F</th><th title="En contra">C</th><th title="Diferencia">Dif.</th><th>Últimos</th><th>Nivel</th></tr></thead>
          <tbody>{filas.filter((x) => hayClub(mundo, x.id)).map((x, i) => { const c = clubPorId(mundo, x.id), zona = i < z.europa ? 'europa' : i < z.europa + z.europaLeague ? 'europa2' : (z.asciende && i < z.asciende) || (z.fase && i < z.fase) ? 'europa' : i >= n - z.descenso ? 'baja' : ''; return (
            <tr key={x.id} className={`${zona} ${mio === x.id ? 'mio' : ''}`}><td>{i + 1}</td><th scope="row"><NombreClub club={c} alVer={alVer} /></th><td><b>{x.pts}</b></td><td>{x.j}</td><td>{x.g}</td>{empates && <td>{x.e}</td>}<td>{x.p}</td><td>{numero(x.gf)}</td><td>{numero(x.gc)}</td><td>{x.gf - x.gc > 0 ? '+' : ''}{numero(x.gf - x.gc)}</td><td><Racha de={x.u} /></td><td><Fuerza valor={fuerzaDe(c)} nombre={c.nombre} /></td></tr>); })}</tbody>
        </table></div>
      ))}
      {z.europa > 0 && <p className="tranquilo leyenda"><i className="europa" /> Champions League <i className="europa2" /> Europa League <i className="baja" /> Descenso</p>}
      {!z.europa && (z.asciende > 0 || z.fase > 0) && <p className="tranquilo leyenda"><i className="europa" /> {z.asciende ? 'Ascienden' : 'Juegan por el título'}{z.descenso > 0 && <> <i className="baja" /> Descenso</>}</p>}
      <div className="habilidades">
        {f.cifras!.map((c, i) => liga.lideres[i]?.length ? <div key={c.nombre}><h3>Más {c.nombre.toLowerCase()}{f.media ? ' por partido' : ''}</h3><ol className="lideres">{liga.lideres[i]!.slice(0, 8).map((x) => <li key={x.n + x.club} className={x.tu ? 'mio' : ''}><span>{x.n}<small>{hayClub(mundo, x.club) ? clubPorId(mundo, x.club).nombre : ''}</small></span><b>{n1(x.valor)}</b></li>)}</ol></div> : null)}
        {liga.campeones.length > 1 && <div><h3>Campeones</h3><ol className="lideres">{[...liga.campeones].reverse().slice(0, 8).map((x) => <li key={x.anio}><span>{hayClub(mundo, x.id) ? clubPorId(mundo, x.id).nombre : 'Un club desaparecido'}</span><b>{x.anio}</b></li>)}</ol></div>}
      </div>
    </>
  );
}

function Ranking({ mundo, lista, combate, campeones, tope = 20 }: { mundo: Mundo; lista: Rival[]; combate?: boolean; campeones?: Record<string, string>; tope?: number }) {
  const [todos, setTodos] = useState(false), orden = rankingDe({ lista }), yo = orden.findIndex((x) => x.id === TU), ver = orden.map((x, i) => ({ x, i })).filter(({ i }) => todos || i < tope || i === yo);
  const cinturones = (id: string) => Object.entries(campeones ?? {}).filter(([, x]) => x === id).map(([o]) => o);
  return (
    <>
      <div className="tabla"><table>
        <thead><tr><th><span className="oculto">Puesto</span></th><th>Nombre</th>{combate ? <th>Récord</th> : <th>Puntos</th>}<th>Edad</th>{!combate && <th>Títulos</th>}<th>Nivel</th></tr></thead>
        <tbody>{ver.map(({ x, i }) => <tr key={x.id} className={x.id === TU ? 'mio' : ''}><td>{i + 1}</td><th scope="row">{x.n} <Bandera pais={x.pais} />{cinturones(x.id).length > 0 && <small>{campeones && 'UFC' in campeones ? 'Campeón' : `Título ${cinturones(x.id).join(', ')}`}</small>}</th><td>{combate ? `${x.g}-${x.d}-${x.e}` : numero(x.pts)}</td><td>{mundo.anio - x.a}</td>{!combate && <td>{x.tit}</td>}<td><Fuerza valor={x.v} nombre={x.n} /></td></tr>)}</tbody>
      </table></div>
      {orden.length > tope && <button className="boton suave" onClick={() => setTodos(!todos)}>{todos ? 'Ver solo los primeros' : `Ver los ${orden.length}`}</button>}
    </>
  );
}

const LIGAS_FIJAS = ['laliga', 'premier', 'seriea', 'bundesliga', 'ligue1', 'brasileirao', 'argentina', 'saudi', 'nba'];
/** Clasificaciones, rankings y premios de todo lo que se está jugando. */
export function Mundial({ mundo, alVer }: Props & { alVer: (id: string) => void }) {
  const d = mundo.datos.deportes, at = mundo.datos.atleta, mia = ligaDeClub(mundo, at.equipo?.clubId ?? null);
  const divisiones = Object.values(d.divisiones), circuitos = Object.values(d.circuitos), copas = Object.values(d.copas);
  const ligas = [...new Set([...(mia ? [mia.id] : []), ...LIGAS_FIJAS, ...Object.keys(d.ligas)])].filter((x) => d.ligas[x] && (LIGAS_FIJAS.includes(x) || x === mia?.id || d.ligas[x]!.paisId === protagonista(mundo).paisId));
  const suya = at.deporte && (d.circuitos[at.deporte] || at.deporte === 'boxeo' || at.deporte === 'mma') ? at.deporte : null;
  const [que, setQue] = useState<string>(mia?.id ?? suya ?? 'laliga'), [peso, setPeso] = useState(at.peso);
  const liga = d.ligas[que], circuito = d.circuitos[que], pesos = divisiones.filter((x) => x.deporte === que), division = pesos.find((x) => x.peso === peso) ?? pesos[Math.floor(pesos.length / 2)];
  const jugados = d.tuyos.jugados.filter((j) => j.comp === que), nba = at.deporte === 'baloncesto', [resto, setResto] = useState(false), otra = (x: string) => x === 'nba' || (d.ligas[x] && d.ligas[x]!.deporte !== 'futbol') , fichas = ligas.filter((x) => (nba ? x === mia?.id || d.ligas[x]!.deporte === 'baloncesto' : x === mia?.id || !otra(x))), demas = ligas.filter((x) => !fichas.includes(x)), anio = Math.max(0, ...d.premios.map((p) => p.anio));
  return (
    <>
      <div className="fichas" role="group" aria-label="Competiciones">
        {suya && <button aria-pressed={que === suya} onClick={() => setQue(suya)}>{suya === 'mma' ? 'UFC' : deportePorId(suya).nombre}</button>}
        {fichas.map((x) => <button key={x} aria-pressed={que === x} onClick={() => setQue(x)}>{d.ligas[x]!.nombre}</button>)}
        {!!d.selecciones?.length && <button aria-pressed={que === 'selecciones'} onClick={() => setQue('selecciones')}>Selecciones y Juegos</button>}
        {copas.some((c) => c.campeon) && <button aria-pressed={que === 'copas'} onClick={() => setQue('copas')}>Copas y Europa</button>}
        {d.premios.length > 0 && <button aria-pressed={que === 'premios'} onClick={() => setQue('premios')}>Premios</button>}
        <button aria-expanded={resto} onClick={() => setResto(!resto)}>Otros deportes</button>
      </div>
      {resto && <div className="fichas" role="group" aria-label="Otros deportes">
        {demas.map((x) => <button key={x} aria-pressed={que === x} onClick={() => setQue(x)}>{d.ligas[x]!.nombre}</button>)}
        {circuitos.filter((c) => c.deporte !== suya).map((c) => <button key={c.deporte} aria-pressed={que === c.deporte} onClick={() => setQue(c.deporte)}>{deportePorId(c.deporte).nombre}</button>)}
        {suya !== 'boxeo' && <button aria-pressed={que === 'boxeo'} onClick={() => setQue('boxeo')}>Boxeo</button>}{suya !== 'mma' && <button aria-pressed={que === 'mma'} onClick={() => setQue('mma')}>UFC</button>}
      </div>}
      <section>
        {liga ? <><h2>{liga.nombre}</h2><p className="tranquilo">Pulsa un equipo para ver su ficha{esProfesional(mundo) && at.deporte === liga.deporte ? ' y pedirle que te fiche' : ''}.{liga === mia && d.tuyos.pendientes.length > 0 ? ' Aún no cuentan los partidos que te quedan por jugar.' : ''}</p><Clasificacion mundo={mundo} liga={liga} alVer={alVer} />
          {jugados.length > 0 && <details><summary>Tus {jugados.length} partidos de este año</summary><ol className="lideres">{jugados.map((j, i) => <li key={i} className={j.clave ? 'mio' : ''}><span>{j.casa ? 'En casa contra' : 'Fuera contra'} {hayClub(mundo, j.rival) ? clubPorId(mundo, j.rival).nombre : 'otro equipo'}</span><b>{j.gf}-{j.gc}</b></li>)}</ol></details>}</>
          : circuito ? <><h2>{deportePorId(circuito.deporte).nombre}</h2><Ranking key={que} mundo={mundo} lista={circuito.lista} />
            {circuito.torneos.length > 0 && <><h3>Ganadores del año</h3><ol className="lideres">{circuito.torneos.map((t, i) => <li key={i}><span>{t.nombre}{t.superficie && <small>Pista {t.superficie}</small>}</span><b>{t.campeon}</b></li>)}</ol></>}</>
          : division ? <><h2>{que === 'mma' ? 'UFC' : 'Boxeo'}, peso {division.peso.toLowerCase()}</h2><div className="fichas" role="group" aria-label="Categoría de peso">{pesos.map((x) => <button key={x.id} aria-pressed={division === x} onClick={() => setPeso(x.peso)}>{x.peso}</button>)}</div><Ranking key={division.id} mundo={mundo} lista={division.lista} campeones={division.campeones} combate tope={16} /></>
          : que === 'selecciones' ? <GanadoresSelecciones mundo={mundo} />
          : que === 'copas' ? <><h2>Copas y Europa</h2><ol className="lideres">{copas.filter((c) => c.campeon).map((c) => <li key={c.nombre}><span>{c.nombre}<small>{c.anio}{c.final && c.final.every((x) => hayClub(mundo, x)) ? `. Final: ${c.final.map((x) => clubPorId(mundo, x).nombre).join(' y ')}` : ''}</small></span><b>{hayClub(mundo, c.campeon!) ? clubPorId(mundo, c.campeon!).nombre : ''}</b></li>)}</ol>
            {d.copas.champions?.tabla && <><h3>Fase de liga de la Champions</h3><div className="tabla"><table><thead><tr><th><span className="oculto">Puesto</span></th><th>Equipo</th><th>Pts</th><th>G</th><th>E</th><th>P</th><th>Dif.</th></tr></thead><tbody>{d.copas.champions.tabla.filter((x) => hayClub(mundo, x.id)).map((x, i) => <tr key={x.id} className={`${i < 8 ? 'europa' : i < 24 ? 'europa2' : ''} ${x.id === at.equipo?.clubId ? 'mio' : ''}`}><td>{i + 1}</td><th scope="row"><NombreClub club={clubPorId(mundo, x.id)} alVer={alVer} /></th><td><b>{x.pts}</b></td><td>{x.g}</td><td>{x.e}</td><td>{x.p}</td><td>{x.gf - x.gc}</td></tr>)}</tbody></table></div></>}</>
          : <><h2>Premios de {anio}</h2>{deportesOrdenados.filter((f) => d.premios.some((p) => p.anio === anio && p.deporte === f.id)).sort((a, b) => Number(b.id === at.deporte) - Number(a.id === at.deporte)).map((f) => <div key={f.id} className="premios-de"><h3>{f.nombre}</h3><ol className="lideres">{d.premios.filter((p) => p.anio === anio && p.deporte === f.id).map((p, i) => <li key={i} className={p.tu ? 'mio' : ''}><span>{p.nombre}{p.club && <small>{p.club}</small>}</span><b>{p.quien}</b></li>)}</ol></div>)}</>}
      </section>
    </>
  );
}

const ESTADIOS = ['Estadio de {c}', 'Campo del Río', 'Parque {c}', 'Arena {c}', 'Estadio Central', 'Campo de la Colina', 'Estadio del Puerto', 'Nuevo {c}'], BAJO_TECHO = ['Pabellón de {c}', 'Palacio de los Deportes', 'Arena {c}', 'Pabellón Central', 'Centro {c}'];
/** Dónde juega un club y cuánta gente cabe. Sale siempre lo mismo. */
function estadioDe(c: Club): { nombre: string; aforo: number } {
  const n = deNombre(c.id), techo = c.deporte === 'baloncesto' || c.deporte === 'voleibol', lista = techo ? BAJO_TECHO : ESTADIOS, lleno = Math.max(0.03, (c.rep - 40) / 55) ** 1.7;
  return { nombre: lista[n % lista.length]!.replace('{c}', c.ciudad), aforo: Math.round((techo ? 2500 + 17_000 * lleno : 4000 + 74_000 * lleno) / 100 + (n % 9)) * 100 };
}
const deNombre = (x: string) => [...x].reduce((n, l) => (n * 31 + l.charCodeAt(0)) % 1_000_003, 7);
const caras = new Map<string, Aspecto>();
/** La cara de un jugador: la suya si lo conoces; si no, siempre la misma para el mismo nombre. */
export function CaraJugador({ mundo, jugador: j, club }: { mundo: Mundo; jugador: Pick<Jugador, 'n' | 'a' | 'id'>; club: Club }) {
  const id = j.id === TU ? mundo.protagonistaId : j.id;
  if (id && mundo.personas[id]) return <Retrato mundo={mundo} id={id} tamano="pequena" />;
  const { sexo } = mundo.datos.deportes, clave = `${j.n}|${sexo}|${club.paisId}`;
  if (!caras.has(clave)) { const azar = new Azar({ azar: deNombre(clave) }); caras.set(clave, sortearAspecto(azar, sexo, [], {}, { paisId: club.paisId, cultura: sortearCultura(azar, club.paisId) })); }
  return <Foto aspecto={caras.get(clave)!} sexo={sexo} edad={mundo.anio - j.a} tamano="pequena" />;
}
const posible = (n: number) => (n > 0.7 ? 'Muy posible' : n > 0.45 ? 'Posible' : n > 0.2 ? 'Difícil' : 'Muy difícil');

/** La ficha de un equipo: escudo, estadio, colores, entrenador, títulos y plantilla. Si vives de esto, puedes pedirle que te fiche. */
export function FichaClub({ mundo, id, alCambiar, alCerrar, alAbrirPersona }: { mundo: Mundo; id: string; alCambiar: Props['alCambiar']; alCerrar: () => void; alAbrirPersona: (id: string) => void }) {
  const c = clubPorId(mundo, id), liga = ligaDeClub(mundo, id), f = deportePorId(c.deporte), once = c.plantilla.length ? alineacion(c) : [], puesto = liga ? puestoEn(liga, id) : 0, titulos = Object.entries(c.titulos), campo = estadioDe(c), at = mundo.datos.atleta;
  const x = at.deporte === c.deporte && at.equipo?.tipo === 'pro' && at.equipo.clubId !== id ? traspasoA(mundo, id) : null;
  const quien = (j: { n: string; id?: string }) => (j.id === TU ? 'Tú' : j.id && mundo.personas[j.id] ? <button className="enlace-texto" onClick={() => { alCerrar(); alAbrirPersona(j.id!); }}>{nombreCompleto(persona(mundo, j.id))}</button> : j.n);
  return (
    <Dialogo titulo={c.nombre} alCerrar={alCerrar}>
      <div className="ficha-equipo">
        <Cabecera deporte={c.deporte}><Escudo club={c} grande /><div><p>{c.ciudad}, {paisPorId(paisDeClub(c)).nombre} <Bandera pais={paisDeClub(c)} /></p><p>{liga?.nombre}{puesto ? `, ${puesto}.º` : ''}</p><p className="tu-nivel"><b aria-label={`Nivel del equipo: ${Math.round(fuerzaDe(c))}`}>{Math.round(fuerzaDe(c))}</b><span>{c.rep >= 88 ? 'De los grandes del mundo' : c.rep >= 78 ? 'Un club muy fuerte' : c.rep >= 68 ? 'Un buen club' : c.rep >= 55 ? 'Un club de media tabla' : 'Un club modesto'}</span></p></div><Equipacion club={c} /></Cabecera>
        <dl className="datos">
          <div><dt>Estadio</dt><dd>{campo.nombre}<small>{numero(campo.aforo)} asientos</small></dd></div>
          <div><dt>Colores</dt><dd className="sus-colores">{c.colores.map((k, i) => <i key={i} style={{ background: k }} />)}</dd></div>
          <div><dt>Entrena</dt><dd>{quien(c.dt)}<small>Desde {c.dt.desde}</small></dd></div>
          <div><dt>Títulos</dt><dd>{titulos.reduce((n, [, k]) => n + k, 0) || 'Ninguno todavía'}</dd></div>
        </dl>
        {titulos.length > 0 && <ul className="tu-vitrina">{titulos.map(([t, n]) => <li key={t}><Copa metal={metalDe(t)} /><b>{t}</b><span>{n > 1 ? `${n} veces` : 'Una vez'}</span></li>)}</ul>}
        {x && <section className="traspaso">
          <h3>Pedir el traspaso</h3>
          {x.no ? <p>{x.no}.</p> : <dl className="datos">
            <div><dt>Que te quieran</dt><dd>{posible(x.quieren)}<small>{x.delante ? `${x.delante} mejor${x.delante > 1 ? 'es' : ''} que tú en tu puesto` : 'Nadie mejor que tú en tu puesto'}</small></dd></div>
            {x.dejan !== null && <div><dt>Que tu club te deje salir</dt><dd>{posible(x.dejan)}<small>Contrato hasta {at.equipo!.hasta}</small></dd></div>}
          </dl>}
          {!x.no && <button className="boton principal" onClick={() => { alCerrar(); alCambiar(juego.pedirTraspaso(mundo, id)); }}>Pedir el traspaso</button>}
        </section>}
        {c.plantilla.length > 0 ? <><h3>Plantilla</h3><ul className="plantilla">{[...c.plantilla].sort((a, b) => a.p - b.p || b.v - a.v).map((j, i) => <li key={i} className={j.id === TU ? 'mio' : ''}><CaraJugador mundo={mundo} jugador={j} club={c} /><span><b>{quien(j)}</b><small>{segunGenero(f.posiciones![j.p]!.nombre, mundo.datos.deportes.sexo)}, {mundo.anio - j.a} años{once.includes(j) ? ', titular' : ''}</small></span><strong aria-label={`Nivel ${Math.round(j.v)}`}>{Math.round(j.v)}</strong></li>)}</ul></> : <p className="tranquilo">De este equipo solo se siguen los resultados.</p>}
        {c.historial.length > 0 && <details><summary>Últimas temporadas</summary><ol className="lideres">{[...c.historial].reverse().map((h) => <li key={`${h.anio}${h.liga}`}><span>{h.anio}<small>{mundo.datos.deportes.ligas[h.liga]?.nombre}</small></span><b>{h.puesto}.º</b></li>)}</ol></details>}
      </div>
      <div className="acciones"><button className="boton suave" onClick={alCerrar}>Cerrar</button></div>
    </Dialogo>
  );
}

/** Las ofertas de clubes para quien todavía no vive del deporte. */
export function OfertasClub(p: Props) {
  const [club, setClub] = useState<string | null>(null);
  return <><Ofertas {...p} alVer={setClub} />{club && hayClub(p.mundo, club) && <FichaClub mundo={p.mundo} id={club} alCambiar={p.alCambiar} alCerrar={() => setClub(null)} alAbrirPersona={p.alAbrirPersona} />}</>;
}

export function Deportes({ alTrabajo, ...p }: Props & { /** Cuando vives de esto, está todo en «Trabajo». */ alTrabajo: () => void }) {
  const [ver, setVer] = useState<'carrera' | 'mundo'>('carrera'), [club, setClub] = useState<string | null>(null);
  if (esProfesional(p.mundo)) return (
    <section>
      <h2>Vives del deporte</h2>
      <p className="situacion">Tu contrato, el entrenamiento, el vestuario y las competiciones están en «Trabajo y estudios».</p>
      <button className="boton principal" onClick={alTrabajo}>Ir a tu trabajo</button>
    </section>
  );
  return (
    <div className="deportes">
      <Opciones nombre="Partes del deporte" valor={ver} opciones={[['carrera', 'Tu deporte'], ['mundo', 'Competiciones']]} alElegir={setVer} />
      {ver === 'carrera' ? <Carrera {...p} alVer={setClub} /> : <Mundial {...p} alVer={setClub} />}
      {club && hayClub(p.mundo, club) && <FichaClub mundo={p.mundo} id={club} alCambiar={p.alCambiar} alCerrar={() => setClub(null)} alAbrirPersona={p.alAbrirPersona} />}
    </div>
  );
}
