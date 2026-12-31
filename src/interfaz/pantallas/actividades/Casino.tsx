import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { FIGURAS, natural, PALOS, ROJOS, RULETA, SIGNOS, sumar, type ApuestaRuleta } from '../../../datos/casino';
import type { Mundo } from '../../../motor/tipos';
import { apostarPoker, cambiarPoker, girarRuleta, jugarMano, repartirCartas, repartirPoker } from '../../../sistemas';
import { leerMano, MANOS } from '../../../datos/poker';
import { fichas, motivoNoCasino, motivoNoMano, motivoNoPoker, motivoNoRepartir, type FinMano, type FinPoker } from '../../../sistemas/casino';
import { enMoneda } from '../../../sistemas/textos';
import { Dibujo } from '../../escenas/Escenario';
import { l, o, p, r, serie } from '../../escenas/formas';
import { Opciones } from '../../Opciones';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
const color = (n: number) => (n === 0 ? 'verde' : ROJOS.has(n) ? 'rojo' : 'negro');
const FIN: Record<FinMano, string> = { natural: 'Blackjack', ganas: 'Ganas', empate: 'Empate', pierdes: 'Gana la banca', pasas: 'Te has pasado' };

/** El resultado ya está decidido, pero no se cuenta hasta que la bola se para o se descubren las cartas. Quien no quiere animaciones lo ve al momento. */
function useJugada(mundo: Mundo, alCambiar: Props['alCambiar']) {
  const [jugada, setJugada] = useState<{ base: Mundo; nuevo: Mundo; tiempos: number[]; paso: number } | null>(null), viva = jugada?.base === mundo ? jugada : null, contar = useRef(alCambiar);
  contar.current = alCambiar;
  useEffect(() => {
    if (!viva) return;
    const reloj = setTimeout(() => {
      if (viva.paso + 1 < viva.tiempos.length) return setJugada({ ...viva, paso: viva.paso + 1 });
      setJugada(null); contar.current(viva.nuevo);
    }, viva.tiempos[viva.paso]);
    return () => clearTimeout(reloj);
  }, [viva]);
  const jugar = (nuevo: Mundo, tiempos: number[]) => setJugada({ base: mundo, nuevo, paso: 0, tiempos: matchMedia('(prefers-reduced-motion: reduce)').matches ? [0] : tiempos });
  return [viva, jugar] as const;
}

/** Una ficha de casino, con el color de lo que vale. */
const FICHAS = ['#d9dfe5', '#c8303c', '#2f62a8', '#2f8a55', '#23282f', '#6b3fa0', '#b8620f', '#0f7a80', '#a8801c'];
const ficha = (i: number) => { const c = FICHAS[i % FICHAS.length]!, claro = i % FICHAS.length === 0 ? '#8b98a8' : '#fff'; return o(0, 2, 20, 20, '#0004') + o(0, 0, 20, 20, c) + serie(6, (k) => `<g transform="rotate(${k * 60})">${r(-3.500, -20, 7, 6, claro, 1)}</g>`) + `<circle r="12.500" fill="none" stroke="${claro}" stroke-width="1.400" stroke-dasharray="3 2.500"/>` + o(0, 0, 9, 9, '#ffffff2e'); };
const Ficha = ({ cual }: { cual: number }) => <Dibujo clase="fichita" vista="-22 -22 44 46" s={ficha(cual)} />;

function Carta({ carta, turno, vuelta }: { carta: number; turno: number; vuelta?: boolean }) {
  const palo = Math.floor(carta / 13), figura = FIGURAS[carta % 13]!, letra = figura === 'As' ? 'A' : figura;
  return (
    <li className={`${palo === 1 || palo === 2 ? 'roja' : ''}${vuelta ? ' vuelta' : ''}`} style={{ '--turno': turno } as CSSProperties} aria-label={`${figura} de ${PALOS[palo]!.toLowerCase()}`}>
      <b aria-hidden>{letra}<i>{SIGNOS[palo]}</i></b><span aria-hidden>{'JQK'.includes(letra) ? letra : SIGNOS[palo]}</span><b aria-hidden>{letra}<i>{SIGNOS[palo]}</i></b>
    </li>
  );
}
/** `vistas` son las que ya se han descubierto; el resto espera boca abajo o en el mazo. */
function Mano({ de, cartas, vistas = cartas.length, mano, banca }: { de: string; cartas: number[]; vistas?: number; mano: number; banca?: boolean }) {
  const cara = cartas.slice(0, vistas), { total, blanda } = sumar(cara);
  return (
    <div className="mano">
      <h3>{de}<small>{total}{blanda && total < 21 && vistas >= cartas.length ? ` o ${total - 10}` : ''}</small></h3>
      <ul>
        {cara.map((c, i) => <Carta key={`${mano}-${c}`} carta={c} turno={i < 2 ? i * 2 + (banca ? 1 : 0) : 0} vuelta={!!banca && i === 1} />)}
        {vistas < 2 && <li key={`${mano}-tapada`} className="tapada" style={{ '--turno': 3 } as CSSProperties} aria-label="Carta tapada" />}
      </ul>
    </div>
  );
}

