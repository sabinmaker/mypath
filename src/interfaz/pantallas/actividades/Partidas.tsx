import { useEffect, useRef, useState } from 'react';
import { casilla, enJaque, esDe, finAjedrez, INICIO, jugadas, mover, NOMBRE_PIEZA, responder, type Jugada, type Tablero } from '../../../datos/ajedrez';
import { persona, protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { acabarPartida } from '../../../sistemas';
import { caracterDe } from '../../../sistemas/caracter';
import { costeEnergia } from '../../../sistemas/energia';
import { dardosRival, describirRival, JUEGOS, motivoNoPartida, nivelRival, puntosDardo, requisitoPartida, rivalesDe, type FinPartida, type JuegoMesa } from '../../../sistemas/partidas';
import { etiqueta } from '../../../sistemas/vinculos';
import { Dialogo } from '../../Dialogo';
import { Estampa } from '../../Estampa';
import { Dibujo } from '../../escenas/Escenario';
import { o, p } from '../../escenas/formas';
import { Gasto, propio } from './piezas';

/** Las piezas, de lado, en un cuadro de 40 × 40. */
const BASE = 'M10 36H30V32H10Z';
const FORMAS: Record<string, string> = {
  p: `${BASE}M14 32H26L23 22H17Z`, r: `${BASE}M13 32H27L25 16H28V7H24V10H22V7H18V10H16V7H12V16H15Z`, b: `${BASE}M14 32H26L23 23Q29 15 20 6Q11 15 17 23Z`,
  n: `${BASE}M13 32H28Q31 13 19 8L18 4L14 9L7 18L10 22L17 19Q18 24 13 32Z`, q: `${BASE}M13 32H27L31 12L25 20L20 8L15 20L9 12Z`, k: `${BASE}M13 32H27L30 18Q26 13 21.500 17V12H25V8.500H21.500V5H18.500V8.500H15V12H18.500V17Q14 13 10 18Z`,
};
function pieza(x: string): string {
  const clara = x === x.toUpperCase(), tipo = x.toLowerCase(), c = clara ? '#fffaf0' : '#2a2f3a', borde = clara ? '#3b3226' : '#f3ead9';
  return `<g fill="${c}" stroke="${borde}" stroke-width="1.500" stroke-linejoin="round"><path d="${FORMAS[tipo]}"/>${tipo === 'p' ? '<circle cx="20" cy="16" r="6"/>' : tipo === 'q' ? '<circle cx="20" cy="7" r="2.500"/><circle cx="9" cy="11" r="2.300"/><circle cx="31" cy="11" r="2.300"/>' : tipo === 'n' ? `<circle cx="16" cy="13" r="1" fill="${borde}"/>` : ''}</g>`;
}
interface Juego { mundo: Mundo; con: string; alAcabar: (fin: FinPartida, puntos?: number) => void; alCerrar: () => void }

function Ajedrez({ mundo, con, alAcabar, alCerrar }: Juego) {
  const [t, setT] = useState<Tablero>(INICIO), [de, setDe] = useState<number | null>(null), [ultima, setUltima] = useState<Jugada | null>(null), nivel = useRef(nivelRival(mundo, 'ajedrez', con)).current;
  const { nombre } = persona(mundo, con), fin = finAjedrez(t), mias = t.turno === 'b' && !fin ? jugadas(t) : [], puede = de === null ? [] : mias.filter((j) => j.de === de);
  useEffect(() => {
    if (t.turno !== 'n' || finAjedrez(t)) return;
    const reloj = setTimeout(() => { const j = responder(t, nivel, Math.random); setUltima(j); setT(mover(t, j)); }, 450);
    return () => clearTimeout(reloj);
  }, [t, nivel]);
  const tocar = (i: number) => {
    const j = puede.find((x) => x.a === i);
    if (j) { setUltima(j); setT(mover(t, j)); setDe(null); } else setDe(mias.some((x) => x.de === i) && i !== de ? i : null);
  };
  const flechas = (e: React.KeyboardEvent, i: number) => {
    const d = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: i % 8 ? -1 : 0, ArrowRight: i % 8 < 7 ? 1 : 0 }[e.key], a = i + (d ?? 0);
    if (d === undefined) return;
    e.preventDefault();
    if (a >= 0 && a < 64) (e.currentTarget.parentElement!.children[a] as HTMLElement).focus();
  };
  const resultado: FinPartida | null = !fin ? null : fin === 'mate' ? (t.turno === 'n' ? 'ganas' : 'pierdes') : 'empate';
  return (
    <Dialogo titulo={`Ajedrez con ${nombre}`} alCerrar={resultado ? () => alAcabar(resultado) : alCerrar}>
      <div className="tablero" role="group" aria-label="Tablero de ajedrez">
        {[...t.casillas].map((x, i) => {
          const va = puede.some((j) => j.a === i), nota = x === '.' ? '' : `, ${NOMBRE_PIEZA[x.toLowerCase()]} ${esDe(x, 'b') ? 'tuyo' : 'rival'}`.replace(/(torre|dama) tuyo/, '$1 tuya');
          return (
            <button key={i} tabIndex={i === (de ?? 60) ? 0 : -1} className={`${(i + Math.floor(i / 8)) % 2 ? 'oscura' : ''}${va ? ' va' : ''}${ultima && (ultima.a === i || ultima.de === i) ? ' ultima' : ''}`} aria-pressed={de === i} onClick={() => tocar(i)} onKeyDown={(e) => flechas(e, i)} aria-label={`${casilla(i)}${nota}${va ? ', puedes mover aquí' : ''}`}>
              {x !== '.' && <Dibujo vista="0 0 40 40" s={pieza(x)} />}
            </button>
          );
        })}
      </div>
      <p className="aviso-practico" aria-live="polite"><strong>{resultado ? { ganas: 'Jaque mate. Has ganado', pierdes: `Jaque mate. Gana ${nombre}`, empate: fin === 'ahogado' ? 'Rey ahogado: tablas' : 'Tablas' }[resultado] : t.turno === 'n' ? `${nombre} está pensando` : `${enJaque(t) ? 'Estás en jaque' : 'Te toca'}${ultima && t.casillas !== INICIO.casillas ? `. Ha movido a ${casilla(ultima.a)}` : ''}`}</strong><span>Llevas blancas</span></p>
      <div className="acciones">{resultado ? <button className="boton principal" autoFocus onClick={() => alAcabar(resultado)}>Darse la mano</button> : <><button className="boton delicado" onClick={() => alAcabar('pierdes')}>Rendirte</button>{t.casillas === INICIO.casillas && <button className="boton suave" onClick={alCerrar}>Ahora no</button>}</>}</div>
    </Dialogo>
  );
}

