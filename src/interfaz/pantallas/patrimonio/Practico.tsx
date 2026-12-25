import { useEffect, useState } from 'react';
import { avanzar, FALTAS_MAX, SALIDA, type Estorbo, type Marcha, type Tramo } from '../../../datos/practico';
import { Dialogo } from '../../Dialogo';
import { l, o, p, r, serie } from '../../escenas/formas';
import { Dibujo } from '../../escenas/Escenario';

const CARRIL = 60, ALTO = 52, VEO = 6;
const COCHE = (c: string) => r(-15, -22, 30, 44, c, 7) + r(-11, -12, 22, 10, '#dcebf7', 3) + r(-11, 9, 22, 7, '#b9d2e6', 2) + r(-13, -22, 7, 4, '#fff4c2', 1.500) + r(6, -22, 7, 4, '#fff4c2', 1.500);
const ESTORBOS: Record<Estorbo, string> = {
  cono: p('M-5 -16H5L12 12H-12Z', '#ef7d32') + p('M-8 -4H8L10 4H-10Z', '#fff') + r(-16, 12, 32, 5, '#c85f1d', 2),
  coche: COCHE('#7d8a99'), rojo: '',
  peaton: o(0, -12, 6, 6, '#eebc95') + r(-6, -6, 12, 15, '#3f9a6a', 4) + l('M-3 8L-6 18M3 8L6 18', '#22334d', 3.500),
};
/** La calle vista desde arriba: el coche abajo y lo que viene, hacia arriba. */
function dibujar(t: Tramo[], m: Marcha): string {
  const alto = VEO * ALTO, y = (i: number) => alto - ALTO * (i - m.en) - ALTO / 2;
  return r(0, 0, 220, alto, '#8fbf7f') + r(18, 0, 184, alto, '#59636f') + r(18, 0, 3, alto, '#fff') + r(199, 0, 3, alto, '#fff')
    + serie(2, (c) => serie(VEO + 1, (i) => r(78 + c * CARRIL, i * ALTO - (m.en % 2) * 26 + 8, 3, 24, '#ffffffb0')))
    + t.slice(m.en + 1, m.en + VEO).map((x, k) => {
      const i = m.en + 1 + k, puede = i === m.en + 1 && m.espera >= 2;
      if (x.para === 'rojo') return r(21, y(i) + 16, 178, 5, '#fff') + `<g transform="translate(208 ${y(i)})">${r(-9, -19, 18, 38, '#22334d', 5)}${o(0, -9, 6, 6, puede ? '#5a3a40' : '#ff5a4d')}${o(0, 9, 6, 6, puede ? '#54e08a' : '#2f4a45')}</g>`;
      if (x.para === 'peaton') return serie(9, (n) => r(25 + n * 20, y(i) - 18, 11, 36, '#ffffffd8')) + `<g transform="translate(${puede ? 209 : 110} ${y(i)})">${ESTORBOS.peaton}</g>`;
      return x.carriles.map((e, c) => (e ? `<g transform="translate(${50 + c * CARRIL} ${y(i)})">${ESTORBOS[e]}</g>` : '')).join('');
    }).join('') + `<g transform="translate(${50 + m.carril * CARRIL} ${y(m.en)})">${COCHE('#d8434e')}</g>`;
}