const REPARTE = 1000, DESTAPA = 700, SACA = 650;
function Blackjack({ mundo, alCambiar, apuesta, cual }: Props & { apuesta: number; cual: number }) {
  const [jugada, jugar] = useJugada(mundo, alCambiar), mesa = jugada?.nuevo ?? mundo, m = mesa.datos.casino.mano, abierta = m && !m.fin, no = motivoNoRepartir(mundo, apuesta), doblar = motivoNoMano(mundo, 'doblar');
  // Primero se ven tus cartas y después la banca descubre las suyas, una a una.
  const mover = (nuevo: Mundo, antes: number) => { const x = nuevo.datos.casino.mano!; if (x.fin) jugar(nuevo, [antes, DESTAPA, ...x.banca.slice(2).map(() => SACA)]); else alCambiar(nuevo); };
  const vistas = !m ? 0 : jugada ? 1 + jugada.paso : m.fin ? m.banca.length : 1, fin = !jugada && m?.fin;
  return (
    <>
      <p className="tranquilo">Acércate a 21 sin pasarte. La banca se planta en 17. Un as y una figura de entrada pagan más.</p>
      <div className="tapete blackjack" aria-live="polite" data-fin={fin || undefined}>
        <span className="mazo" aria-hidden />
        {m ? <>
          <Mano de="La banca" cartas={m.banca} vistas={vistas} mano={mesa.datos.casino.jugadas} banca />
          <p className="fin">{fin ? <>{FIN[fin]}{fin === 'pierdes' && natural(m.banca) ? ' con blackjack' : ''}. {m.cobras! > m.apuesta ? `Te llevas ${enMoneda(mundo, m.cobras! - m.apuesta)}` : m.cobras ? 'Recuperas tu apuesta' : `Pierdes ${enMoneda(mundo, m.apuesta)}`}.</> : <span>{jugada ? 'Juega la banca' : 'Te toca'}</span>}</p>
          <Mano de="Tú" cartas={m.tuyas} mano={mesa.datos.casino.jugadas} />
          <p className="apostado"><Ficha cual={cual} />{enMoneda(mundo, m.apuesta)}</p>
        </> : <p className="fin">La mesa te espera. Elige cuánto apuestas y pide que repartan.</p>}
      </div>
      <div className="acciones">
        {abierta || jugada ? (
          <>
            <button className="boton principal" disabled={!!jugada} onClick={() => mover(jugarMano(mundo, 'pedir'), 700)}>Pedir carta</button>
            <button className="boton" disabled={!!jugada} onClick={() => mover(jugarMano(mundo, 'plantarse'), 250)}>Plantarte</button>
            <button className="boton" disabled={!!jugada || !!doblar} title={doblar ?? undefined} onClick={() => mover(jugarMano(mundo, 'doblar'), 700)}>Doblar la apuesta</button>
          </>
        ) : <button className="boton principal" disabled={!!no} onClick={() => mover(repartirCartas(mundo, apuesta), REPARTE)}>{m ? 'Otra mano' : 'Repartir'}: {enMoneda(mundo, apuesta)}</button>}
      </div>
    </>
  );
}