const NUMEROS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const pt = (g: number, a: number) => `${(Math.sin((g * Math.PI) / 180) * a).toFixed(2)} ${(-Math.cos((g * Math.PI) / 180) * a).toFixed(2)}`;
const gajo = (i: number, a: number, c: string) => p(`M0 0L${pt(i * 18 - 9, a)}A${a} ${a} 0 0 1 ${pt(i * 18 + 9, a)}Z`, c);
const anillo = (a: number, colores: [string, string]) => NUMEROS.map((_, i) => gajo(i, a, colores[i % 2]!)).join('');
const LISO: [string, string] = ['#23282f', '#f3e6c8'], COLOR: [string, string] = ['#c8303c', '#2f8a55'];
const DIANA = o(0, 0, 118, 118, '#16191f') + anillo(100, COLOR) + anillo(93, LISO) + anillo(65, COLOR) + anillo(57, LISO) + o(0, 0, 11, 11, '#2f8a55') + o(0, 0, 5, 5, '#c8303c')
  + NUMEROS.map((n, i) => { const [x, y] = pt(i * 18, 109).split(' '); return `<text x="${x}" y="${y}" fill="#fff" font-size="10" font-weight="700" text-anchor="middle" dominant-baseline="central">${n}</text>`; }).join('');
const dardo = (x: number, y: number) => o(x * 100 + 1, y * 100 + 1.500, 5, 5, '#0006') + o(x * 100, y * 100, 4.500, 4.500, '#fff') + o(x * 100, y * 100, 3, 3, '#4a7fc1');
/** Un vaivén de −1 a 1. */
const vaiven = (ms: number, tarda: number) => Math.sin((ms / tarda) * Math.PI * 2);
const TANDAS = 3, POR_TANDA = 3;

