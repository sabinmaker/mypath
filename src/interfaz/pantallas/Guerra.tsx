import { useState, type CSSProperties } from 'react';
import { AVISOS_MAX, DE_MANDO, DESTINOS_GUERRA, SUSTOS, type AccionMando } from '../../datos/mando';
import type { Mundo } from '../../motor/tipos';
import { casillaGuerra, irVoluntario, mandar, retirarseGuerra, tareaMilitar } from '../../sistemas';
import { servicioDe } from '../../sistemas/ejercito';
import { costeEnergia } from '../../sistemas/energia';
import { alcanzable, cuantosCerca, guerraDeTuPais, motivoNoMando, motivoNoTareaMilitar, motivoNoVoluntario, probabilidadTareaMilitar, requisitoTarea, riesgoDeIr, sanos, tareasDe, voluntariados, type Guerra as Zona } from '../../sistemas/guerra';
import { Dialogo } from '../Dialogo';
import { Foto } from '../Retrato';
import { palabra } from '../Medidor';
import { Plegable } from '../Plegable';
import { probable } from './Empleo';
import { Fila, propio } from './patrimonio/piezas';

type Props = { mundo: Mundo; alCambiar: (mundo: Mundo) => void };

/** El terreno visto desde arriba: monte, río, camino y el pueblo al que hay que llegar. */
function Terreno({ g }: { g: Zona }) {
  const w = g.ancho * 40, h = g.alto * 40, d = (n: number) => ((g.anio * 37 + n * 53) % 100) / 100;
  const rio = `M${-20} ${h * (0.42 + d(1) * 0.2)} C${w * 0.25} ${h * 0.34} ${w * 0.4} ${h * 0.68} ${w * 0.62} ${h * 0.52} S${w * 0.9} ${h * 0.38} ${w + 20} ${h * (0.46 + d(2) * 0.16)}`;
  const camino = `M${w * (0.3 + d(3) * 0.4)} ${h + 10} C${w * 0.2} ${h * 0.78} ${w * 0.78} ${h * 0.62} ${w * 0.55} ${h * 0.4} S${w * 0.34} ${h * 0.2} ${w * 0.5} 14`;
  return (
    <svg className="terreno" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="gt" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stopColor="#b9b48a" /><stop offset=".5" stopColor="#98a271" /><stop offset="1" stopColor="#7c8c5d" /></linearGradient>
        <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fb0bd" /><stop offset="1" stopColor="#4d8293" /></linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#gt)" />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={w * (0.8 - i * 0.012)} cy={h * (0.24 + i * 0.008)} rx={w * (0.34 - i * 0.075)} ry={h * (0.16 - i * 0.034)} fill="#6d7a4b" opacity=".16" stroke="#5a663d" strokeOpacity=".7" />)}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={w * 0.14} cy={h * (0.76 + i * 0.006)} rx={w * (0.27 - i * 0.08)} ry={h * (0.13 - i * 0.036)} fill="#6d7a4b" opacity=".16" stroke="#5a663d" strokeOpacity=".7" />)}
      <path d={rio} fill="none" stroke="#5f6d49" strokeWidth="25" opacity=".45" /><path d={rio} fill="none" stroke="url(#ga)" strokeWidth="19" /><path d={rio} fill="none" stroke="#cfe5e6" strokeWidth="1.4" strokeDasharray="16 22" opacity=".8" />
      <path d={camino} fill="none" stroke="#6f6547" strokeWidth="11" opacity=".5" /><path d={camino} fill="none" stroke="#d6c79c" strokeWidth="7.5" />
      {Array.from({ length: 26 }, (_, i) => { const x = d(i * 7 + 5) * w, y = 34 + d(i * 11 + 9) * (h - 44), r = 5 + d(i * 3) * 5; return <g key={i}><ellipse cx={x + 3} cy={y + 4} rx={r} ry={r * 0.8} fill="#3d4a2c" opacity=".35" /><circle cx={x} cy={y} r={r} fill="#5d7440" /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.55} fill="#7d9656" /></g>; })}
      {[[-34, 7], [-16, 16], [5, 5], [22, 15], [38, 6], [-50, 18]].map(([x, y], i) => <g key={i} transform={`translate(${w * 0.5 + x!} ${y! + 2}) rotate(${(i % 3) * 9 - 9})`}><rect x="2" y="3" width="13" height="11" fill="#3b3a28" opacity=".4" /><rect width="13" height="11" fill="#b8694a" /><path d="M0 5.5H13" stroke="#8c4a33" strokeWidth="1.4" /><rect width="13" height="5.5" fill="#cf8463" /></g>)}
    </svg>
  );
}
const COLOR = ['', '#1f5fa8', '#2b6b34', '#b03426', '#6a2f8a', '#8a4b12', '#12686b', '#222', '#222'];