const FIN_POKER: Record<FinPoker, string> = { ganas: 'Ganas la mano', pierdes: 'Gana la otra persona', empate: 'Empate', teRetiras: 'Te has retirado', seRetira: 'Se ha retirado: el bote es tuyo' };
/** Póker de cinco cartas contra alguien de la mesa: se cambian cartas una vez y se apuesta. */
function Poker({ mundo, alCambiar, apuesta, cual }: Props & { apuesta: number; cual: number }) {
  const m = mundo.datos.casino.poker, no = motivoNoPoker(mundo, apuesta), [fuera, setFuera] = useState<number[]>([]), jugada = mundo.datos.casino.jugadas, falta = !!m && m.apuesta > mundo.datos.dinero.efectivo;
  const cambiar = (c: number) => setFuera(fuera.includes(c) ? fuera.filter((x) => x !== c) : [...fuera, c]), seguir = (nuevo: Mundo) => { setFuera([]); alCambiar(nuevo); };
  return (
    <>
      <p className="tranquilo">Cinco cartas. Cambias las que no te gusten una vez y decides si sigues, subes o te retiras. Subir puede asustar a la otra persona.</p>
      <div className="tapete blackjack poker" aria-live="polite" data-fin={m?.fin === 'seRetira' ? 'ganas' : m?.fin === 'teRetiras' ? 'pierdes' : m?.fin}>
        {m ? <>
          <div className="mano"><h3>La otra persona<small>{m.fin && m.fin !== 'teRetiras' && m.fin !== 'seRetira' ? MANOS[leerMano(m.rival).tipo] : m.paso === 'cambio' ? '' : m.cambia ? `Ha cambiado ${m.cambia}` : 'No ha cambiado ninguna'}</small></h3>
            <ul>{m.fin === 'ganas' || m.fin === 'pierdes' || m.fin === 'empate' ? m.rival.map((c, i) => <Carta key={`${jugada}-${c}`} carta={c} turno={i} vuelta />) : m.rival.map((_, i) => <li key={`${jugada}-t${i}`} className="tapada" style={{ '--turno': i } as CSSProperties} aria-label="Carta tapada" />)}</ul></div>
          <p className="fin">{m.fin ? <>{FIN_POKER[m.fin]}. {m.cobras! > m.pones ? `Te llevas ${enMoneda(mundo, m.cobras! - m.pones)}` : m.cobras ? 'Recuperas lo tuyo' : `Pierdes ${enMoneda(mundo, m.pones)}`}.</> : <span>{m.paso === 'cambio' ? 'Toca las cartas que quieras cambiar' : '¿Sigues, subes o te retiras?'}</span>}</p>
          <div className="mano"><h3>Tú<small>{MANOS[leerMano(m.tuyas).tipo]}</small></h3>
            {m.paso === 'cambio' ? <div className="cartas-poker" role="group" aria-label="Tus cartas">{m.tuyas.map((c, i) => <button key={`${jugada}-${c}`} aria-pressed={fuera.includes(c)} onClick={() => cambiar(c)} aria-label={`${FIGURAS[c % 13]} de ${PALOS[Math.floor(c / 13)]!.toLowerCase()}${fuera.includes(c) ? ', se cambia' : ''}`}><ul><Carta carta={c} turno={i} /></ul></button>)}</div>
              : <ul>{m.tuyas.map((c, i) => <Carta key={`${jugada}-${c}`} carta={c} turno={i} />)}</ul>}</div>
          <p className="apostado"><Ficha cual={cual} />{enMoneda(mundo, m.pones)}</p>
        </> : <p className="fin">Queda una silla libre. Elige cuánto apuestas y pide cartas.</p>}
      </div>
      <div className="acciones">
        {m?.paso === 'cambio' ? <button className="boton principal" onClick={() => seguir(cambiarPoker(mundo, fuera))}>{fuera.length ? `Cambiar ${fuera.length} ${fuera.length === 1 ? 'carta' : 'cartas'}` : 'Quedarte como estás'}</button>
          : m?.paso === 'apuesta' ? <>
            <button className="boton principal" onClick={() => seguir(apostarPoker(mundo, 'ver'))}>Enseñar las cartas</button>
            <button className="boton" disabled={falta} title={falta ? 'No tienes tanto dinero' : undefined} onClick={() => seguir(apostarPoker(mundo, 'subir'))}>Subir {enMoneda(mundo, m.apuesta)}</button>
            <button className="boton" onClick={() => seguir(apostarPoker(mundo, 'retirarte'))}>Retirarte</button>
          </> : <button className="boton principal" disabled={!!no} onClick={() => seguir(repartirPoker(mundo, apuesta))}>{m ? 'Otra mano' : 'Repartir'}: {enMoneda(mundo, apuesta)}</button>}
      </div>
    </>
  );
}