function Dardos({ mundo, con, alAcabar, alCerrar }: Juego) {
  const pulso = useRef(0.13 - caracterDe(mundo, mundo.protagonistaId).atributos.disciplina * 0.0009).current, suyos = useRef(dardosRival(mundo, con, mundo.datos.partidas?.dardos.jugadas ?? 0)).current;
  const [tiros, setTiros] = useState<{ x: number; y: number; n: number }[]>([]), [fijaX, setFijaX] = useState<number | null>(null), mira = useRef<SVGGElement>(null), sitio = useRef(0), { nombre } = persona(mundo, con);
  const acabado = tiros.length === TANDAS * POR_TANDA, tanda = Math.min(TANDAS, Math.floor(tiros.length / POR_TANDA) + 1), suma = tiros.reduce((n, x) => n + x.n, 0), suya = suyos.slice(0, Math.floor(tiros.length / POR_TANDA) * POR_TANDA).reduce((a, b) => a + b, 0);
  useEffect(() => {
    if (acabado) return;
    let id = 0;
    const desde = performance.now(), tarda = fijaX === null ? 1900 : 1500;
    const pinta = (ahora: number) => {
      sitio.current = vaiven(ahora - desde + 300, tarda);
      const s = sitio.current * 100;
      mira.current?.setAttribute('transform', fijaX === null ? `translate(${s.toFixed(1)} 0)` : `translate(0 ${s.toFixed(1)})`);
      id = requestAnimationFrame(pinta);
    };
    id = requestAnimationFrame(pinta);
    return () => cancelAnimationFrame(id);
  }, [fijaX, acabado]);
  const tirar = () => {
    if (fijaX === null) return setFijaX(sitio.current);
    // Nadie tiene un pulso perfecto; la disciplina ayuda.
    const mal = () => (Math.random() + Math.random() + Math.random() - 1.5) * pulso, x = fijaX + mal(), y = sitio.current + mal();
    setTiros([...tiros, { x, y, n: puntosDardo(x, y) }]); setFijaX(null);
  };
  const fin: FinPartida = suma > suya ? 'ganas' : suma < suya ? 'pierdes' : 'empate', ultimo = tiros.at(-1);
  return (
    <Dialogo titulo={`Dardos con ${nombre}`} alCerrar={acabado ? () => alAcabar(fin, suma) : alCerrar}>
      <dl className="marcador"><div><dt>Tú</dt><dd>{suma}</dd></div><div><dt>{nombre}</dt><dd>{suya}</dd></div></dl>
      <div className="diana" onPointerDown={acabado ? undefined : (e) => { e.preventDefault(); tirar(); }}>
        <svg viewBox="-120 -120 240 240" aria-hidden>
          <g dangerouslySetInnerHTML={{ __html: DIANA + tiros.slice(Math.floor((tiros.length - 1) / POR_TANDA) * POR_TANDA).map((x) => dardo(x.x, x.y)).join('') }} />
          {!acabado && fijaX !== null && <line x1={fijaX * 100} x2={fijaX * 100} y1="-118" y2="118" stroke="#ffd35c" strokeWidth="2" />}
          {!acabado && <g ref={mira}>{fijaX === null ? <line x1="0" x2="0" y1="-118" y2="118" stroke="#ffd35c" strokeWidth="2.500" /> : <line x1="-118" x2="118" y1="0" y2="0" stroke="#ffd35c" strokeWidth="2.500" />}</g>}
        </svg>
      </div>
      <p className="aviso-practico" aria-live="polite"><strong>{acabado ? { ganas: 'Has ganado', pierdes: `Gana ${nombre}`, empate: 'Empate' }[fin] : ultimo ? `${ultimo.n} ${ultimo.n === 1 ? 'punto' : 'puntos'}` : 'Dos toques: uno para el ancho y otro para el alto'}</strong><span>{acabado ? 'Partida terminada' : `Tanda ${tanda} de ${TANDAS}, dardo ${(tiros.length % POR_TANDA) + 1}`}</span></p>
      <div className="acciones">{acabado ? <button className="boton principal" autoFocus onClick={() => alAcabar(fin, suma)}>Recoger los dardos</button> : <><button className="boton principal" onClick={tirar}>{fijaX === null ? 'Fijar el ancho' : 'Lanzar'}</button><button className="boton suave" onClick={() => (tiros.length ? alAcabar('pierdes', suma) : alCerrar())}>{tiros.length ? 'Rendirte' : 'Ahora no'}</button></>}</div>
    </Dialogo>
  );
}

/** Dardos y ajedrez contra alguien que conoces. */
export function Partidas({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (m: Mundo) => void }) {
  const [elegida, setElegida] = useState(''), [juego, setJuego] = useState<JuegoMesa | null>(null);
  const gente = rivalesDe(mundo, 'ajedrez'), con = gente.includes(elegida) ? elegida : gente[0];
  if (protagonista(mundo).fallecimiento || !con) return null;
  const Mesa = juego === 'ajedrez' ? Ajedrez : Dardos;
  return (
    <section>
      <h2>Una partida</h2>
      <label className="campo con-quien"><span>Contra quién</span><select value={con} onChange={(e) => setElegida(e.target.value)}>{gente.map((id) => <option key={id} value={id}>{persona(mundo, id).nombre}, tu {etiqueta(mundo, id)}</option>)}</select></label>
      <ul className="listado">
        {(Object.keys(JUEGOS) as JuegoMesa[]).map((id) => {
          const f = JUEGOS[id], no = motivoNoPartida(mundo, id) ?? (rivalesDe(mundo, id).includes(con) ? null : `${persona(mundo, con).nombre} todavía no puede jugar`), h = mundo.datos.partidas?.[id];
          return (
            <li key={id} className="con-dibujo">
              <Estampa de={id === 'ajedrez' ? 'ajedrez' : 'dardos'} />
              <span><strong>{f.nombre}</strong><small>{f.detalle}. {describirRival(nivelRival(mundo, id, con))}.</small>{!!h?.jugadas && <small>Has ganado {h.ganadas} de {h.jugadas}.</small>}{propio(no) && <small className="falta">{propio(no)}</small>}</span>
              <span className="cifra"><Gasto mundo={mundo} energia={costeEnergia(mundo, requisitoPartida(id))} /></span>
              <button className="boton" disabled={!!no} onClick={() => setJuego(id)} aria-label={`Jugar: ${f.nombre.toLowerCase()}`}>Jugar</button>
            </li>
          );
        })}
      </ul>
      {juego && <Mesa mundo={mundo} con={con} alCerrar={() => setJuego(null)} alAcabar={(fin, puntos) => { setJuego(null); alCambiar(acabarPartida(mundo, juego, con, fin, puntos)); }} />}
    </section>
  );
}
