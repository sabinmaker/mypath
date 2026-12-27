/** Tus partidos, jugada a jugada: el campo, cómo va y las tres cosas que puedes hacer. */
import type { CSSProperties } from 'react';
import fuera from '../dibujos/motos/fuera.webp';
import rival1 from '../dibujos/motos/rival1.webp';
import rival2 from '../dibujos/motos/rival2.webp';
import tuMoto from '../dibujos/motos/yo.webp';
import { circuito, pista, VISTA_PISTA } from '../dibujos/pistas.mjs';
import type { DeporteId } from '../datos/deportes/deportes';
import { protagonista } from '../motor/consultas';
import type { Mundo } from '../motor/tipos';
import { encuentroPendiente } from '../sistemas/atleta';
import { clubPorId } from '../sistemas/deportes';
import { comoVa, conRuedas, jugadaDe, opcionesPartido, type JugadaHecha, type Partido } from '../sistemas/partido';
import { nombreEquipo } from '../sistemas/seleccion';
import { coloresSeleccion } from '../datos/deportes/selecciones';
import { Escudo, type VistaClub } from './Equipacion';
import { figura } from './escenas/Escenario';
import { imagenConLuces } from './escenas/realce';
import { useFoto } from './escenas/revelado';
import { Foto } from './Retrato';
import type { Gesto } from './retratos/gestos';

/** El partido que se está jugando, si lo que hay que decidir es suyo. */
export function partidoEnMarcha(mundo: Mundo): Partido | null {
  const p = mundo.datos.sucesos.pendiente, at = mundo.datos.atleta;
  if (p?.origen === 'deporte' && /^(antes|durante:)/.test(p.sucesoId)) return at.encuentro?.partido ?? null;
  return p?.origen === 'seleccion' && p.sucesoId.startsWith('jugada:') ? at.seleccion?.enJuego?.partido ?? null : null;
}
type Final = 'bien' | 'mal' | null;
/** Dónde va cada moto: imagen, x, y del apoyo y tamaño, en el lienzo de 960 por 540. */
type Moto = [string, number, number, number, number?];
const POLVO = '<g filter="url(#b6)" fill="#d8c69b" opacity=".85"><ellipse cx="258" cy="420" rx="46" ry="12"/><ellipse cx="226" cy="410" rx="38" ry="15"/><ellipse cx="196" cy="420" rx="42" ry="10"/></g>';
function motos(final: Final, puesto: number): Moto[] {
  const delante = Math.min(2, puesto - 1);
  if (final === 'mal') return [[rival1, 800, 312, 115], [rival2, 868, 284, 74], [fuera, 262, 425, 270, 0.42]];
  if (final === 'bien') return [...(delante ? [[rival2, 722, 270, 80] as Moto] : []), [rival1, 480, 400, 225], [tuMoto, 610, 425, 260]];
  return [...([[rival2, 722, 268, 66], [rival1, 628, 322, 132]] as Moto[]).slice(2 - delante), [tuMoto, 400, 462, 290]];
}
/** El campo o la pista, con quien juega delante. */
export function Pista({ mundo, deporte, final, puesto = 3, children }: { mundo: Mundo; deporte: DeporteId; final: Final; puesto?: number; children?: React.ReactNode }) {
  const enMoto = deporte === 'motociclismo', seSale = enMoto && final === 'mal', yo = figura(mundo, mundo.protagonistaId), gesto: Gesto | null = final === 'bien' ? 'bien' : final === 'mal' ? 'triste' : null;
  const foto = useFoto(`pista|${deporte}|${seSale}`, () => imagenConLuces(VISTA_PISTA, seSale ? circuito({ ox: 6.5, extra: POLVO }) : pista(deporte), { luces: '', foto: 1200 }));
  return (
    <div className="campo-juego" data-final={final ?? undefined}>
      {foto && <img className="fondo" src={foto} alt="" />}
      {enMoto ? motos(final, puesto).map(([src, x, y, t, cx = 0.33], i) => <img key={i} className="moto" src={src} alt="" style={{ left: `${(x - t * cx) / 9.6}%`, top: `${(y - t * 0.915) / 5.4}%`, width: `${t / 9.6}%` }} />)
        : yo && <span className="quien-juega" aria-hidden><Foto aspecto={yo.aspecto} sexo={yo.sexo} edad={yo.edad} tamano="busto" elegido gesto={gesto} /></span>}
      {children}
    </div>
  );
}