/** El orden de los números en una rueda europea de verdad. */
const RUEDA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26], PASO = 360 / RUEDA.length;
const punto = (g: number, R: number) => `${(Math.sin((g * Math.PI) / 180) * R).toFixed(2)} ${(-Math.cos((g * Math.PI) / 180) * R).toFixed(2)}`;
const TONO = { rojo: '#b8232f', negro: '#1b1f27', verde: '#1f8a55' } as const;
const sector = (R: number, dentro: number, c: string) => p(`M${punto(-PASO / 2, R)}A${R} ${R} 0 0 1 ${punto(PASO / 2, R)}L${punto(PASO / 2, dentro)}A${dentro} ${dentro} 0 0 0 ${punto(-PASO / 2, dentro)}Z`, c);
const RUEDA_FIJA = o(0, 0, 100, 100, '#3b2114') + o(0, 0, 97, 97, '#6e3d20') + o(0, 0, 90, 90, '#4a2714') + `<circle r="90" fill="none" stroke="#d9b45a" stroke-width="1.200"/>` + serie(8, (i) => `<g transform="rotate(${i * 45 + 22})">${p('M0 -96.500L2.200 -92L0 -87.500L-2.200 -92Z', '#e9d08a')}</g>`);
const RUEDA_GIRA = o(0, 0, 84, 84, '#d9b45a') + RUEDA.map((n, i) => `<g transform="rotate(${(i * PASO).toFixed(3)})">${sector(83, 63, TONO[color(n)])}${sector(63, 47, `${TONO[color(n)]}`)}${l(`M${punto(PASO / 2, 83)}L${punto(PASO / 2, 47)}`, '#e9d08a', 0.7)}<text y="-69.500" fill="#fff" font-size="9.500" font-weight="700" text-anchor="middle">${n}</text></g>`).join('')
  + `<circle r="63" fill="none" stroke="#e9d08a" stroke-width=".9"/>` + o(0, 0, 47, 47, '#d9b45a') + o(0, 0, 45.500, 45.500, '#7a4524') + serie(8, (i) => `<g transform="rotate(${i * 45})">${p('M0 -45L6 -14H-6Z', '#8f5630')}</g>`) + o(0, 0, 19, 19, '#d9b45a') + o(0, 0, 16, 16, '#f0d58a') + serie(4, (i) => `<g transform="rotate(${i * 90 + 45})">${r(-1.600, -30, 3.200, 18, '#e9d08a', 1.500) + o(0, -31, 3.400, 3.400, '#f0d58a')}</g>`) + o(0, 0, 7, 7, '#c99a3c') + o(-2, -2, 2.400, 2.400, '#fff8');
const GIRO = 4200;

