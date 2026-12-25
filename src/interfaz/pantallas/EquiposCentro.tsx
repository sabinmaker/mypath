/** Los equipos deportivos del centro en el que estudias: no todos los tienen, ni de todos los deportes. */
import { useState } from 'react';
import { segunGenero } from '../../sistemas/textos';
import { protagonista } from '../../motor/consultas';
import { deportePorId, type DeporteId } from '../../datos/deportes/deportes';
import type { Mundo } from '../../motor/tipos';
import * as juego from '../../sistemas';
import { costeEscolar, motivoNoEscolar, posibilidadEscolar } from '../../sistemas/atleta';
import { costeEnergia } from '../../sistemas/energia';
import { equipoEscolar, tuCentro } from '../../sistemas/escolares';
import { Estampa } from '../Estampa';
import { DE_DEPORTE } from '../estampas/tablas';

const facil = (n: number) => (n >= 1 ? 'Entra todo el mundo' : n >= 0.7 ? 'Lo tienes muy a mano' : n >= 0.4 ? 'Puede que te cojan' : 'Te va a costar entrar');

export function EquiposCentro({ mundo, alCambiar }: { mundo: Mundo; alCambiar: (m: Mundo) => void }) {
  const t = tuCentro(mundo), c = mundo.datos.estudios.curso;
  const [pide, setPide] = useState<DeporteId | null>(null), [pos, setPos] = useState(0), presentar = (id: DeporteId, p?: number) => { setPide(null); alCambiar(juego.entrarEquipoEscolar(mundo, id, p)); };
  if (!t || !c) return null;
  if (!t.equipos.length) return <p className="tranquilo">{t.nombre} no tiene equipos deportivos.{c.centro.tipo !== 'privado' && t.exige < 6 && ' Es más fácil encontrarlos en los centros privados.'}</p>;
  const suyo = equipoEscolar(mundo), ya = (id: string) => !!suyo && mundo.datos.atleta.deporte === id;
  return (
    <>
      <p className="tranquilo">Estos son los equipos de {t.nombre}. Presentarte cuesta {costeEnergia(mundo, costeEscolar)} de energía.{t.becas && ' Si juegas bien, te pagan la matrícula.'}</p>
      <ul className="listado">
        {t.equipos.map((id) => {
          const f = deportePorId(id), no = motivoNoEscolar(mundo, id);
          return (
            <li key={id} className="con-dibujo">
              <Estampa de={DE_DEPORTE[id]!} />
              <span><strong>{f.nombre}</strong><small className={no && !ya(id) ? 'falta' : undefined}>{no ?? facil(posibilidadEscolar(mundo, id))}</small></span>
              {!ya(id) && <button className="boton" disabled={!!no} aria-label={`Presentarte al equipo de ${f.nombre.toLowerCase()}`} aria-expanded={f.posiciones && mundo.datos.atleta.deporte !== id ? pide === id : undefined} onClick={() => { if (f.posiciones && mundo.datos.atleta.deporte !== id) { setPos(0); setPide(pide === id ? null : id); } else presentar(id); }}>Presentarte</button>}
              {pide === id && !no && <div className="pide-puesto"><div className="fichas" role="group" aria-label="La posición que quieres">{f.posiciones!.map((p, i) => <button key={p.nombre} aria-pressed={pos === i} onClick={() => setPos(i)}>{segunGenero(p.nombre, protagonista(mundo).sexo)}</button>)}</div><button className="boton principal" onClick={() => presentar(id, pos)}>Hacer la prueba</button></div>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
