import { useState } from 'react';
import { FIGURAS, natural, PALOS, ROJOS, RULETA, SIGNOS, sumar, type ApuestaRuleta } from '../../../datos/casino';
import type { Mundo } from '../../../motor/tipos';
import { girarRuleta, jugarMano, repartirCartas } from '../../../sistemas';
import { fichas, motivoNoCasino, motivoNoMano, motivoNoRepartir, type FinMano } from '../../../sistemas/casino';
import { enMoneda } from '../../../sistemas/textos';
import { Opciones } from '../../Opciones';

interface Props { mundo: Mundo; alCambiar: (mundo: Mundo) => void }
const color = (n: number) => (n === 0 ? 'verde' : ROJOS.has(n) ? 'rojo' : 'negro');
const FIN: Record<FinMano, string> = { natural: 'Blackjack', ganas: 'Ganas', empate: 'Empate', pierdes: 'Gana la banca', pasas: 'Te has pasado' };

function Cartas({ de, cartas, tapada }: { de: string; cartas: number[]; tapada?: boolean }) {
  const vistas = tapada ? cartas.slice(0, 1) : cartas, { total, blanda } = sumar(vistas);
  return (
    <div className="mesa">
      <h3>{de}<small>{total}{blanda && total < 21 && !tapada ? ` o ${total - 10}` : ''}</small></h3>
      <ul>
        {vistas.map((c) => { const palo = Math.floor(c / 13); return <li key={c} className={palo === 1 || palo === 2 ? 'roja' : ''} aria-label={`${FIGURAS[c % 13]} de ${PALOS[palo]!.toLowerCase()}`}><b aria-hidden>{FIGURAS[c % 13] === 'As' ? 'A' : FIGURAS[c % 13]}</b><span aria-hidden>{SIGNOS[palo]}</span></li>; })}
        {tapada && <li className="tapada" aria-label="Carta tapada" />}
      </ul>
    </div>
  );
}

function Blackjack({ mundo, alCambiar, apuesta }: Props & { apuesta: number }) {
  const m = mundo.datos.casino.mano, abierta = m && !m.fin, no = motivoNoRepartir(mundo, apuesta), doblar = motivoNoMano(mundo, 'doblar');
  return (
    <>
      <p className="tranquilo">Acércate a 21 sin pasarte. La banca se planta en 17. Un as y una figura de entrada pagan más.</p>
      {m && (
        <div className="tapete" aria-live="polite">
          <Cartas de="La banca" cartas={m.banca} tapada={!m.fin} />
          <Cartas de="Tú" cartas={m.tuyas} />
          {m.fin && <p className="fin">{FIN[m.fin]}{m.fin === 'pierdes' && natural(m.banca) ? ' con blackjack' : ''}. {m.cobras! > m.apuesta ? `Te llevas ${enMoneda(mundo, m.cobras! - m.apuesta)}` : m.cobras ? 'Recuperas tu apuesta' : `Pierdes ${enMoneda(mundo, m.apuesta)}`}.</p>}
        </div>
      )}
      <div className="acciones">
        {abierta ? (
          <>
            <button className="boton principal" onClick={() => alCambiar(jugarMano(mundo, 'pedir'))}>Pedir carta</button>
            <button className="boton" onClick={() => alCambiar(jugarMano(mundo, 'plantarse'))}>Plantarte</button>
            <button className="boton" disabled={!!doblar} title={doblar ?? undefined} onClick={() => alCambiar(jugarMano(mundo, 'doblar'))}>Doblar la apuesta</button>
          </>
        ) : <button className="boton principal" disabled={!!no} onClick={() => alCambiar(repartirCartas(mundo, apuesta))}>{m ? 'Otra mano' : 'Repartir'}: {enMoneda(mundo, apuesta)}</button>}
      </div>
    </>
  );
}

function Ruleta({ mundo, alCambiar, apuesta }: Props & { apuesta: number }) {
  const [a, setA] = useState<ApuestaRuleta>('rojo'), [numero, setNumero] = useState(7), t = mundo.datos.casino.tirada, no = motivoNoCasino(mundo, apuesta);
  return (
    <>
      <p className="tranquilo">Un número acertado paga 35 veces la apuesta; una docena, el doble; lo demás, lo mismo que pones.</p>
      {t && (
        <div className="tapete ruleta" aria-live="polite">
          <b className={`bola ${color(t.numero)}`}>{t.numero}</b>
          <p className="fin">Ha salido el {t.numero}{t.numero ? `, ${color(t.numero)}` : ''}. {t.cobras ? `Ganas ${enMoneda(mundo, t.cobras - t.apuesta)}` : `Pierdes ${enMoneda(mundo, t.apuesta)}`}.</p>
          {t.ultimos.length > 1 && <ol aria-label="Números anteriores">{t.ultimos.slice(1).map((n, i) => <li key={i} className={`bola ${color(n)}`}>{n}</li>)}</ol>}
        </div>
      )}
      <div className="fichas antes" role="group" aria-label="A qué apuestas">{(Object.keys(RULETA) as ApuestaRuleta[]).map((x) => <button key={x} aria-pressed={a === x} onClick={() => setA(x)}>{RULETA[x].nombre}</button>)}</div>
      {a === 'pleno' && <label className="campo antes"><span>Número</span><select value={numero} onChange={(e) => setNumero(Number(e.target.value))}>{Array.from({ length: 37 }, (_, n) => <option key={n} value={n}>{n}</option>)}</select></label>}
      <div className="acciones"><button className="boton principal" disabled={!!no} onClick={() => alCambiar(girarRuleta(mundo, apuesta, a, numero))}>Girar la ruleta: {enMoneda(mundo, apuesta)}</button></div>
    </>
  );
}

export function Casino({ mundo, alCambiar }: Props) {
  const lista = fichas(mundo), [juego, setJuego] = useState<'blackjack' | 'ruleta'>('blackjack'), [cual, setCual] = useState(0);
  const apuesta = lista[Math.min(cual, lista.length - 1)]!, { saldo, mano } = mundo.datos.casino, no = motivoNoCasino(mundo), abierta = !!mano && !mano.fin;
  return (
    <section>
      <h2>Casino</h2>
      {no && !abierta ? <p className="tranquilo">{no}.</p> : null}
      {!no || abierta || mano ? (
        <>
          <Opciones nombre="Juego" valor={juego} opciones={[['blackjack', 'Blackjack'], ['ruleta', 'Ruleta']]} alElegir={setJuego} />
          {!(abierta && juego === 'blackjack') && <div className="fichas antes" role="group" aria-label="Cuánto apuestas">{lista.map((n, i) => <button key={n} aria-pressed={apuesta === n} disabled={n > mundo.datos.dinero.efectivo} onClick={() => setCual(i)}>{enMoneda(mundo, n)}</button>)}</div>}
          {juego === 'blackjack' ? <Blackjack mundo={mundo} alCambiar={alCambiar} apuesta={apuesta} /> : <Ruleta mundo={mundo} alCambiar={alCambiar} apuesta={apuesta} />}
        </>
      ) : null}
      <p className="tranquilo antes">Cada jugada gasta 1 de energía. {saldo ? `En toda tu vida ${saldo > 0 ? 'has ganado' : 'has perdido'} ${enMoneda(mundo, Math.abs(saldo))}. ` : ''}A la larga siempre gana la casa, y jugar mucho engancha.</p>
    </section>
  );
}