const TRAZADO = 'M22 84C10 70 16 54 32 52C52 50 46 30 62 20C82 8 100 22 94 38C90 50 104 56 118 46C136 34 152 48 146 66C140 88 118 82 100 88C74 97 40 104 22 84Z';
/** El circuito desde arriba, con dónde vais. */
function Mapa({ p }: { p: Partido }) {
  const aqui = 18 + p.paso * 19, punto = (donde: number, color: string, w: number) => <><path d={TRAZADO} pathLength={100} className="punto" style={{ stroke: '#fff', strokeWidth: w + 4, strokeDashoffset: -(donde % 100) }} /><path d={TRAZADO} pathLength={100} className="punto" style={{ stroke: color, strokeWidth: w, strokeDashoffset: -(donde % 100) }} /></>;
  return <svg className="mapa" viewBox="0 0 160 110" aria-hidden><path d={TRAZADO} stroke="#fff" strokeWidth="9" /><path d={TRAZADO} stroke="#22313d" strokeWidth="5" />{p.yo > 2 && punto(aqui + 9, '#30343b', 11)}{p.yo > 1 && punto(aqui + 5, '#b8232d', 11)}{punto(aqui, '#f2b233', 14)}</svg>;
}
/** Quién juega contra quién, con sus escudos si los tienen. */
function bandos(mundo: Mundo, p: Partido): [tuyo: { nombre: string; club?: VistaClub }, suyo: { nombre: string; club?: VistaClub }] {
  const at = mundo.datos.atleta, sel = at.seleccion?.enJuego?.partido === p ? at.seleccion : null, yo = protagonista(mundo).nombre;
  if (sel) { const nombre = nombreEquipo(sel.pais, p.deporte, sel.enJuego!.id); return [{ nombre, club: { id: `sel-${sel.pais}`, nombre, colores: coloresSeleccion(sel.pais), deporte: p.deporte } }, { nombre: p.rival }]; }
  const e = encuentroPendiente(mundo), tuyo = e && (e.tipo === 'liga' || e.tipo === 'final') && at.equipo?.clubId ? clubPorId(mundo, at.equipo.clubId) : undefined, suyo = tuyo && e ? clubPorId(mundo, e.rival) : undefined;
  return [{ nombre: tuyo?.nombre ?? yo, ...(tuyo && { club: tuyo }) }, { nombre: p.rival, ...(suyo && { club: suyo }) }];
}
const Barra = ({ nombre, valor, color }: { nombre: string; valor: number; color: string }) => <div className="barra-juego"><span>{nombre}</span><b>{valor}</b><i style={{ '--v': `${valor}%`, '--c': color } as CSSProperties} /></div>;
/** Si sale bien en voz baja, y si sale mal también se cuenta. */
export const Jugadas = ({ lista }: { lista: JugadaHecha[] }) => <ol className="jugadas-hechas">{lista.map((h, i) => <li key={i} data-bien={h.bien}><b>{h.paso}</b><span>{h.hecho}. {h.dicho}</span>{h.va && <em>{h.va.replace(/ en .*/, '')}</em>}</li>)}</ol>;