function Ruleta({ mundo, alCambiar, apuesta, cual }: Props & { apuesta: number; cual: number }) {
  const t = mundo.datos.casino.tirada, [a, setA] = useState<ApuestaRuleta>('rojo'), [numero, setNumero] = useState(7), [angulo, setAngulo] = useState(() => (t ? -RUEDA.indexOf(t.numero) * PASO : 0)), [vueltas, setVueltas] = useState(0);
  const [jugada, jugar] = useJugada(mundo, alCambiar), no = motivoNoCasino(mundo, apuesta), mesa = useRef<HTMLDivElement>(null);
  const girar = () => {
    const nuevo = girarRuleta(mundo, apuesta, a, numero), destino = -RUEDA.indexOf(nuevo.datos.casino.tirada!.numero) * PASO;
    // Siempre hacia el mismo lado y al menos cuatro vueltas.
    setAngulo(destino + 360 * Math.ceil((angulo + 1440 - destino) / 360)); setVueltas(vueltas + 1);
    jugar(nuevo, [GIRO]);
    // El botón queda debajo del tapete: al girar se vuelve a la rueda.
    mesa.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const elegir = (x: ApuestaRuleta, n = numero) => { setA(x); setNumero(n); };
  const Casilla = ({ x, clase = '' }: { x: Exclude<ApuestaRuleta, 'pleno'>; clase?: string }) => <button className={clase} aria-pressed={a === x} disabled={!!jugada} onClick={() => elegir(x)}>{RULETA[x].nombre}{a === x && <Ficha cual={cual} />}</button>;
  return (
    <>
      <p className="tranquilo">Un número acertado paga 35 veces la apuesta; una docena, el doble; lo demás, lo mismo que pones.</p>
      <div className="tapete ruleta" ref={mesa}>
        <div className={`rueda${jugada ? ' girando' : ''}`} aria-hidden>
          <Dibujo vista="-100 -100 200 200" s={RUEDA_FIJA} />
          <span className="gira" style={{ transform: `rotate(${angulo}deg)` }}><Dibujo vista="-100 -100 200 200" s={RUEDA_GIRA} /></span>
          {(jugada || t) && <span key={vueltas} className="orbita"><i /></span>}
        </div>
        <div className="salida-ruleta" aria-live="polite">
          {jugada ? <p className="gira-texto">No va más…</p> : t ? (
            <>
              <b className={`bola ${color(t.numero)}`}>{t.numero}</b>
              <p className="fin">Ha salido el {t.numero}{t.numero ? `, ${color(t.numero)}` : ''}. {t.cobras ? `Ganas ${enMoneda(mundo, t.cobras - t.apuesta)}` : `Pierdes ${enMoneda(mundo, t.apuesta)}`}.</p>
              {t.ultimos.length > 1 && <ol aria-label="Números anteriores">{t.ultimos.slice(1).map((n, i) => <li key={i} className={`bola ${color(n)}`}>{n}</li>)}</ol>}
            </>
          ) : <p className="gira-texto">Hagan juego. Pon tu ficha en un color o en un número.</p>}
        </div>
        <div className="pano" role="group" aria-label="A qué apuestas">
          <div className="colores"><Casilla x="rojo" clase="rojo" /><Casilla x="negro" clase="negro" /></div>
          <div className="mitades"><Casilla x="par" /><Casilla x="impar" /><Casilla x="baja" /><Casilla x="alta" /></div>
          <div className="docenas"><Casilla x="docena1" /><Casilla x="docena2" /><Casilla x="docena3" /></div>
          <div className="casillas">{Array.from({ length: 37 }, (_, n) => <button key={n} className={color(n)} aria-label={`Número ${n}`} aria-pressed={a === 'pleno' && numero === n} disabled={!!jugada} onClick={() => elegir('pleno', n)}>{n}{a === 'pleno' && numero === n && <Ficha cual={cual} />}</button>)}</div>
        </div>
      </div>
      <div className="acciones"><button className="boton principal" disabled={!!no || !!jugada} onClick={girar}>{jugada ? 'Girando…' : <>Girar la ruleta: {enMoneda(mundo, apuesta)}{a === 'pleno' ? ` al ${numero}` : ` a ${RULETA[a].nombre.toLowerCase()}`}</>}</button></div>
    </>
  );
}

export function Casino({ mundo, alCambiar }: Props) {
  const lista = fichas(mundo), [juego, setJuego] = useState<'blackjack' | 'poker' | 'ruleta'>('blackjack'), [elegida, setElegida] = useState(0);
  const cual = Math.min(elegida, lista.length - 1), apuesta = lista[cual]!, { saldo, mano } = mundo.datos.casino, no = motivoNoCasino(mundo), abierta = !!mano && !mano.fin, poker = mundo.datos.casino.poker, sentado = !!poker && poker.paso !== 'fin';
  return (
    <section>
      <h2>Casino</h2>
      {no && !abierta && !sentado ? <p className="tranquilo">{no}.</p> : null}
      {!no || abierta || mano || poker ? (
        <>
          <Opciones nombre="Juego" valor={juego} opciones={[['blackjack', 'Blackjack'], ['poker', 'Póker'], ['ruleta', 'Ruleta']]} alElegir={setJuego} />
          {juego === 'blackjack' ? <Blackjack mundo={mundo} alCambiar={alCambiar} apuesta={apuesta} cual={cual} /> : juego === 'poker' ? <Poker mundo={mundo} alCambiar={alCambiar} apuesta={apuesta} cual={cual} /> : <Ruleta mundo={mundo} alCambiar={alCambiar} apuesta={apuesta} cual={cual} />}
          <div className="monton" role="group" aria-label="Cuánto apuestas">{lista.map((n, i) => <button key={n} aria-pressed={cual === i} disabled={n > mundo.datos.dinero.efectivo || (abierta && juego === 'blackjack') || (sentado && juego === 'poker')} onClick={() => setElegida(i)}><Ficha cual={i} />{enMoneda(mundo, n)}</button>)}</div>
        </>
      ) : null}
      <p className="tranquilo antes">Cada jugada gasta 1 de energía. {saldo ? `En toda tu vida ${saldo > 0 ? 'has ganado' : 'has perdido'} ${enMoneda(mundo, Math.abs(saldo))}. ` : ''}A la larga siempre gana la casa, y jugar mucho engancha.</p>
    </section>
  );
}
