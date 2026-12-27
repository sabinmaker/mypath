import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { protagonista } from '../../motor/consultas';
import type { Mundo } from '../../motor/tipos';
import { enAnios } from '../textos';
import { figura } from './Escenario';
import { Lugar } from './Lugar';
import { recuerdosDe, type Recuerdo } from './lugares';

const POR_HOJA = 2;
/** Cada foto cae un poco torcida, siempre igual. */
const GIROS = [-2.2, 1.6, 1.9, -1.4, -1, 2.3];

function Instantanea({ mundo, r, i }: { mundo: Mundo; r: Recuerdo; i: number }) {
  const gente = r.gente.flatMap((id) => { const p = mundo.personas[id]; return p && p.nacimiento.anio <= r.anio ? [figura(mundo, id, r.anio - p.nacimiento.anio)] : []; }).map((f) => f && { ...f, ausente: false, elegido: false });
  return (
    <li className="instantanea" style={{ rotate: `${GIROS[i % GIROS.length]}deg` }}>
      <Lugar lugar={r.lugar} destino={r.destino} gente={gente} />
      <p><strong>{r.titulo}</strong><small>{r.edad === 0 ? 'Al nacer, ' : `${enAnios(r.edad)}, `}{r.anio}</small></p>
    </li>
  );
}

/** El álbum: una foto de cada momento que ya está en el diario. Dos hojas en pantalla ancha y una en el móvil. */
export function Libro({ mundo }: { mundo: Mundo }) {
  const recuerdos = useMemo(() => recuerdosDe(mundo), [mundo]), viva = !protagonista(mundo).fallecimiento, caja = useRef<HTMLDivElement>(null);
  const hojas = Math.max(1, Math.ceil((recuerdos.length + (viva ? 1 : 0)) / POR_HOJA)), [hoja, setHoja] = useState(Math.max(0, Math.ceil(recuerdos.length / POR_HOJA) - 1)), actual = Math.min(hoja, hojas - 1), izquierda = actual - (actual % 2);
  /** En pantalla ancha se pasan de dos en dos. */
  const pasar = (hacia: 1 | -1) => { const dos = (caja.current?.clientWidth ?? 0) >= 620; setHoja(Math.max(0, Math.min(hojas - 1, dos ? izquierda + hacia * 2 : actual + hacia))); };
  return (
    <section className="libro" aria-label="Tu álbum">
      <h2>Tu álbum</h2>
      <div className="tapas" ref={caja}>
        <div className="paginas">
          {[izquierda, izquierda + 1].map((h) => (
            <ul key={h} className={h === actual ? 'hoja actual' : 'hoja'}>
              {recuerdos.slice(h * POR_HOJA, (h + 1) * POR_HOJA).map((r, i) => <Instantanea key={r.anio} mundo={mundo} r={r} i={h * POR_HOJA + i} />)}
              {viva && h === Math.floor(recuerdos.length / POR_HOJA) && <li className="hueco"><p>La próxima foto depende de lo que hagas este año.</p></li>}
            </ul>
          ))}
        </div>
      </div>
      {hojas > 1 && (
        <div className="pasar">
          <button className="boton" disabled={actual === 0} onClick={() => pasar(-1)}><ChevronLeft aria-hidden size={19} />Antes</button>
          <p aria-live="polite">{recuerdos.length} {recuerdos.length === 1 ? 'foto' : 'fotos'}</p>
          <button className="boton" disabled={actual >= hojas - 1} onClick={() => pasar(1)}>Después<ChevronRight aria-hidden size={19} /></button>
        </div>
      )}
    </section>
  );
}