/** El práctico se conduce: cambiar de carril, y frenar ante semáforos y pasos. */
export function Practico({ calle, alTerminar, alCerrar }: { calle: Tramo[]; alTerminar: (faltas: number) => void; alCerrar: () => void }) {
  const [m, setM] = useState<Marcha>(SALIDA), [en, setEn] = useState(false), [frena, setFrena] = useState(false), [pasos, setPasos] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const girar = (d: number) => setM((x) => (x.fin ? x : { ...x, carril: Math.max(0, Math.min(2, x.carril + d)) }));
  useEffect(() => {
    if (!en || pasos || m.fin) return;
    const reloj = setInterval(() => setM((x) => avanzar(calle, x, frena)), 620);
    return () => clearInterval(reloj);
  }, [en, pasos, m.fin, frena, calle]);
  useEffect(() => {
    if (!en || m.fin) return;
    const tecla = (e: KeyboardEvent) => {
      const baja = e.type === 'keydown';
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (baja && !e.repeat) girar(e.key === 'ArrowLeft' ? -1 : 1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); if (e.repeat) return; if (!pasos) setFrena(baja); else if (baja) setM((x) => avanzar(calle, x, true)); }
      if (pasos && e.key === 'ArrowUp' && baja) { e.preventDefault(); setM((x) => avanzar(calle, x, false)); }
    };
    addEventListener('keydown', tecla); addEventListener('keyup', tecla);
    return () => { removeEventListener('keydown', tecla); removeEventListener('keyup', tecla); };
  }, [en, m.fin, pasos, calle]);
  const aprueba = m.faltas.length <= FALTAS_MAX, para = calle[m.en + 1]?.para, aviso = m.fin ? '' : para && m.espera < 2 ? (para === 'rojo' ? 'Semáforo en rojo' : 'Cruza un peatón') : para ? 'Ya puedes seguir' : m.faltas.at(-1) ? `Falta: ${m.faltas.at(-1)!.toLowerCase()}` : 'Vas bien';
  return (
    <Dialogo titulo="Examen práctico" alCerrar={en ? () => alTerminar(FALTAS_MAX + 1) : alCerrar}>
      {!en ? (
        <>
          <p>Teórico aprobado. Ahora, a la calle. Cambia de carril para esquivar conos y coches, y frena ante los semáforos en rojo y los pasos con gente hasta que puedas seguir.</p>
          <p className="tranquilo">Con {FALTAS_MAX} faltas todavía apruebas. Con teclado: las flechas de los lados giran y la de abajo frena.</p>
          <label className="casilla"><input type="checkbox" checked={pasos} onChange={(e) => setPasos(e.target.checked)} />Ir paso a paso, sin prisa</label>
          <div className="acciones"><button className="boton principal" onClick={() => setEn(true)}>Arrancar</button><button className="boton suave" onClick={alCerrar}>Dejarlo para otro momento</button></div>
        </>
      ) : (
        <>
          <div className="practico"><Dibujo vista={`0 0 220 ${VEO * ALTO}`} s={dibujar(calle, m)} /></div>
          {m.fin ? (
            <>
              <div className="veredicto" data-vale={aprueba ? 2 : 0} role="status"><strong>{aprueba ? 'Has llegado' : 'El examinador ha pisado su freno'}</strong><p>{m.faltas.length ? `Faltas: ${m.faltas.map((x) => x.toLowerCase()).join(', ')}.` : 'Ni una falta.'}</p></div>
              <div className="acciones"><button className="boton principal" autoFocus onClick={() => alTerminar(m.faltas.length)}>Ver la nota</button></div>
            </>
          ) : (
            <>
              <p className="aviso-practico" aria-live="polite"><strong>{aviso}</strong><span>Faltas: {m.faltas.length} de {FALTAS_MAX}</span></p>
              <div className={`mandos${pasos ? ' pasos' : ''}`}>
                <button className="boton" disabled={m.carril === 0} onClick={() => girar(-1)}>Izquierda</button>
                {pasos ? <><button className="boton" onClick={() => setM(avanzar(calle, m, true))}>Esperar</button><button className="boton principal" onClick={() => setM(avanzar(calle, m, false))}>Avanzar</button></>
                  : <button className="boton principal" aria-pressed={frena} onClick={() => setFrena(!frena)}>{frena ? 'Seguir' : 'Frenar'}</button>}
                <button className="boton" disabled={m.carril === 2} onClick={() => girar(1)}>Derecha</button>
              </div>
            </>
          )}
        </>
      )}
    </Dialogo>
  );
}