/** Avanzar casilla a casilla hasta poner a salvo a tu unidad. */
export function Guerra({ mundo, alCambiar }: Props) {
  const s = servicioDe(mundo), g = s?.guerra, [que, setQue] = useState<'avanzar' | 'mirar' | 'marcar'>('avanzar'), [aviso, setAviso] = useState(''), [vuelve, setVuelve] = useState(false);
  if (!s || !g) return null;
  const modo = que === 'mirar' && !g.ayudas ? 'avanzar' : que, n = g.pisados.length, u = sanos(mundo, s.unidad ?? []);
  const tocar = (i: number) => {
    const sigue = casillaGuerra(mundo, i, modo), d = servicioDe(sigue)?.guerra;
    setAviso(modo === 'mirar' ? (g.peligros.includes(i) ? 'Ahí hay peligro. Queda marcada.' : 'Esa casilla es segura.') : d && d.pisados.length > n ? SUSTOS[n]! : '');
    if (modo === 'mirar') setQue('avanzar');
    alCambiar(sigue);
  };
  return (
    <div className="ajuste guerra">
      <h3>Lleva a tu unidad a salvo</h3>
      <p className="tranquilo">Guerra entre {g.a} y {g.b}. Tu destino es {DESTINOS_GUERRA[g.dureza]}. Empieza abajo y llega hasta el pueblo de arriba. Cada número dice cuántas casillas de alrededor son peligrosas.</p>
      <div className="guerra-estado"><b data-n={n}>Heridas: {n} de {AVISOS_MAX}</b><span>Ayudas: {g.ayudas}</span>{u.length > 0 && <span className="caras">{u.map((x) => <span key={x.nombre} className="cara-examen" title={x.nombre}><Foto aspecto={x.aspecto} sexo={x.sexo} edad={x.edad} tamano="pequena" /></span>)}</span>}</div>
      <div className="tablero-guerra" style={{ '--ancho': g.ancho, '--alto': g.alto } as CSSProperties}>
        <Terreno g={g} />
        <div className="terreno-casillas" role="group" aria-label="Terreno">
          {Array.from({ length: g.ancho * g.alto }, (_, i) => {
            const vista = g.vistas.includes(i), pisado = g.pisados.includes(i), marca = g.marcas.includes(i), sabida = g.sabidas.includes(i) && !g.peligros.includes(i), cerca = vista ? cuantosCerca(g, i) : 0, llega = alcanzable(g, i);
            const nombre = `Fila ${g.alto - Math.floor(i / g.ancho)}, columna ${(i % g.ancho) + 1}: ${pisado ? 'peligro' : vista ? (cerca ? `${cerca} cerca` : 'libre') : marca ? 'marcada' : sabida ? 'segura' : 'sin mirar'}`;
            return <button key={i} aria-label={nombre} data-vista={vista || undefined} data-pisado={pisado || undefined} data-llega={(modo === 'avanzar' ? llega && !marca : true) || undefined} disabled={vista || pisado || (modo === 'avanzar' && (!llega || marca)) || (modo === 'mirar' && g.sabidas.includes(i))} onClick={() => tocar(i)} style={cerca ? { color: COLOR[cerca] } : undefined}>
              {pisado ? <svg viewBox="0 0 24 24" aria-hidden><path d="M12 3l10 18H2z" fill="#f2b632" stroke="#5b3a05" strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 9.5v5.5M12 17.6v.6" stroke="#3a2503" strokeWidth="2.2" strokeLinecap="round" /></svg> : marca ? <svg viewBox="0 0 24 24" aria-hidden><path d="M7 21V3" stroke="#3a2a1a" strokeWidth="2.2" strokeLinecap="round" /><path d="M8 4l11 4-11 5z" fill="#c43d2b" stroke="#7d1f13" strokeLinejoin="round" /></svg> : sabida ? <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#17592b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg> : cerca || ''}
            </button>;
          })}
        </div>
      </div>
      <p className="guerra-aviso" aria-live="polite">{aviso || (modo === 'mirar' ? 'Elige una casilla para mirarla sin riesgo.' : modo === 'marcar' ? 'Marca las que creas peligrosas para no pisarlas.' : 'Elige una de las casillas claras para avanzar.')}</p>
      <div className="partes guerra-modos" role="group" aria-label="Qué hacer al tocar">
        {([['avanzar', 'Avanzar'], ['mirar', `Mirar antes (${g.ayudas})`], ['marcar', 'Marcar']] as const).map(([id, t]) => <button key={id} aria-pressed={modo === id} disabled={id === 'mirar' && !g.ayudas} onClick={() => { setQue(id); setAviso(''); }}>{t}</button>)}
      </div>
      <button className="boton suave" onClick={() => setVuelve(true)}>Dar la vuelta</button>
      {vuelve && <Dialogo titulo="¿Dar la vuelta?" alCerrar={() => setVuelve(false)}><p>Volvéis todos ya, sin terminar lo que habíais ido a hacer. No habrá medalla y a tus jefes no les va a gustar.</p><div className="acciones"><button className="boton principal" onClick={() => alCambiar(retirarseGuerra(mundo))}>Volver a casa</button><button className="boton suave" onClick={() => setVuelve(false)}>Seguir</button></div></Dialogo>}
    </div>
  );
}

/** Lo de cada día en tu especialidad, las misiones a las que apuntarte y quienes están a tus órdenes. */
export function Cuartel({ mundo, alCambiar }: Props) {
  const [quien, setQuien] = useState<number | null>(null), s = servicioDe(mundo);
  if (!s || s.guerra) return null;
  const tareas = tareasDe(mundo), misiones = voluntariados(mundo), noVa = motivoNoVoluntario(mundo), u = s.unidad ?? [], x = quien === null ? null : u[quien], pais = guerraDeTuPais(mundo), r = riesgoDeIr(mundo);
  const boton = (q: AccionMando, i?: number) => { const f = DE_MANDO[q], no = q === 'proponer' && i !== undefined && u[i]!.merito ? 'Ya tiene uno' : motivoNoMando(mundo, q), e = costeEnergia(mundo, { energia: f.energia }); return <button key={q} disabled={!!no} onClick={() => alCambiar(mandar(mundo, q, i))}><strong>{f.nombre}</strong><small>{no ?? `${f.detalle}${e ? `. Energía: ${e}` : ''}`}</small></button>; };
  return (
    <>
      {pais && s.especialidad && <div className="ajuste"><h3>Tu país está en guerra</h3><p className="tranquilo">Participa en la guerra entre {pais.a} y {pais.b}. Que te llamen a ti es {palabra(r * 200, ['muy posible', 'bastante posible', 'poco probable', 'muy raro'])}, por tu especialidad y tu rango.</p></div>}
      {tareas.length > 0 && <div className="ajuste"><h3>El trabajo de tu especialidad</h3><p className="tranquilo">{probable(probabilidadTareaMilitar(mundo))} que salga bien. {propio(motivoNoTareaMilitar(mundo, tareas[0]!.id)) ?? ''}</p>
        <div className="elecciones dobles">{tareas.map((t) => { const no = motivoNoTareaMilitar(mundo, t.id); return <button key={t.id} disabled={!!no} onClick={() => alCambiar(tareaMilitar(mundo, t.id))}><strong>{t.nombre}</strong><small>{no ?? `${t.detalle}. Energía: ${costeEnergia(mundo, requisitoTarea)}`}</small></button>; })}</div></div>}
      {u.length > 0 && <div className="ajuste"><h3>Tu unidad</h3>
        <ul className="unidad">{u.map((y, i) => <li key={y.nombre}><button onClick={() => setQuien(i)} aria-label={`${y.nombre}: ver`}><Foto aspecto={y.aspecto} sexo={y.sexo} edad={y.edad} tamano="media" gesto={y.animo >= 70 ? 'bien' : y.animo < 35 ? 'triste' : null} /><strong>{y.nombre}</strong><small>{(y.herido ?? -1) >= mundo.anio ? 'De baja' : palabra(y.animo, ['Con muchas ganas', 'Con ánimo', 'Con pocas ganas', 'Con el ánimo por los suelos'])}</small></button></li>)}</ul>
        <div className="elecciones dobles">{(['preparar', 'descanso'] as const).map((q) => boton(q))}</div>
        {x && <Dialogo titulo={x.nombre} alCerrar={() => setQuien(null)}><div className="examina"><span className="cara-examen" aria-hidden><Foto aspecto={x.aspecto} sexo={x.sexo} edad={x.edad} tamano="pequena" /></span><p><strong>{x.mania}</strong><small>{x.edad} años, contigo desde {x.desde}</small></p></div>
          <dl className="datos"><div><dt>Ánimo</dt><dd>{palabra(x.animo, ['Muy alto', 'Alto', 'Bajo', 'Muy bajo'])}</dd></div><div><dt>Preparación</dt><dd>{palabra(x.prep, ['Muy buena', 'Buena', 'Justa', 'Poca'])}</dd></div>{x.merito && <div><dt>Reconocimiento</dt><dd>{x.merito}</dd></div>}</dl>
          <div className="elecciones trato-unidad">{(['hablar', 'proponer'] as const).map((q) => boton(q, quien!))}</div></Dialogo>}
      </div>}
      {misiones.length > 0 && !s.mision && <div className="ajuste"><Plegable titulo="Misiones que buscan gente" nota={propio(noVa) ?? 'Puedes apuntarte a una este año'} abierto nivel="h3" recuerda="misiones-ejercito"><ul className="listado">{misiones.map((m) => <Fila key={m.id} titulo={m.nombre} detalle={`${m.propuesta} ${['', 'Tranquila', 'Dura', 'Muy dura'][m.dureza]}.`} motivo={noVa} boton="Apuntarte" etiqueta={`Apuntarte: ${m.nombre}`} alPulsar={() => alCambiar(irVoluntario(mundo, m.id))} />)}</ul></Plegable></div>}
    </>
  );
}