/** El cuadro entero de una jugada: se elige una de tres cosas. */
export function CuadroPartido({ mundo, partido: p, titulo, texto, alDecidir }: { mundo: Mundo; partido: Partido; titulo: React.RefObject<HTMLHeadingElement | null>; texto: string; alDecidir: (id: string) => void }) {
  const { pendiente } = mundo.datos.sucesos, antes = pendiente!.sucesoId === 'antes', ultima = p.hechas.at(-1), [tu, otro] = bandos(mundo, p), motor = conRuedas(p.deporte), carrera = p.cuenta === 'puesto';
  const hueco = carrera && p.yo > 1 && p.campo ? Math.max(0.1, (p.campo[p.yo - 2]! - p.tuyo - p.aire - p.ventaja) * 0.12) : 0, final: Final = ultima ? (ultima.bien ? 'bien' : 'mal') : null;
  const cartas = antes ? pendiente!.opciones.filter((o) => o.id !== 'solo').map((o) => ({ id: o.id, texto: o.texto, detalle: o.detalle, pie: '', facil: '' })) : opcionesPartido(mundo, p).map((o) => ({ id: o.id, texto: o.texto, detalle: o.repetida ? `${o.detalle} Ya lo has hecho: se lo esperan.` : o.detalle, pie: `${o.habilidad}: ${o.nivel}`, facil: o.facil as string }));
  return (
    <>
      <Pista mundo={mundo} deporte={p.deporte} final={final} puesto={p.yo}>
        {carrera ? <dl className="marcador carrera"><div><dt>Puesto</dt><dd>{p.yo}.º</dd></div><div><dt>{antes ? 'Falta' : 'Vas por'}</dt><dd>{antes ? p.pasos[0] : p.pasos[p.paso]}</dd></div>{motor && hueco > 0 && <div><dt>Al de delante</dt><dd>{hueco.toFixed(1).replace('.', ',')} s</dd></div>}</dl>
          : <div className="marcador"><span>{tu.club && <Escudo club={tu.club} />}{tu.nombre}</span><b>{p.yo} - {p.otro}</b><span>{otro.club && <Escudo club={otro.club} />}{otro.nombre}</span><small>{antes ? 'Aún no ha empezado' : `${p.pasos[p.paso]}${p.cuenta === 'marcador' ? '' : p.cuenta === 'sets' ? ', en sets' : ', en asaltos'}`}</small></div>}
        {motor && <Mapa p={p} />}
        <div className="llevas">{motor && <Barra nombre="Neumáticos" valor={p.ruedas} color="#f0b429" />}<Barra nombre="Fuerzas" valor={p.fuerzas} color="#3ecb78" /></div>
      </Pista>
      <section className="cuenta decision partido" key={`${pendiente!.sucesoId}|${p.nombre}`}>
        <ol className="pasos-juego" aria-label="Cómo va el partido">{p.pasos.map((x, i) => <li key={i} data-paso={p.hechas[i] ? (p.hechas[i]!.bien ? 'bien' : 'mal') : i === p.paso && !antes ? 'ahora' : undefined} aria-current={i === p.paso && !antes ? 'step' : undefined}>{x}</li>)}</ol>
        {ultima && <p className="paso" data-bien={ultima.bien} aria-live="polite"><b>{ultima.bien ? 'Ha salido bien.' : 'No ha salido.'}</b> {ultima.dicho} {carrera ? `Vas ${comoVa(p)}` : ''}</p>}
        <h2 id="pregunta" ref={titulo} tabIndex={-1}>{antes ? '¿Cómo sales?' : jugadaDe(p).texto}</h2>
        <p id="suceso">{antes ? texto.replace(/ ?¿Cómo sales\?$/, '') : `${p.nombre}${carrera ? '' : `, contra ${p.rival}`}. ¿Qué haces?`}</p>
        <div className="caminos cartas">{cartas.map((c) => <button key={c.id} onClick={() => alDecidir(c.id)}>{c.texto}<small>{c.detalle}</small>{c.pie && <small className="cuenta-esto">{c.pie}</small>}{c.facil && <em data-facil={c.facil}>{c.facil}</em>}</button>)}</div>
      </section>
    </>
  );
}
