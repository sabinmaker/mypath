import { useMemo, useState } from 'react';
import { LUCES_CALLE, situacion, VISTA_CALLE } from '../../../dibujos/calle.mjs';
import { FALTAS_MAX, faltaDe, MANDOS, type Mando, type Momento } from '../../../datos/practico';
import { CARNETS, type Carnet } from '../../../datos/vehiculos';
import { Azar } from '../../../motor/azar';
import { protagonista } from '../../../motor/consultas';
import type { Mundo } from '../../../motor/tipos';
import { azarDe } from '../../../sistemas/aparte';
import { sortearAspecto } from '../../../sistemas/aspecto';
import { sortearCultura, sortearNombre } from '../../../sistemas/nombres';
import { nombresDe } from '../../../datos/lugares/culturas';
import { Dialogo } from '../../Dialogo';
import { imagenConLuces } from '../../escenas/realce';
import { Foto, Retrato } from '../../Retrato';

/** Quien te examina este año. */
function quienExamina(mundo: Mundo, carnet: Carnet) {
  const azar: Azar = azarDe(mundo, `examina:${carnet}`), { paisId } = protagonista(mundo), cultura = sortearCultura(azar, paisId), sexo = azar.ocurre(0.5) ? 'mujer' as const : 'hombre' as const, edad = azar.entero(34, 61);
  return { sexo, edad, nombre: sortearNombre(azar, nombresDe(cultura, sexo, mundo.anio - edad)), aspecto: sortearAspecto(azar, sexo, [], {}, { paisId, cultura }) };
}
const DIBUJO: Record<Mando, string> = { izquierda: 'M15 5l-7 7 7 7', derecha: 'M9 5l7 7-7 7', frenar: 'M7 7h10v10H7z', seguir: 'M12 19V6M6 11l6-6 6 6' };
/** A cuánto te quedas después de lo que haces. */
const despues = (m: Momento, x: Mando) => (x !== 'frenar' ? Math.max(10, m.velocidad - (x === 'seguir' ? 0 : 10)) : m.id === 'treinta' ? 28 : 0);

/** El práctico: tres momentos en la calle, y en cada uno decides qué hacer. */
export function Practico({ mundo, carnet, momentos, alTerminar, alCerrar }: { mundo: Mundo; carnet: Carnet; momentos: Momento[]; alTerminar: (faltas: number) => void; alCerrar: () => void }) {
  const [hecho, setHecho] = useState<Mando[]>([]), [mira, setMira] = useState(0), [en, setEn] = useState(false), [quien] = useState(() => quienExamina(mundo, carnet));
  const m = momentos[mira]!, x = hecho[mira], moto = carnet !== 'B', yo = protagonista(mundo);
  const faltas = hecho.reduce((n, y, i) => n + faltaDe(momentos[i]!, y), 0), fin = mira >= momentos.length, suspende = faltas > FALTAS_MAX, el = quien.sexo === 'mujer' ? 'la examinadora' : 'el examinador';
  const luz = { moto, freno: x === 'frenar', int: x === 'izquierda' ? -1 : x === 'derecha' ? 1 : 0 };
  // Se ve al momento: en un examen no se espera al dibujo.
  const foto = useMemo(() => (fin ? '' : imagenConLuces(VISTA_CALLE, situacion(m.id, luz), { luces: LUCES_CALLE, foto: 960 })), [m?.id, x, moto, fin]);
  const cara = <span className="cara-examen" aria-hidden><Foto aspecto={quien.aspecto} sexo={quien.sexo} edad={quien.edad} tamano="pequena" /></span>;
  if (!en) return (
    <Dialogo titulo="Examen práctico" alCerrar={alCerrar}>
      <div className="examina">{cara}<p><strong>Teórico aprobado. Ahora, a la calle.</strong><small>{quien.nombre}, {el.replace(/^(la|el) /, 'tu ')}</small></p></div>
      <p>Te dirá por dónde ir en tres momentos. Tú decides si frenas, sigues o giras.</p>
      <p className="tranquilo">Una falta leve cuenta una y una grave, dos. Con {FALTAS_MAX + 1} se suspende.</p>
      <div className="acciones"><button className="boton principal" onClick={() => setEn(true)}>Arrancar</button><button className="boton suave" onClick={alCerrar}>Dejarlo para otro momento</button></div>
    </Dialogo>
  );
  if (fin) return (
    <Dialogo titulo={suspende ? 'Esta vez no' : '¡Has aprobado!'} alCerrar={() => alTerminar(faltas)}>
      <p>{suspende ? `${quien.nombre} te ha explicado lo que ha pasado y ha cerrado la carpeta.` : `${quien.nombre} ha cerrado la carpeta y te ha dado la mano.`}</p>
      <div className="nota-examen">
        <ul>{momentos.map((y, i) => { const n = faltaDe(y, hecho[i]!); return <li key={y.id}><span>{y.nombre}</span><b data-falta={n}>{n === 2 ? 'Falta grave' : n ? 'Una falta leve' : 'Perfecto'}</b></li>; })}</ul>
        {!suspende && <div className="permiso"><h3>Permiso de conducir</h3><Retrato mundo={mundo} id={yo.id} tamano="media" /><dl><dt>Nombre</dt><dd>{yo.nombre} {yo.apellidos}</dd><dt>Año de nacimiento</dt><dd>{yo.nacimiento.anio}</dd><dt>Válido para</dt><dd>{CARNETS[carnet].nombre.replace(/^Carn[ée]t? de /, '').replace(/^./, (c) => c.toUpperCase())}</dd></dl></div>}
      </div>
      <div className="acciones"><button className="boton principal" autoFocus onClick={() => alTerminar(faltas)}>Terminar</button></div>
    </Dialogo>
  );
  const n = x ? faltaDe(m, x) : 0;
  return (
    <Dialogo titulo="Examen práctico" alCerrar={() => alTerminar(FALTAS_MAX + 1)}>
      <div className="calle">
        <div className="calle-vista"><img src={foto} alt={m.nombre} />
          <div className="examina" aria-live="polite">{cara}<p><strong>{m.orden}</strong><small>{quien.nombre}, {el.replace(/^(la|el) /, 'tu ')}</small></p></div>
          <div className="faltas-examen"><b>Faltas: {faltas} de {FALTAS_MAX + 1}</b><i aria-hidden>{[0, 1, 2].map((i) => <span key={i} data-si={i < faltas || undefined} />)}</i></div>
          <div className="velocidad"><b>{x ? despues(m, x) : m.velocidad}</b><small>km/h</small></div>
        </div>
        {!x ? <div className="calle-mandos">{MANDOS.map(([id, texto]) => <button key={id} onClick={() => setHecho([...hecho, id])}><svg viewBox="0 0 24 24" aria-hidden><path d={DIBUJO[id]} fill={id === 'frenar' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>{texto}</button>)}</div>
          : <div className="calle-mandos dicho" role="status"><p><strong>{n === 2 ? 'Falta grave' : n ? 'Falta leve' : 'Perfecto'}</strong>{n ? m.mal[x]![1] : m.acierto}</p><button autoFocus onClick={() => setMira(suspende ? momentos.length : mira + 1)}>{suspende || mira === momentos.length - 1 ? 'Ver el resultado' : 'Continuar'}</button></div>}
      </div>
    </Dialogo>
  );
}
